package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.ui.theme.CockpitTextPrimary
import com.example.ui.theme.HudGlassBackground
import com.example.ui.theme.TelemetryAmber
import com.example.ui.theme.TelemetryCyan

/**
 * Large ergonomic Left / Right arrow steering buttons for arrow-based control modes
 * (both Simple Gas/Reverse and Complex Automatic Transmission).
 */
@Composable
fun ArrowSteeringControl(
    onSteerChanged: (value: Float, active: Boolean) -> Unit,
    modifier: Modifier = Modifier,
    compact: Boolean = false
) {
    var leftPressed by remember { mutableStateOf(false) }
    var rightPressed by remember { mutableStateOf(false) }
    val latestCb by rememberUpdatedState(onSteerChanged)

    fun emitSteer(left: Boolean, right: Boolean) {
        val steer = when {
            left && !right -> -1f
            right && !left -> 1f
            else -> 0f
        }
        latestCb(steer, left || right)
    }

    val btnW = if (compact) 78.dp else 92.dp
    val btnH = if (compact) 74.dp else 86.dp

    Row(
        horizontalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 14.dp),
        verticalAlignment = Alignment.Bottom,
        modifier = modifier.testTag("arrow_steering_control")
    ) {
        SteerArrowButton(
            icon = Icons.AutoMirrored.Filled.KeyboardArrowLeft,
            contentDesc = stringResource(R.string.steer_left_cd),
            testTagName = "btn_steer_left",
            pressed = leftPressed,
            accentColor = TelemetryCyan,
            width = btnW,
            height = btnH,
            onPressedChanged = { isDown ->
                leftPressed = isDown
                emitSteer(isDown, rightPressed)
            }
        )

        SteerArrowButton(
            icon = Icons.AutoMirrored.Filled.KeyboardArrowRight,
            contentDesc = stringResource(R.string.steer_right_cd),
            testTagName = "btn_steer_right",
            pressed = rightPressed,
            accentColor = TelemetryAmber,
            width = btnW,
            height = btnH,
            onPressedChanged = { isDown ->
                rightPressed = isDown
                emitSteer(leftPressed, isDown)
            }
        )
    }
}

@Composable
private fun SteerArrowButton(
    icon: ImageVector,
    contentDesc: String,
    testTagName: String,
    pressed: Boolean,
    accentColor: Color,
    width: Dp,
    height: Dp,
    onPressedChanged: (Boolean) -> Unit
) {
    val latestCb by rememberUpdatedState(onPressedChanged)
    val shape = RoundedCornerShape(18.dp)

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(width = width, height = height)
            .clip(shape)
            .background(
                brush = if (pressed) {
                    Brush.verticalGradient(
                        colors = listOf(accentColor.copy(alpha = 0.55f), accentColor.copy(alpha = 0.28f))
                    )
                } else {
                    Brush.verticalGradient(
                        colors = listOf(HudGlassBackground, Color(0xD80D1119))
                    )
                }
            )
            .border(
                width = if (pressed) 2.dp else 1.2.dp,
                color = if (pressed) accentColor else Color(0x48FFFFFF),
                shape = shape
            )
            .testTag(testTagName)
            .semantics { contentDescription = contentDesc }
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
        Icon(
            imageVector = icon,
            contentDescription = contentDesc,
            tint = if (pressed) Color.White else CockpitTextPrimary,
            modifier = Modifier.size(46.dp)
        )
    }
}
