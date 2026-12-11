package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.DirectionsCar
import androidx.compose.material.icons.filled.Highlight
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.NightsStay
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SlowMotionVideo
import androidx.compose.material.icons.filled.SportsEsports
import androidx.compose.material.icons.filled.Videocam
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.game.CameraMode
import com.example.game.ControlMode
import com.example.game.EngineStage
import com.example.game.GearMode
import com.example.game.TelemetryState
import com.example.ui.theme.CockpitTextPrimary
import com.example.ui.theme.CockpitTextSecondary
import com.example.ui.theme.HudGlassBackground
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.RacingRed
import com.example.ui.theme.RussoOneFontFamily
import com.example.ui.theme.TelemetryAmber
import com.example.ui.theme.TelemetryCyan
import com.example.ui.theme.TelemetryGreen
import java.util.Locale
import kotlin.math.hypot

/**
 * Landscape-optimized top telemetry bar featuring:
 * - Motorsport Digital Speedometer with sweeping RPM arc + Brake Disc Heat gauge
 * - Live 2D G-Force Friction Circle Meter
 * - Action pills (Repair, Reset, Camera, Headlights, Day/Night, Slow-Mo, Garage, Map, Sound)
 * - Damage silhouette, Suspension bars, Engine Damage Tier (OK/MIN/MID/CRIT) & Fault Badges
 */
@Composable
fun TopTelemetryBar(
    telemetry: TelemetryState,
    cameraMode: CameraMode,
    controlMode: ControlMode,
    isSlowMo: Boolean,
    isSoundEnabled: Boolean,
    isNightMode: Boolean,
    isHeadlightsOn: Boolean,
    isLandscape: Boolean,
    onRepair: () -> Unit,
    onReset: () -> Unit,
    onCycleCamera: () -> Unit,
    onToggleControlMode: () -> Unit,
    onToggleSlowMo: () -> Unit,
    onToggleNightMode: () -> Unit,
    onToggleHeadlights: () -> Unit,
    onOpenGarage: () -> Unit,
    onOpenMap: () -> Unit,
    onToggleSound: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (isLandscape) {
        Row(
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = modifier.fillMaxWidth()
        ) {
            DigitalSpeedometerAndGForceWidget(telemetry = telemetry, compact = true)

            Row(
                horizontalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .weight(1f)
                    .horizontalScroll(rememberScrollState())
            ) {
                ActionButtonsRowContent(
                    telemetry = telemetry,
                    cameraMode = cameraMode,
                    controlMode = controlMode,
                    isSlowMo = isSlowMo,
                    isSoundEnabled = isSoundEnabled,
                    isNightMode = isNightMode,
                    isHeadlightsOn = isHeadlightsOn,
                    compactLabels = true,
                    onRepair = onRepair,
                    onReset = onReset,
                    onCycleCamera = onCycleCamera,
                    onToggleControlMode = onToggleControlMode,
                    onToggleSlowMo = onToggleSlowMo,
                    onToggleNightMode = onToggleNightMode,
                    onToggleHeadlights = onToggleHeadlights,
                    onOpenGarage = onOpenGarage,
                    onOpenMap = onOpenMap,
                    onToggleSound = onToggleSound
                )
            }

            DamageSuspensionWidget(telemetry = telemetry, compact = true)
        }
    } else {
        Column(
            verticalArrangement = Arrangement.spacedBy(6.dp),
            modifier = modifier.fillMaxWidth()
        ) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top,
                modifier = Modifier.fillMaxWidth()
            ) {
                DigitalSpeedometerAndGForceWidget(telemetry = telemetry, compact = false)
                DamageSuspensionWidget(telemetry = telemetry, compact = false)
            }
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
            ) {
                ActionButtonsRowContent(
                    telemetry = telemetry,
                    cameraMode = cameraMode,
                    controlMode = controlMode,
                    isSlowMo = isSlowMo,
                    isSoundEnabled = isSoundEnabled,
                    isNightMode = isNightMode,
                    isHeadlightsOn = isHeadlightsOn,
                    compactLabels = false,
                    onRepair = onRepair,
                    onReset = onReset,
                    onCycleCamera = onCycleCamera,
                    onToggleControlMode = onToggleControlMode,
                    onToggleSlowMo = onToggleSlowMo,
                    onToggleNightMode = onToggleNightMode,
                    onToggleHeadlights = onToggleHeadlights,
                    onOpenGarage = onOpenGarage,
                    onOpenMap = onOpenMap,
                    onToggleSound = onToggleSound
                )
            }
        }
    }
}

