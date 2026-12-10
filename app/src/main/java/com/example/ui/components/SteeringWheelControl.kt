package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.ui.theme.RacingRed
import com.example.ui.theme.TelemetryAmber
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

/**
 * Interactive motorsport steering wheel supporting both circular rim rotation
 * and intuitive horizontal thumb dragging with ±360° visual lock.
 */
@Composable
fun SteeringWheelControl(
    steerValue: Float,
    onSteerChanged: (value: Float, active: Boolean) -> Unit,
    modifier: Modifier = Modifier,
    wheelSize: Dp = 156.dp
) {
    val latestSteer by rememberUpdatedState(steerValue)
    val latestCallback by rememberUpdatedState(onSteerChanged)
    val cd = stringResource(R.string.steering_wheel_cd)

    Box(
        modifier = modifier
            .size(wheelSize)
            .testTag("steering_wheel_control")
            .semantics { contentDescription = cd }
            .pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    val cx = size.width / 2f
                    val cy = size.height / 2f

                    var accumAngle = latestSteer * 210f
                    var prevAngle = Math.toDegrees(
                        atan2((down.position.y - cy).toDouble(), (down.position.x - cx).toDouble())
                    ).toFloat()
                    var prevX = down.position.x

                    latestCallback(latestSteer, true)

                    while (true) {
                        val event = awaitPointerEvent()
                        val change = event.changes.firstOrNull { it.id == down.id } ?: break
                        if (!change.pressed) {
                            change.consume()
                            break
                        }

                        val dx = change.position.x - cx
                        val dy = change.position.y - cy
                        val distFromCenter = kotlin.math.hypot(dx, dy)

                        val deltaDeg: Float = if (distFromCenter > size.width * 0.18f) {
                            val curAngle = Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat()
                            var diff = curAngle - prevAngle
                            if (diff > 180f) diff -= 360f
                            if (diff < -180f) diff += 360f
                            prevAngle = curAngle
                            diff * 1.35f
                        } else {
                            // Near center hub: fall back smoothly to horizontal swipe
                            val stepX = change.position.x - prevX
                            stepX * 1.85f
                        }
                        prevX = change.position.x

                        accumAngle = (accumAngle + deltaDeg).coerceIn(-210f, 210f)
                        latestCallback((accumAngle / 210f).coerceIn(-1f, 1f), true)
                        change.consume()
                    }
                    latestCallback(latestSteer, false)
                }
            }
    ) {
        Canvas(modifier = Modifier.size(wheelSize)) {
            val radius = size.minDimension / 2f
            val center = Offset(size.width / 2f, size.height / 2f)
            val rimStroke = radius * 0.21f
            val rimRadius = radius - rimStroke * 0.65f

            // Subtle outer shadow aura
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x55000000), Color.Transparent),
                    center = center,
                    radius = radius * 1.05f
                ),
                radius = radius
            )

            rotate(degrees = steerValue * 240f, pivot = center) {
                // 3 Brushed metallic spokes (left, right, bottom)
                val spokeBrush = Brush.linearGradient(
                    colors = listOf(Color(0xFF4B5563), Color(0xFF9CA3AF), Color(0xFF374151))
                )
                // Left spoke
                drawLine(
                    brush = spokeBrush,
                    start = Offset(center.x - rimRadius * 0.92f, center.y + radius * 0.04f),
                    end = Offset(center.x - radius * 0.16f, center.y + radius * 0.04f),
                    strokeWidth = radius * 0.17f,
                    cap = StrokeCap.Round
                )
                // Right spoke
                drawLine(
                    brush = spokeBrush,
                    start = Offset(center.x + rimRadius * 0.92f, center.y + radius * 0.04f),
                    end = Offset(center.x + radius * 0.16f, center.y + radius * 0.04f),
                    strokeWidth = radius * 0.17f,
                    cap = StrokeCap.Round
                )
                // Bottom sport spoke
                drawLine(
                    brush = spokeBrush,
                    start = Offset(center.x, center.y + radius * 0.18f),
                    end = Offset(center.x, center.y + rimRadius * 0.92f),
                    strokeWidth = radius * 0.2f,
                    cap = StrokeCap.Round
                )
                // Bottom spoke racing cutout
                drawCircle(
                    color = Color(0xFF0E121A),
                    radius = radius * 0.055f,
                    center = Offset(center.x, center.y + rimRadius * 0.56f)
                )

                // Dark leather grip rim base
                drawCircle(
                    brush = Brush.sweepGradient(
                        colors = listOf(
                            Color(0xFF2B303B),
                            Color(0xFF141820),
                            Color(0xFF303746),
                            Color(0xFF13161E),
                            Color(0xFF2B303B)
                        ),
                        center = center
                    ),
                    radius = rimRadius,
                    center = center,
                    style = Stroke(width = rimStroke)
                )

                // Rim specular highlight
                drawCircle(
                    color = Color(0x38FFFFFF),
                    radius = rimRadius + rimStroke * 0.34f,
                    center = center,
                    style = Stroke(width = 1.5.dp.toPx())
                )

                // Red motorsport 12-o'clock top centering stripe
                drawArc(
                    color = RacingRed,
                    startAngle = -97f,
                    sweepAngle = 14f,
                    useCenter = false,
                    topLeft = Offset(center.x - rimRadius, center.y - rimRadius),
                    size = androidx.compose.ui.geometry.Size(rimRadius * 2f, rimRadius * 2f),
                    style = Stroke(width = rimStroke * 1.02f, cap = StrokeCap.Butt)
                )

                // Subtle red inner stitch dashes around grip
                for (deg in 0 until 360 step 15) {
                    val rad = Math.toRadians(deg.toDouble())
                    val sx = center.x + cos(rad).toFloat() * (rimRadius - rimStroke * 0.36f)
                    val sy = center.y + sin(rad).toFloat() * (rimRadius - rimStroke * 0.36f)
                    drawCircle(
                        color = Color(0x66FF3B30),
                        radius = 1.1.dp.toPx(),
                        center = Offset(sx, sy)
                    )
                }

                // Center carbon horn hub
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF363E4E), Color(0xFF121620)),
                        center = Offset(center.x - radius * 0.05f, center.y - radius * 0.05f),
                        radius = radius * 0.34f
                    ),
                    radius = radius * 0.31f,
                    center = center
                )
                drawCircle(
                    color = Color(0x669CA3AF),
                    radius = radius * 0.31f,
                    center = center,
                    style = Stroke(width = 2.dp.toPx())
                )
                // Center motorsport crest dot
                drawCircle(
                    color = if (kotlin.math.abs(steerValue) > 0.06f) TelemetryAmber else RacingRed,
                    radius = radius * 0.1f,
                    center = center
                )
            }
        }
    }
}
