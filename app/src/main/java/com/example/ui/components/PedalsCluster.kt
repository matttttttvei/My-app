package com.example.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.ui.theme.CockpitTextPrimary
import com.example.ui.theme.HudGlassBackground
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.RacingRed
import com.example.ui.theme.RussoOneFontFamily
import com.example.ui.theme.TelemetryAmber
import com.example.ui.theme.TelemetryGreen

/**
 * Brushed-aluminum automotive pedals (Brake + Gas) with proportional vertical touch modulation
 * and a dedicated Handbrake / Drift button.
 */
@Composable
fun PedalsCluster(
    gasValue: Float,
    brakeValue: Float,
    handbrakePressed: Boolean,
    onGasChanged: (Float) -> Unit,
    onBrakeChanged: (Float) -> Unit,
    onHandbrakeChanged: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    compact: Boolean = false,
    isSimpleMode: Boolean = false
) {
    val brakeWidth = when {
        isSimpleMode && compact -> 68.dp
        isSimpleMode -> 78.dp
        compact -> 58.dp
        else -> 68.dp
    }
    val brakeHeight = when {
        isSimpleMode && compact -> 96.dp
        isSimpleMode -> 110.dp
        compact -> 86.dp
        else -> 98.dp
    }
    val gasWidth = when {
        isSimpleMode && compact -> 66.dp
        isSimpleMode -> 76.dp
        compact -> 54.dp
        else -> 64.dp
    }
    val gasHeight = if (compact) 118.dp else 134.dp

    Column(
        horizontalAlignment = Alignment.End,
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = modifier
    ) {
        // Handbrake (Drift / Parking Brake) button above brake pedal
        HandbrakeButton(
            pressed = handbrakePressed,
            onPressedChanged = onHandbrakeChanged
        )

        Row(
            verticalAlignment = Alignment.Bottom,
            horizontalArrangement = Arrangement.spacedBy(if (isSimpleMode) 14.dp else 10.dp)
        ) {
            // Left: Brake Pedal (Complex) OR Brake + Reverse Pedal (Simple)
            ProportionalPedal(
                label = stringResource(if (isSimpleMode) R.string.pedal_reverse else R.string.pedal_brake),
                contentDesc = stringResource(R.string.brake_pedal_cd),
                testTagName = "brake_pedal",
                value = brakeValue,
                accentColor = if (isSimpleMode) TelemetryAmber else RacingRed,
                width = brakeWidth,
                height = brakeHeight,
                isAccelerator = false,
                onValueChanged = onBrakeChanged
            )

            // Right: Tall Floor-Hinged Accelerator Pedal
            ProportionalPedal(
                label = stringResource(R.string.pedal_gas),
                contentDesc = stringResource(R.string.gas_pedal_cd),
                testTagName = "gas_pedal",
                value = gasValue,
                accentColor = if (gasValue > 0.85f) TelemetryAmber else TelemetryGreen,
                width = gasWidth,
                height = gasHeight,
                isAccelerator = true,
                onValueChanged = onGasChanged
            )
        }
    }
}

@Composable
private fun HandbrakeButton(
    pressed: Boolean,
    onPressedChanged: (Boolean) -> Unit
) {
    val latestCb by rememberUpdatedState(onPressedChanged)
    val cd = stringResource(R.string.handbrake_cd)

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(48.dp)
            .clip(CircleShape)
            .background(if (pressed) RacingRed else HudGlassBackground)
            .border(
                width = 1.5.dp,
                color = if (pressed) Color.White else RacingRed.copy(alpha = 0.75f),
                shape = CircleShape
            )
            .testTag("handbrake_button")
            .semantics { contentDescription = cd }
            .pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    latestCb(true)
                    while (true) {
                        val event = awaitPointerEvent()
                        val ch = event.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) {
                            ch.consume()
                            break
                        }
                        ch.consume()
                    }
                    latestCb(false)
                }
            }
    ) {
        Text(
            text = "(P)",
            fontFamily = RussoOneFontFamily,
            fontSize = 13.sp,
            color = CockpitTextPrimary
        )
    }
}