@Composable
private fun ActionButtonsRowContent(
    telemetry: TelemetryState,
    cameraMode: CameraMode,
    controlMode: ControlMode,
    isSlowMo: Boolean,
    isSoundEnabled: Boolean,
    isNightMode: Boolean,
    isHeadlightsOn: Boolean,
    compactLabels: Boolean,
    onRepair: () -> Unit,
    onReset: () -> Unit,
    onCycleCamera: () -> Unit,
    onToggleControlMode: () -> Unit,
    onToggleSlowMo: () -> Unit,
    onToggleNightMode: () -> Unit,
    onToggleHeadlights: () -> Unit,
    onOpenGarage: () -> Unit,
    onOpenMap: () -> Unit,
    onToggleSound: () -> Unit
) {
    HudActionPill(
        icon = Icons.Filled.Build,
        label = stringResource(R.string.btn_repair),
        highlightColor = if (telemetry.damageTotal > 20 || telemetry.engineStage != EngineStage.OK) TelemetryAmber else null,
        testTagName = "btn_repair",
        onClick = onRepair
    )
    HudActionPill(
        icon = Icons.Filled.Refresh,
        label = if (compactLabels) null else stringResource(R.string.btn_reset),
        highlightColor = null,
        testTagName = "btn_reset",
        onClick = onReset
    )
    HudActionPill(
        icon = Icons.Filled.SportsEsports,
        label = controlMode.shortRu,
        highlightColor = when {
            controlMode.useArrows && controlMode.isSimpleDrive -> TelemetryCyan
            controlMode.useArrows -> TelemetryAmber
            controlMode.isSimpleDrive -> TelemetryGreen
            else -> TelemetryAmber
        },
        testTagName = "btn_control_mode",
        onClick = onToggleControlMode
    )
    HudActionPill(
        icon = Icons.Filled.Videocam,
        label = cameraMode.labelRu,
        highlightColor = TelemetryCyan,
        testTagName = "btn_camera",
        onClick = onCycleCamera
    )
    HudActionPill(
        icon = Icons.Filled.Highlight,
        label = if (compactLabels) null else stringResource(R.string.btn_lights),
        highlightColor = if (isHeadlightsOn) Color(0xFFFDE047) else null,
        testTagName = "btn_headlights",
        onClick = onToggleHeadlights
    )
    HudActionPill(
        icon = if (isNightMode) Icons.Filled.NightsStay else Icons.Filled.WbSunny,
        label = if (isNightMode) stringResource(R.string.btn_night) else stringResource(R.string.btn_day),
        highlightColor = if (isNightMode) Color(0xFF93C5FD) else TelemetryAmber,
        testTagName = "btn_day_night",
        onClick = onToggleNightMode
    )
    HudActionPill(
        icon = Icons.Filled.SlowMotionVideo,
        label = if (isSlowMo) "0.25×" else if (compactLabels) null else stringResource(R.string.btn_slomo),
        highlightColor = if (isSlowMo) RacingRed else null,
        testTagName = "btn_slomo",
        onClick = onToggleSlowMo
    )
    HudActionPill(
        icon = Icons.Filled.DirectionsCar,
        label = stringResource(R.string.btn_garage),
        highlightColor = null,
        testTagName = "btn_garage",
        onClick = onOpenGarage
    )
    HudActionPill(
        icon = Icons.Filled.Map,
        label = stringResource(R.string.btn_map),
        highlightColor = null,
        testTagName = "btn_map",
        onClick = onOpenMap
    )
    HudActionPill(
        icon = if (isSoundEnabled) Icons.AutoMirrored.Filled.VolumeUp else Icons.AutoMirrored.Filled.VolumeOff,
        label = null,
        highlightColor = if (isSoundEnabled) TelemetryGreen else null,
        testTagName = "btn_sound",
        onClick = onToggleSound
    )
}

/**
 * High-contrast motorsport Digital Speedometer + Arc RPM Gauge + Live 2D G-Force Meter.
 */
