package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.game.GearMode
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
 * Realistic automatic transmission (АКПП) vertical gate shifter (P - R - N - D)
 * supporting both direct gear taps and dragging the shift knob up/down.
 */
@Composable
fun AutomaticGearShifter(
    currentMode: GearMode,
    autoGear: Int,
    onSelectGear: (GearMode) -> Unit,
    modifier: Modifier = Modifier
) {
    val haptics = LocalHapticFeedback.current
    val latestMode by rememberUpdatedState(currentMode)
    val latestOnSelect by rememberUpdatedState(onSelectGear)
    val cd = stringResource(R.string.shifter_cd)

    val gears = GearMode.entries // P, R, N, D
    val slotHeightDp = 32.dp
    val selectedIndex = gears.indexOf(currentMode).coerceAtLeast(0)
    val knobOffsetY by animateDpAsState(
        targetValue = slotHeightDp * selectedIndex,
        animationSpec = spring(dampingRatio = 0.68f, stiffness = 420f),
        label = "shifter_knob_y"
    )

    val activeAccent = when (currentMode) {
        GearMode.P -> RacingRed
        GearMode.R -> TelemetryAmber
        GearMode.N -> TelemetryCyan
        GearMode.D -> TelemetryGreen
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(HudGlassBackground)
            .border(1.2.dp, Color(0x44FFFFFF), RoundedCornerShape(16.dp))
            .padding(horizontal = 8.dp, vertical = 7.dp)
            .testTag("automatic_gear_shifter")
            .semantics { contentDescription = cd }
    ) {
        // Active gear telemetry header (e.g., D3, R, N, P)
        Text(
            text = if (currentMode == GearMode.D) "D$autoGear" else currentMode.code,
            fontFamily = RussoOneFontFamily,
            fontSize = 15.sp,
            color = activeAccent,
            modifier = Modifier.padding(bottom = 4.dp)
        )

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier.pointerInput(Unit) {
                var dragAccum = 0f
                detectVerticalDragGestures(
                    onDragStart = { dragAccum = 0f },
                    onVerticalDrag = { change, dragAmount ->
                        change.consume()
                        dragAccum += dragAmount
                        val thresholdPx = 42f
                        if (dragAccum > thresholdPx) {
                            val idx = (gears.indexOf(latestMode) + 1).coerceAtMost(gears.lastIndex)
                            if (gears[idx] != latestMode) {
                                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                latestOnSelect(gears[idx])
                            }
                            dragAccum = 0f
                        } else if (dragAccum < -thresholdPx) {
                            val idx = (gears.indexOf(latestMode) - 1).coerceAtLeast(0)
                            if (gears[idx] != latestMode) {
                                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                latestOnSelect(gears[idx])
                            }
                            dragAccum = 0f
                        }
                    }
                )
            }
        ) {
            // Illuminated P / R / N / D labels column
            Column(
                verticalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.height(slotHeightDp * gears.size)
            ) {
                gears.forEach { gear ->
                    val isSelected = gear == currentMode
                    val labelColor by animateColorAsState(
                        targetValue = when {
                            !isSelected -> CockpitTextSecondary
                            gear == GearMode.P -> RacingRed
                            gear == GearMode.R -> TelemetryAmber
                            gear == GearMode.N -> TelemetryCyan
                            else -> TelemetryGreen
                        },
                        label = "gear_label_${gear.code}"
                    )
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(width = 24.dp, height = slotHeightDp)
                            .clip(RoundedCornerShape(6.dp))
                            .clickable {
                                if (gear != currentMode) {
                                    haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                    onSelectGear(gear)
                                }
                            }
                            .testTag("gear_button_${gear.code.lowercase()}")
                    ) {
                        Text(
                            text = gear.code,
                            fontFamily = JetBrainsMonoFontFamily,
                            fontWeight = FontWeight.Bold,
                            fontSize = if (isSelected) 15.sp else 12.sp,
                            color = labelColor
                        )
                    }
                }
            }

            // Recessed chrome gate track + sliding metallic shift lever knob
            Box(
                contentAlignment = Alignment.TopCenter,
                modifier = Modifier
                    .width(26.dp)
                    .height(slotHeightDp * gears.size)
            ) {
                // Dark gate slot
                Box(
                    modifier = Modifier
                        .width(8.dp)
                        .height(slotHeightDp * gears.size - 8.dp)
                        .align(Alignment.Center)
                        .clip(RoundedCornerShape(4.dp))
                        .background(Color(0xFF07090D))
                        .border(1.dp, Color(0xFF334155), RoundedCornerShape(4.dp))
                )

                // Sliding tactile metallic knob
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .offset(y = knobOffsetY + 2.dp)
                        .size(width = 26.dp, height = 28.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            Brush.verticalGradient(
                                listOf(Color(0xFF94A3B8), Color(0xFF334155), Color(0xFF1E293B))
                            )
                        )
                        .border(1.5.dp, activeAccent, RoundedCornerShape(8.dp))
                ) {
                    Box(
                        modifier = Modifier
                            .size(6.dp)
                            .clip(CircleShape)
                            .background(activeAccent)
                    )
                }
            }
        }

        Text(
            text = "АКПП",
            fontFamily = JetBrainsMonoFontFamily,
            fontSize = 9.sp,
            color = CockpitTextSecondary,
            modifier = Modifier.padding(top = 3.dp)
        )
    }
}