@Composable
private fun ProportionalPedal(
    label: String,
    contentDesc: String,
    testTagName: String,
    value: Float,
    accentColor: Color,
    width: Dp,
    height: Dp,
    isAccelerator: Boolean,
    onValueChanged: (Float) -> Unit
) {
    val latestCb by rememberUpdatedState(onValueChanged)
    val animatedPress by animateFloatAsState(targetValue = value, label = "pedal_$testTagName")

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .testTag(testTagName)
            .semantics { contentDescription = contentDesc }
    ) {
        // Live pressure indicator strip above pedal
        Box(
            modifier = Modifier
                .width(width * 0.72f)
                .height(4.dp)
                .clip(RoundedCornerShape(2.dp))
                .background(Color(0x55000000))
        ) {
            Box(
                modifier = Modifier
                    .width(width * 0.72f * animatedPress.coerceIn(0f, 1f))
                    .height(4.dp)
                    .background(accentColor)
            )
        }

        Spacer(modifier = Modifier.height(4.dp))

        Box(
            modifier = Modifier
                .size(width = width, height = height)
                .graphicsLayer {
                    // Authentic 3D pedal press tilt perspective!
                    scaleX = 1f - animatedPress * 0.06f
                    scaleY = 1f - animatedPress * 0.08f
                    rotationX = animatedPress * 18f
                    cameraDistance = 12f * density
                }
                .pointerInput(Unit) {
                    awaitEachGesture {
                        val down = awaitFirstDown(requireUnconsumed = false)
                        // Touching lower gives partial throttle, touching/sliding higher gives up to 100%
                        val calcPressure = { y: Float ->
                            val normalized = 1f - (y / size.height.coerceAtLeast(1))
                            (0.45f + normalized * 0.65f).coerceIn(0.35f, 1.0f)
                        }
                        latestCb(calcPressure(down.position.y))

                        while (true) {
                            val event = awaitPointerEvent()
                            val change = event.changes.firstOrNull { it.id == down.id } ?: break
                            if (!change.pressed) {
                                change.consume()
                                break
                            }
                            latestCb(calcPressure(change.position.y))
                            change.consume()
                        }
                        latestCb(0f)
                    }
                }
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height

                // Brushed aluminum pedal body
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            Color(0xFFD1D5DB),
                            Color(0xFF9CA3AF),
                            Color(0xFF4B5563)
                        )
                    ),
                    cornerRadius = CornerRadius(12.dp.toPx(), 12.dp.toPx())
                )

                // Dark inner tread plate
                val pad = 5.dp.toPx()
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        colors = listOf(Color(0xFF1F242E), Color(0xFF0F131A))
                    ),
                    topLeft = Offset(pad, pad),
                    size = Size(w - pad * 2, h - pad * 2),
                    cornerRadius = CornerRadius(8.dp.toPx(), 8.dp.toPx())
                )

                // Perforated racing rubber grip slots
                val rows = if (isAccelerator) 6 else 4
                val slotH = (h - pad * 4 - 22.dp.toPx()) / rows
                for (r in 0 until rows) {
                    val y = pad * 2 + r * slotH + 3.dp.toPx()
                    drawRoundRect(
                        color = if (value > 0.05f) accentColor.copy(alpha = 0.72f) else Color(0xFF374151),
                        topLeft = Offset(pad * 2.1f, y),
                        size = Size(w - pad * 4.2f, slotH * 0.42f),
                        cornerRadius = CornerRadius(3.dp.toPx(), 3.dp.toPx())
                    )
                }

                // Glowing active border when pressed
                if (value > 0.02f) {
                    drawRoundRect(
                        color = accentColor.copy(alpha = 0.85f),
                        cornerRadius = CornerRadius(12.dp.toPx(), 12.dp.toPx()),
                        style = androidx.compose.ui.graphics.drawscope.Stroke(width = 2.5.dp.toPx())
                    )
                }
            }

            // Label at bottom of pedal
            Text(
                text = label,
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 10.sp,
                color = if (value > 0.05f) accentColor else CockpitTextPrimary,
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 7.dp)
            )
        }
    }
}
