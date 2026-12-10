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
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SlowMotionVideo
import androidx.compose.material.icons.filled.Videocam
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.game.CameraMode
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

/**
 * Landscape-optimized single-row top telemetry & action bar leaving maximum vertical 3D road view.
 */
@Composable
fun TopTelemetryBar(
    telemetry: TelemetryState,
    cameraMode: CameraMode,
    isSlowMo: Boolean,
    isSoundEnabled: Boolean,
    isLandscape: Boolean,
    onRepair: () -> Unit,
    onReset: () -> Unit,
    onCycleCamera: () -> Unit,
    onToggleSlowMo: () -> Unit,
    onOpenGarage: () -> Unit,
    onOpenMap: () -> Unit,
    onToggleSound: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (isLandscape) {
        // Ultra-clean single horizontal strip: [Speed/RPM] --- [Action Pills] --- [Damage/Susp]
        Row(
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = modifier.fillMaxWidth()
        ) {
            SpeedRpmCluster(telemetry = telemetry, compact = true)

            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .weight(1f)
                    .horizontalScroll(rememberScrollState())
            ) {
                ActionButtonsRowContent(
                    telemetry = telemetry,
                    cameraMode = cameraMode,
                    isSlowMo = isSlowMo,
                    isSoundEnabled = isSoundEnabled,
                    compactLabels = true,
                    onRepair = onRepair,
                    onReset = onReset,
                    onCycleCamera = onCycleCamera,
                    onToggleSlowMo = onToggleSlowMo,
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
                SpeedRpmCluster(telemetry = telemetry, compact = false)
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
                    isSlowMo = isSlowMo,
                    isSoundEnabled = isSoundEnabled,
                    compactLabels = false,
                    onRepair = onRepair,
                    onReset = onReset,
                    onCycleCamera = onCycleCamera,
                    onToggleSlowMo = onToggleSlowMo,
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
    isSlowMo: Boolean,
    isSoundEnabled: Boolean,
    compactLabels: Boolean,
    onRepair: () -> Unit,
    onReset: () -> Unit,
    onCycleCamera: () -> Unit,
    onToggleSlowMo: () -> Unit,
    onOpenGarage: () -> Unit,
    onOpenMap: () -> Unit,
    onToggleSound: () -> Unit
) {
    HudActionPill(
        icon = Icons.Filled.Build,
        label = stringResource(R.string.btn_repair),
        highlightColor = if (telemetry.damageTotal > 25) TelemetryAmber else null,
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
        icon = Icons.Filled.Videocam,
        label = cameraMode.labelRu,
        highlightColor = TelemetryCyan,
        testTagName = "btn_camera",
        onClick = onCycleCamera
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

@Composable
private fun SpeedRpmCluster(
    telemetry: TelemetryState,
    compact: Boolean
) {
    val rpmRatio = (telemetry.rpm.toFloat() / telemetry.maxRpm.coerceAtLeast(1000)).coerceIn(0f, 1f)
    val rpmColor = when {
        rpmRatio > 0.86f -> RacingRed
        rpmRatio > 0.65f -> TelemetryAmber
        else -> TelemetryCyan
    }

    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .background(HudGlassBackground)
            .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(12.dp))
            .padding(horizontal = if (compact) 10.dp else 12.dp, vertical = if (compact) 5.dp else 7.dp)
            .testTag("speed_rpm_hud")
    ) {
        Row(
            verticalAlignment = Alignment.Bottom,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(
                text = telemetry.speedKmh.toString().padStart(3, ' '),
                fontFamily = RussoOneFontFamily,
                fontSize = if (compact) 24.sp else 30.sp,
                lineHeight = if (compact) 26.sp else 32.sp,
                color = CockpitTextPrimary
            )
            Column(modifier = Modifier.padding(bottom = 1.dp)) {
                Text(
                    text = stringResource(R.string.speed_unit),
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 8.sp,
                    color = CockpitTextSecondary
                )
                Text(
                    text = "${telemetry.gForce}G",
                    fontFamily = JetBrainsMonoFontFamily,
                    fontWeight = FontWeight.Bold,
                    fontSize = 9.sp,
                    color = if (telemetry.gForce > 2.2f) RacingRed else TelemetryAmber
                )
            }
            val gearText = if (telemetry.gearMode == GearMode.D) "D${telemetry.autoGear}" else telemetry.gearMode.code
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .clip(RoundedCornerShape(7.dp))
                    .background(Color(0xFF1F2937))
                    .border(1.dp, rpmColor, RoundedCornerShape(7.dp))
                    .padding(horizontal = 7.dp, vertical = 2.dp)
            ) {
                Text(
                    text = gearText,
                    fontFamily = RussoOneFontFamily,
                    fontSize = if (compact) 14.sp else 16.sp,
                    color = CockpitTextPrimary
                )
            }
        }

        Spacer(modifier = Modifier.height(4.dp))

        Row(
            horizontalArrangement = Arrangement.spacedBy(2.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            val segments = if (compact) 12 else 14
            val litCount = (rpmRatio * segments).toInt()
            for (i in 0 until segments) {
                val segColor = when {
                    i >= litCount -> Color(0xFF283040)
                    i >= segments - 3 -> RacingRed
                    i >= segments - 6 -> TelemetryAmber
                    else -> TelemetryGreen
                }
                Box(
                    modifier = Modifier
                        .size(width = if (compact) 6.dp else 7.dp, height = 5.dp)
                        .clip(RoundedCornerShape(1.5.dp))
                        .background(segColor)
                )
            }
            Spacer(modifier = Modifier.width(5.dp))
            Text(
                text = "${telemetry.rpm}",
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 8.sp,
                color = rpmColor
            )
        }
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

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .background(HudGlassBackground)
            .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(12.dp))
            .padding(horizontal = 9.dp, vertical = if (compact) 5.dp else 7.dp)
            .testTag("damage_suspension_hud")
    ) {
        Canvas(modifier = Modifier.size(width = if (compact) 40.dp else 46.dp, height = if (compact) 42.dp else 50.dp)) {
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

        Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Text(
                text = "КУЗОВ",
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 8.sp,
                color = CockpitTextSecondary
            )
            Text(
                text = "${(100 - telemetry.damageTotal).coerceIn(0, 100)}%",
                fontFamily = RussoOneFontFamily,
                fontSize = if (compact) 13.sp else 15.sp,
                color = zoneColor(telemetry.damageTotal)
            )
            Text(
                text = "ДВС ${telemetry.engineHealth}%",
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 8.sp,
                color = zoneColor(100 - telemetry.engineHealth)
            )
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
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        modifier = Modifier
            .height(48.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(bgColor)
            .border(1.dp, borderColor, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = if (label != null) 10.dp else 12.dp)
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
                fontSize = 11.sp,
                color = CockpitTextPrimary
            )
        }
    }
}
