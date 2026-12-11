package com.example.ui

import android.annotation.SuppressLint
import android.graphics.Color as AndroidColor
import android.util.Log
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.webkit.WebViewAssetLoader
import android.os.SystemClock
import com.example.R
import com.example.game.CameraMode
import com.example.game.ControlMode
import com.example.game.EngineStage
import com.example.game.GameViewModel
import com.example.ui.components.ArrowSteeringControl
import com.example.ui.components.AutomaticGearShifter
import com.example.ui.components.GarageBottomSheet
import com.example.ui.components.MapBottomSheet
import com.example.ui.components.PedalsCluster
import com.example.ui.components.SteeringWheelControl
import com.example.ui.components.TopTelemetryBar
import com.example.ui.theme.CarbonBlack
import com.example.ui.theme.CockpitTextPrimary
import com.example.ui.theme.CockpitTextSecondary
import com.example.ui.theme.HudGlassBackground
import com.example.ui.theme.RacingRed
import com.example.ui.theme.RussoOneFontFamily
import com.example.ui.theme.TelemetryAmber
import java.util.Locale

private class TelemetryJsBridge(
    private val onTelemetryReceived: (String) -> Unit,
    private val onErrorReceived: (String) -> Unit
) {
    @JavascriptInterface
    fun onTelemetry(json: String) {
        onTelemetryReceived(json)
    }

    @JavascriptInterface
    fun onEngineError(message: String) {
        Log.e("CrashDrive3D", "Engine JS error: $message")
        onErrorReceived(message)
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun GameScreen(
    viewModel: GameViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    var lastControlPushMs by remember { mutableStateOf(0L) }

    fun evalJs(script: String) {
        webViewRef?.evaluateJavascript(script, null)
    }

    // Throttle high-frequency touch-move bridge calls to ~60Hz so 120-240Hz touchscreens never choke WebView FPS,
    // while ALWAYS dispatching immediately when force=true (press/release/zero-cross).
    fun dispatchControls(
        steer: Float,
        gas: Float,
        brake: Float,
        handbrake: Boolean,
        force: Boolean = false
    ) {
        val now = SystemClock.uptimeMillis()
        if (!force && now - lastControlPushMs < 15L) return
        lastControlPushMs = now
        val cmd = String.format(
            Locale.US,
            "window.CarSim && window.CarSim.setControls(%.4f, %.4f, %.4f, %b);",
            steer,
            gas,
            brake,
            handbrake
        )
        evalJs(cmd)
    }

    // Stream auto-centering return ticks when finger is released
    val ctrl = uiState.controls
    LaunchedEffect(ctrl.steer, ctrl.gas, ctrl.brake, ctrl.handbrake) {
        dispatchControls(ctrl.steer, ctrl.gas, ctrl.brake, ctrl.handbrake, force = !ctrl.isSteeringActive)
    }

    // Handle Back button cleanly if bottom sheets are open
    BackHandler(enabled = uiState.showGarageSheet || uiState.showMapSheet) {
        viewModel.setGarageSheetVisible(false)
        viewModel.setMapSheetVisible(false)
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.destroy()
            webViewRef = null
        }
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(CarbonBlack)
    ) {
        val isLandscape = maxWidth > maxHeight
        val isCompactHeight = maxHeight < 420.dp
        val wheelSize = when {
            isLandscape && isCompactHeight -> 196.dp
            isLandscape -> 220.dp
            else -> 184.dp
        }

        // 1. Fullscreen Hardware-Accelerated 3D WebGL Viewport (Three.js + Cannon-es)
        AndroidView(
            modifier = Modifier
                .fillMaxSize()
                .testTag("threejs_webview"),
            factory = { ctx ->
                val assetLoader = WebViewAssetLoader.Builder()
                    .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(ctx))
                    .build()

                WebView(ctx).apply {
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                    setBackgroundColor(AndroidColor.parseColor("#1B2432"))
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.allowFileAccess = true
                    settings.loadWithOverviewMode = true
                    settings.useWideViewPort = true
                    settings.mediaPlaybackRequiresUserGesture = false
                    settings.cacheMode = WebSettings.LOAD_DEFAULT
                    settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW

                    addJavascriptInterface(
                        TelemetryJsBridge(
                            onTelemetryReceived = { json -> viewModel.onTelemetryJson(json) },
                            onErrorReceived = { msg -> viewModel.onEngineError(msg) }
                        ),
                        "AndroidBridge"
                    )

                    webChromeClient = object : WebChromeClient() {
                        override fun onConsoleMessage(consoleMessage: ConsoleMessage): Boolean {
                            if (consoleMessage.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                                Log.e(
                                    "CrashDrive3D",
                                    "${consoleMessage.message()} (${consoleMessage.sourceId()}:${consoleMessage.lineNumber()})"
                                )
                            }
                            return super.onConsoleMessage(consoleMessage)
                        }
                    }

                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView,
                            request: WebResourceRequest
                        ): WebResourceResponse? {
                            val response = assetLoader.shouldInterceptRequest(request.url) ?: return null
                            val path = request.url.path.orEmpty().lowercase(Locale.US)
                            // Enforce exact MIME types for ES modules, WebAssembly Draco decoder, GLB models, and textures
                            when {
                                path.endsWith(".js") || path.endsWith(".mjs") -> {
                                    response.mimeType = "text/javascript"
                                    response.encoding = "utf-8"
                                }
                                path.endsWith(".html") -> {
                                    response.mimeType = "text/html"
                                    response.encoding = "utf-8"
                                }
                                path.endsWith(".wasm") -> {
                                    response.mimeType = "application/wasm"
                                }
                                path.endsWith(".glb") -> {
                                    response.mimeType = "model/gltf-binary"
                                }
                                path.endsWith(".jpg") || path.endsWith(".jpeg") -> {
                                    response.mimeType = "image/jpeg"
                                }
                                path.endsWith(".png") -> {
                                    response.mimeType = "image/png"
                                }
                            }
                            val headers = (response.responseHeaders ?: emptyMap()).toMutableMap()
                            headers["Access-Control-Allow-Origin"] = "*"
                            response.responseHeaders = headers
                            return response
                        }

                        override fun onReceivedError(
                            view: WebView,
                            request: WebResourceRequest,
                            error: WebResourceError
                        ) {
                            super.onReceivedError(view, request, error)
                            if (request.isForMainFrame) {
                                viewModel.onEngineError(error.description?.toString() ?: "WebView load error")
                            }
                        }
                    }

                    loadUrl("https://appassets.androidplatform.net/assets/game/index.html")
                    webViewRef = this
                }
            }
        )

        // 2. Touch-drag orbit camera surface when in Free Orbit camera mode
        if (uiState.cameraMode == CameraMode.ORBIT) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .pointerInput(Unit) {
                        detectDragGestures { change, dragAmount ->
                            change.consume()
                            val cmd = String.format(
                                Locale.US,
                                "window.CarSim && window.CarSim.orbitDrag(%.2f, %.2f);",
                                dragAmount.x,
                                dragAmount.y
                            )
                            evalJs(cmd)
                        }
                    }
            )
        }

        // 3. Top Telemetry HUD & Action Bar (Digital Speedometer + 2D G-Force + Actions + Diagnostics)
        TopTelemetryBar(
            telemetry = uiState.telemetry,
            cameraMode = uiState.cameraMode,
            controlMode = uiState.controlMode,
            isSlowMo = uiState.isSlowMo,
            isSoundEnabled = uiState.isSoundEnabled,
            isNightMode = uiState.isNightMode,
            isHeadlightsOn = uiState.isHeadlightsOn,
            isLandscape = isLandscape,
            onRepair = { evalJs("window.CarSim && window.CarSim.repairCar();") },
            onReset = { evalJs("window.CarSim && window.CarSim.resetCar();") },
            onCycleCamera = {
                val next = viewModel.cycleCamera()
                evalJs("window.CarSim && window.CarSim.setCamera('${next.id}');")
            },
            onToggleControlMode = {
                val next = viewModel.toggleControlMode()
                evalJs("window.CarSim && window.CarSim.setControlMode('${next.engineMode}', ${next.useArrows});")
            },
            onToggleSlowMo = {
                val enabled = viewModel.toggleSlowMo()
                evalJs("window.CarSim && window.CarSim.setSlowMo($enabled);")
            },
            onToggleNightMode = {
                val night = viewModel.toggleNightMode()
                evalJs("window.CarSim && window.CarSim.setTimeOfDay($night);")
            },
            onToggleHeadlights = {
                val on = viewModel.toggleHeadlights()
                evalJs("window.CarSim && window.CarSim.setHeadlights($on);")
            },
            onOpenGarage = { viewModel.setGarageSheetVisible(true) },
            onOpenMap = { viewModel.setMapSheetVisible(true) },
            onToggleSound = {
                val enabled = viewModel.toggleSound()
                evalJs("window.CarSim && window.CarSim.setSoundEnabled($enabled);")
            },
            modifier = Modifier
                .align(Alignment.TopCenter)
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(horizontal = if (isLandscape) 12.dp else 10.dp, vertical = 4.dp)
        )

        // 4a. Engine MIN / MID Tier Warning Pill (non-blocking at top-center)
        AnimatedVisibility(
            visible = uiState.telemetry.engineStage == EngineStage.MIN || uiState.telemetry.engineStage == EngineStage.MID,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(top = if (isLandscape) 78.dp else 122.dp)
        ) {
            val isMid = uiState.telemetry.engineStage == EngineStage.MID
            val accent = if (isMid) TelemetryAmber else Color(0xFFFACC15)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(HudGlassBackground)
                    .border(1.2.dp, accent.copy(alpha = 0.85f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 12.dp, vertical = 5.dp)
                    .testTag("engine_stage_warning")
            ) {
                Icon(
                    imageVector = Icons.Filled.Warning,
                    contentDescription = null,
                    tint = accent,
                    modifier = Modifier.size(15.dp)
                )
                Text(
                    text = stringResource(if (isMid) R.string.engine_mid_warn else R.string.engine_min_warn),
                    style = MaterialTheme.typography.labelSmall,
                    color = accent
                )
            }
        }

        // 4b. Engine CRITICAL Failure Alert Pill with One-Tap Instant Repair
        AnimatedVisibility(
            visible = uiState.telemetry.engineStage == EngineStage.CRIT || uiState.telemetry.isWrecked,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.Center)
                .padding(horizontal = 24.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(RacingRed.copy(alpha = 0.9f))
                    .border(1.5.dp, Color.White.copy(alpha = 0.8f), RoundedCornerShape(16.dp))
                    .clickable { evalJs("window.CarSim && window.CarSim.repairCar();") }
                    .padding(horizontal = 16.dp, vertical = 12.dp)
                    .testTag("wrecked_repair_banner")
            ) {
                Icon(
                    imageVector = Icons.Filled.Warning,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(22.dp)
                )
                Text(
                    text = stringResource(R.string.engine_stalled),
                    style = MaterialTheme.typography.labelLarge,
                    color = Color.White
                )
                Icon(
                    imageVector = Icons.Filled.Build,
                    contentDescription = stringResource(R.string.btn_repair),
                    tint = Color.White,
                    modifier = Modifier.size(20.dp)
                )
            }
        }

        // 5. Bottom Ergonomic Landscape Automotive Cockpit Controls:
        // Left: Steering Wheel | Open unobstructed center road | Right: АКПП Shifter + Brake & Gas Pedals
        Row(
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Bottom,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(horizontal = if (isLandscape) 14.dp else 10.dp, vertical = 6.dp)
        ) {
            if (uiState.controlMode.useArrows) {
                ArrowSteeringControl(
                    onSteerChanged = { steer, active ->
                        viewModel.onSteerChanged(steer, active)
                        val cur = viewModel.uiState.value.controls
                        dispatchControls(steer, cur.gas, cur.brake, cur.handbrake, force = true)
                    },
                    compact = isCompactHeight || !isLandscape
                )
            } else {
                SteeringWheelControl(
                    steerValue = uiState.controls.steer,
                    onSteerChanged = { steer, active ->
                        viewModel.onSteerChanged(steer, active)
                        val cur = viewModel.uiState.value.controls
                        dispatchControls(steer, cur.gas, cur.brake, cur.handbrake, force = !active)
                    },
                    wheelSize = wheelSize
                )
            }

            Row(
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.spacedBy(if (isLandscape) 12.dp else 8.dp)
            ) {
                if (!uiState.controlMode.isSimpleDrive) {
                    AutomaticGearShifter(
                        currentMode = uiState.telemetry.gearMode,
                        autoGear = uiState.telemetry.autoGear,
                        onSelectGear = { mode ->
                            viewModel.onGearModeSelected(mode)
                            evalJs("window.CarSim && window.CarSim.setGearMode('${mode.code}');")
                        }
                    )
                }

                PedalsCluster(
                    gasValue = uiState.controls.gas,
                    brakeValue = uiState.controls.brake,
                    handbrakePressed = uiState.controls.handbrake,
                    onGasChanged = { gas ->
                        viewModel.onGasChanged(gas)
                        val cur = viewModel.uiState.value.controls
                        dispatchControls(cur.steer, gas, cur.brake, cur.handbrake, force = gas == 0f)
                    },
                    onBrakeChanged = { brake ->
                        viewModel.onBrakeChanged(brake)
                        val cur = viewModel.uiState.value.controls
                        dispatchControls(cur.steer, cur.gas, brake, cur.handbrake, force = brake == 0f)
                    },
                    onHandbrakeChanged = { hb ->
                        viewModel.onHandbrakeChanged(hb)
                        val cur = viewModel.uiState.value.controls
                        dispatchControls(cur.steer, cur.gas, cur.brake, hb, force = true)
                    },
                    compact = isCompactHeight || !isLandscape,
                    isSimpleMode = uiState.controlMode.isSimpleDrive
                )
            }
        }

        // 6. Subtle Model Loading Pill while fetching real Ferrari GLB from CDN
        AnimatedVisibility(
            visible = uiState.isEngineReady && uiState.telemetry.modelStatus == "loading_model",
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(top = 122.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .clip(RoundedCornerShape(20.dp))
                    .background(HudGlassBackground)
                    .border(1.dp, TelemetryAmber.copy(alpha = 0.6f), RoundedCornerShape(20.dp))
                    .padding(horizontal = 14.dp, vertical = 6.dp)
            ) {
                CircularProgressIndicator(
                    color = TelemetryAmber,
                    strokeWidth = 2.dp,
                    modifier = Modifier.size(14.dp)
                )
                Text(
                    text = stringResource(R.string.loading_model),
                    style = MaterialTheme.typography.labelSmall,
                    color = CockpitTextPrimary
                )
            }
        }

        // 7. Compact Non-Blocking Engine Boot / Error Card (never hides the cockpit HUD/menus!)
        AnimatedVisibility(
            visible = !uiState.isEngineReady || uiState.engineError != null,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.Center)
                .padding(horizontal = 24.dp)
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier
                    .clip(RoundedCornerShape(18.dp))
                    .background(HudGlassBackground)
                    .border(1.2.dp, TelemetryAmber.copy(alpha = 0.65f), RoundedCornerShape(18.dp))
                    .padding(horizontal = 22.dp, vertical = 18.dp)
                    .testTag("loading_overlay")
            ) {
                Text(
                    text = stringResource(R.string.app_name),
                    fontFamily = RussoOneFontFamily,
                    fontSize = 22.sp,
                    color = RacingRed
                )
                Spacer(modifier = Modifier.height(10.dp))
                if (uiState.engineError != null) {
                    Text(
                        text = uiState.engineError.orEmpty(),
                        style = MaterialTheme.typography.bodyMedium,
                        color = TelemetryAmber
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(RacingRed)
                            .clickable {
                                viewModel.onRetryEngine()
                                webViewRef?.reload()
                            }
                            .padding(horizontal = 20.dp, vertical = 10.dp)
                            .testTag("btn_retry_engine")
                    ) {
                        Text(
                            text = "Повторить загрузку",
                            style = MaterialTheme.typography.labelLarge,
                            color = Color.White
                        )
                    }
                } else {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        CircularProgressIndicator(
                            color = TelemetryAmber,
                            strokeWidth = 2.5.dp,
                            modifier = Modifier.size(20.dp)
                        )
                        Text(
                            text = stringResource(R.string.loading_engine),
                            style = MaterialTheme.typography.bodyMedium,
                            color = CockpitTextSecondary
                        )
                    }
                }
            }
        }

        // 8. Garage, Control Mode & Suspension Tuning Bottom Sheet
        if (uiState.showGarageSheet) {
            GarageBottomSheet(
                selectedVehicle = uiState.selectedVehicle,
                controlMode = uiState.controlMode,
                suspensionStiffness = uiState.suspensionStiffness,
                suspensionHeight = uiState.suspensionHeight,
                onSelectVehicle = { vehicle ->
                    viewModel.onVehicleSelected(vehicle)
                    evalJs("window.CarSim && window.CarSim.setVehicle('${vehicle.id}');")
                },
                onSelectControlMode = { mode ->
                    viewModel.setControlMode(mode)
                    evalJs("window.CarSim && window.CarSim.setControlMode('${mode.engineMode}', ${mode.useArrows});")
                },
                onSuspensionChanged = { stiffness, height ->
                    viewModel.updateSuspensionTuning(stiffness, height)
                    val cmd = String.format(
                        Locale.US,
                        "window.CarSim && window.CarSim.setSuspensionTuning(%.3f, %.3f);",
                        stiffness,
                        height
                    )
                    evalJs(cmd)
                },
                onDismiss = { viewModel.setGarageSheetVisible(false) }
            )
        }

        // 9. Proving Grounds Map Selection Bottom Sheet
        if (uiState.showMapSheet) {
            MapBottomSheet(
                selectedMap = uiState.selectedMap,
                onSelectMap = { map ->
                    viewModel.onMapSelected(map)
                    evalJs("window.CarSim && window.CarSim.setMap('${map.id}');")
                },
                onDismiss = { viewModel.setMapSheetVisible(false) }
            )
        }
    }
}