@Composable
fun DigitalSpeedometerAndGForceWidget(
    telemetry: TelemetryState,
    compact: Boolean
) {
    val rpmRatio = (telemetry.rpm.toFloat() / telemetry.maxRpm.coerceAtLeast(1000)).coerceIn(0f, 1f)
    val rpmColor = when {
        rpmRatio > 0.86f -> RacingRed
        rpmRatio > 0.65f -> TelemetryAmber
        else -> TelemetryCyan
    }
    val brakeColor = when {
        telemetry.brakeTemp >= 78 -> RacingRed
        telemetry.brakeTemp >= 45 -> TelemetryAmber
        else -> Color(0xFF64748B)
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .background(HudGlassBackground)
            .border(1.dp, Color(0x3DFFFFFF), RoundedCornerShape(14.dp))
            .padding(horizontal = if (compact) 8.dp else 10.dp, vertical = if (compact) 5.dp else 7.dp)
            .testTag("speed_rpm_hud")
    ) {
        // 1. Digital Speedometer inside Sweeping Arc RPM Tachometer
        val dialSize = if (compact) 68.dp else 80.dp
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.size(dialSize)
        ) {
            Canvas(modifier = Modifier.size(dialSize)) {
                val strokeW = (if (compact) 5.dp else 6.dp).toPx()
                val pad = strokeW / 2f + 2f
                val arcSize = Size(size.width - pad * 2f, size.height - pad * 2f)

                // Dark circular backing
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF1A2232), Color(0xFF0A0E17))
                    ),
                    radius = size.minDimension / 2f - 1f
                )

                // Background 240° tachometer track
                drawArc(
                    color = Color(0xFF242D3F),
                    startAngle = 150f,
                    sweepAngle = 240f,
                    useCenter = false,
                    topLeft = Offset(pad, pad),
                    size = arcSize,
                    style = Stroke(width = strokeW, cap = StrokeCap.Round)
                )

                // Redline danger zone marker (last 18% of arc)
                drawArc(
                    color = RacingRed.copy(alpha = 0.35f),
                    startAngle = 150f + 240f * 0.82f,
                    sweepAngle = 240f * 0.18f,
                    useCenter = false,
                    topLeft = Offset(pad, pad),
                    size = arcSize,
                    style = Stroke(width = strokeW, cap = StrokeCap.Butt)
                )

                // Active RPM sweep
                if (rpmRatio > 0.01f) {
                    drawArc(
                        color = rpmColor,
                        startAngle = 150f,
                        sweepAngle = 240f * rpmRatio,
                        useCenter = false,
                        topLeft = Offset(pad, pad),
                        size = arcSize,
                        style = Stroke(width = strokeW, cap = StrokeCap.Round)
                    )
                }
            }

            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(top = 4.dp)
            ) {
                Text(
                    text = telemetry.speedKmh.toString(),
                    fontFamily = RussoOneFontFamily,
                    fontSize = if (compact) 20.sp else 24.sp,
                    lineHeight = if (compact) 21.sp else 25.sp,
                    color = CockpitTextPrimary
                )
                Text(
                    text = stringResource(R.string.speed_unit),
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 7.sp,
                    color = CockpitTextSecondary
                )
                Spacer(modifier = Modifier.height(1.dp))
                val gearText =
                    if (telemetry.gearMode == GearMode.D) "D${telemetry.autoGear}" else telemetry.gearMode.code
                Text(
                    text = gearText,
                    fontFamily = RussoOneFontFamily,
                    fontSize = if (compact) 10.sp else 11.sp,
                    color = rpmColor
                )
            }
        }

        // 2. RPM + Brake Disc Thermal Mini Bar
        Column(
            verticalArrangement = Arrangement.spacedBy(3.dp),
            modifier = Modifier.width(if (compact) 52.dp else 62.dp)
        ) {
            Text(
                text = "RPM",
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 7.sp,
                color = CockpitTextSecondary
            )
            Text(
                text = "${telemetry.rpm}",
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = if (compact) 11.sp else 12.sp,
                color = rpmColor
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = "ДИСКИ ${telemetry.brakeTemp}%",
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 7.sp,
                color = if (telemetry.brakeTemp >= 45) brakeColor else CockpitTextSecondary
            )
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(5.dp)
                    .clip(RoundedCornerShape(3.dp))
                    .background(Color(0xFF1F2736))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(fraction = (telemetry.brakeTemp / 100f).coerceIn(0.04f, 1f))
                        .height(5.dp)
                        .clip(RoundedCornerShape(3.dp))
                        .background(brakeColor)
                )
            }
        }

        // 3. Live 2D G-Force Friction Circle Meter
        GForceMeterWidget(
            gLat = telemetry.gLat,
            gLong = telemetry.gLong,
            gForce = telemetry.gForce,
            compact = compact
        )
    }
}

@Composable
private fun GForceMeterWidget(
    gLat: Float,
    gLong: Float,
    gForce: Float,
    compact: Boolean
) {
    val gaugeSize = if (compact) 56.dp else 66.dp
    val gColor = when {
        gForce >= 2.2f -> RacingRed
        gForce >= 1.1f -> TelemetryAmber
        else -> TelemetryCyan
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.testTag("gforce_meter_hud")
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.size(gaugeSize)
        ) {
            Canvas(modifier = Modifier.size(gaugeSize)) {
                val r = size.minDimension / 2f - 2f
                val c = Offset(size.width / 2f, size.height / 2f)

                // Dark radar background
                drawCircle(
                    color = Color(0xFF0C121E),
                    radius = r,
                    center = c
                )
                // Concentric 1G & 2G calibration rings
                drawCircle(
                    color = Color(0x40FFFFFF),
                    radius = r,
                    center = c,
                    style = Stroke(width = 1.dp.toPx())
                )
                drawCircle(
                    color = Color(0x28FFFFFF),
                    radius = r * 0.5f,
                    center = c,
                    style = Stroke(width = 1.dp.toPx())
                )
                // Crosshair axes
                drawLine(
                    color = Color(0x30FFFFFF),
                    start = Offset(c.x - r, c.y),
                    end = Offset(c.x + r, c.y),
                    strokeWidth = 1.dp.toPx()
                )
                drawLine(
                    color = Color(0x30FFFFFF),
                    start = Offset(c.x, c.y - r),
                    end = Offset(c.x, c.y + r),
                    strokeWidth = 1.dp.toPx()
                )

                // Clamp vector inside friction circle (max 2.5G full deflection)
                val maxG = 2.5f
                var nx = (gLat / maxG)
                var ny = (-gLong / maxG) // Braking pushes dot forward (up), acceleration pushes back (down)
                val mag = hypot(nx.toDouble(), ny.toDouble()).toFloat()
                if (mag > 1f) {
                    nx /= mag
                    ny /= mag
                }
                val dotPos = Offset(c.x + nx * (r - 4f), c.y + ny * (r - 4f))

                // Glowing vector trail from center to G-dot
                drawLine(
                    color = gColor.copy(alpha = 0.75f),
                    start = c,
                    end = dotPos,
                    strokeWidth = 2.dp.toPx(),
                    cap = StrokeCap.Round
                )
                // Outer glow halo
                drawCircle(
                    color = gColor.copy(alpha = 0.32f),
                    radius = 6.dp.toPx(),
                    center = dotPos
                )
                // Crisp bright G-force indicator dot
                drawCircle(
                    color = gColor,
                    radius = 3.2.dp.toPx(),
                    center = dotPos
                )
            }
        }
        Text(
            text = String.format(Locale.US, "%.1fG", gForce),
            fontFamily = JetBrainsMonoFontFamily,
            fontWeight = FontWeight.Bold,
            fontSize = 8.sp,
            color = gColor
        )
    }
}

@Composable
private fun DamageSuspensionWidget(
    telemetry: TelemetryState,
    compact: Boolean
) {
    fun zoneColor(pct: Int): Color = when {
        pct >= 65 -> RacingRed
        pct >= 25 -> TelemetryAmber
        else -> TelemetryGreen
    }

    val engineStageColor = when (telemetry.engineStage) {
        EngineStage.OK -> TelemetryGreen
        EngineStage.MIN -> Color(0xFFFACC15)
        EngineStage.MID -> TelemetryAmber
        EngineStage.CRIT -> RacingRed
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .background(HudGlassBackground)
            .border(1.dp, Color(0x38FFFFFF), RoundedCornerShape(14.dp))
            .padding(horizontal = 8.dp, vertical = if (compact) 5.dp else 7.dp)
            .testTag("damage_suspension_hud")
    ) {
        Canvas(modifier = Modifier.size(width = if (compact) 38.dp else 44.dp, height = if (compact) 46.dp else 54.dp)) {
            val w = size.width
            val h = size.height
            val bodyLeft = w * 0.25f
            val bodyW = w * 0.50f

            drawRoundRect(
                color = zoneColor(telemetry.damageFront),
                topLeft = Offset(bodyLeft, 3f),
                size = Size(bodyW, h * 0.24f),
                cornerRadius = CornerRadius(5f, 5f)
            )
            drawRect(
                color = zoneColor(telemetry.damageLeft),
                topLeft = Offset(bodyLeft, h * 0.28f),
                size = Size(bodyW * 0.48f, h * 0.44f)
            )
            drawRect(
                color = zoneColor(telemetry.damageRight),
                topLeft = Offset(bodyLeft + bodyW * 0.52f, h * 0.28f),
                size = Size(bodyW * 0.48f, h * 0.44f)
            )
            drawRoundRect(
                color = zoneColor(telemetry.damageRear),
                topLeft = Offset(bodyLeft, h * 0.74f),
                size = Size(bodyW, h * 0.22f),
                cornerRadius = CornerRadius(4f, 4f)
            )
            drawRoundRect(
                color = Color(0xCCFFFFFF),
                topLeft = Offset(bodyLeft, 3f),
                size = Size(bodyW, h - 6f),
                cornerRadius = CornerRadius(5f, 5f),
                style = Stroke(width = 1.dp.toPx())
            )

            val susp = telemetry.suspension
            val wheelCoords = listOf(
                Offset(2f, h * 0.14f),
                Offset(w - 8f, h * 0.14f),
                Offset(2f, h * 0.64f),
                Offset(w - 8f, h * 0.64f)
            )
            val barH = h * 0.28f
            wheelCoords.forEachIndexed { idx, pos ->
                val comp = susp.getOrElse(idx) { 0.25f }.coerceIn(0f, 1f)
                drawRoundRect(
                    color = Color(0xFF27303F),
                    topLeft = pos,
                    size = Size(5.5f, barH),
                    cornerRadius = CornerRadius(2f, 2f)
                )
                val fillH = barH * comp.coerceAtLeast(0.12f)
                val barColor = if (comp > 0.78f) RacingRed else TelemetryCyan
                drawRoundRect(
                    color = barColor,
                    topLeft = Offset(pos.x, pos.y + (barH - fillH)),
                    size = Size(5.5f, fillH),
                    cornerRadius = CornerRadius(2f, 2f)
                )
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "КУЗОВ ${(100 - telemetry.damageTotal).coerceIn(0, 100)}%",
                    fontFamily = RussoOneFontFamily,
                    fontSize = if (compact) 11.sp else 12.sp,
                    color = zoneColor(telemetry.damageTotal)
                )
            }
            Text(
                text = "ДВС: ${telemetry.engineStage.labelRu}",
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 8.sp,
                color = engineStageColor
            )
            // Compact active subsystem fault badges
            val faults = buildList {
                if (telemetry.brakeTemp >= 78) add("ПЕРЕГРЕВ")
                if (telemetry.radiatorLeak) add("РАДИАТ.")
                if (telemetry.flatTires > 0) add("ШИНА×${telemetry.flatTires}")
                if (telemetry.gearboxSlip) add("КПП")
                if (telemetry.brokenLights > 0) add("ФАРЫ")
            }
            if (faults.isNotEmpty()) {
                Text(
                    text = faults.take(2).joinToString(" • "),
                    fontFamily = JetBrainsMonoFontFamily,
                    fontWeight = FontWeight.Bold,
                    fontSize = 7.sp,
                    color = RacingRed
                )
            } else {
                Text(
                    text = "СИСТЕМЫ ОК",
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 7.sp,
                    color = CockpitTextSecondary
                )
            }
        }
    }
}

@Composable
private fun HudActionPill(
    icon: ImageVector,
    label: String?,
    highlightColor: Color?,
    testTagName: String,
    onClick: () -> Unit
) {
    val borderColor = highlightColor?.copy(alpha = 0.85f) ?: Color(0x38FFFFFF)
    val bgColor = highlightColor?.copy(alpha = 0.22f) ?: HudGlassBackground
    val contentTint = highlightColor ?: CockpitTextPrimary

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        modifier = Modifier
            .height(48.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(bgColor)
            .border(1.dp, borderColor, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = if (label != null) 9.dp else 11.dp)
            .testTag(testTagName)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label ?: testTagName,
            tint = contentTint,
            modifier = Modifier.size(18.dp)
        )
        if (label != null) {
            Text(
                text = label,
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 10.sp,
                color = CockpitTextPrimary
            )
        }
    }
}
