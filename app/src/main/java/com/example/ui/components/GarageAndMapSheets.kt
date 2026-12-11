package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DirectionsCar
import androidx.compose.material.icons.filled.Terrain
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.game.ControlMode
import com.example.game.MapType
import com.example.game.VehicleType
import com.example.ui.theme.CarbonOutline
import com.example.ui.theme.CarbonSurface
import com.example.ui.theme.CarbonSurfaceElevated
import com.example.ui.theme.CockpitTextPrimary
import com.example.ui.theme.CockpitTextSecondary
import com.example.ui.theme.RacingRed
import com.example.ui.theme.TelemetryAmber
import com.example.ui.theme.TelemetryCyan
import com.example.ui.theme.TelemetryGreen
import kotlin.math.roundToInt

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GarageBottomSheet(
    selectedVehicle: VehicleType,
    controlMode: ControlMode,
    suspensionStiffness: Float,
    suspensionHeight: Float,
    onSelectVehicle: (VehicleType) -> Unit,
    onSelectControlMode: (ControlMode) -> Unit,
    onSuspensionChanged: (stiffness: Float, height: Float) -> Unit,
    onDismiss: () -> Unit
) {
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = CarbonSurface,
        contentColor = CockpitTextPrimary
    ) {
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .testTag("garage_bottom_sheet")
        ) {
            Text(
                text = stringResource(R.string.sheet_garage_title),
                style = MaterialTheme.typography.headlineSmall,
                color = CockpitTextPrimary
            )

            VehicleType.entries.forEach { vehicle ->
                val isSelected = vehicle == selectedVehicle
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = if (isSelected) RacingRed.copy(alpha = 0.16f) else CarbonSurfaceElevated
                    ),
                    border = BorderStroke(
                        width = if (isSelected) 1.5.dp else 1.dp,
                        color = if (isSelected) RacingRed else CarbonOutline
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectVehicle(vehicle) }
                        .testTag("select_vehicle_${vehicle.id}")
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.padding(14.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.DirectionsCar,
                            contentDescription = vehicle.titleRu,
                            tint = if (isSelected) RacingRed else CockpitTextSecondary,
                            modifier = Modifier.size(28.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = vehicle.titleRu,
                                style = MaterialTheme.typography.titleMedium,
                                color = CockpitTextPrimary
                            )
                            Text(
                                text = vehicle.subtitleRu,
                                style = MaterialTheme.typography.bodyMedium,
                                color = CockpitTextSecondary
                            )
                        }
                        if (isSelected) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = RacingRed,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = CarbonOutline, modifier = Modifier.padding(vertical = 4.dp))

            // Control Mode Selector (4 modes: Wheel/Arrows × Simple/Complex)
            Text(
                text = stringResource(R.string.control_mode_title),
                style = MaterialTheme.typography.titleMedium,
                color = CockpitTextPrimary
            )
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                ControlMode.entries.chunked(2).forEach { rowModes ->
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        rowModes.forEach { mode ->
                            val isSelected = mode == controlMode
                            val accent = when {
                                mode.useArrows && mode.isSimpleDrive -> TelemetryCyan
                                mode.isSimpleDrive -> TelemetryGreen
                                else -> TelemetryAmber
                            }
                            Card(
                                shape = RoundedCornerShape(12.dp),
                                colors = CardDefaults.cardColors(
                                    containerColor = if (isSelected) accent.copy(alpha = 0.16f) else CarbonSurfaceElevated
                                ),
                                border = BorderStroke(
                                    width = if (isSelected) 1.5.dp else 1.dp,
                                    color = if (isSelected) accent else CarbonOutline
                                ),
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { onSelectControlMode(mode) }
                                    .testTag("select_control_mode_${mode.id}")
                            ) {
                                Column(
                                    verticalArrangement = Arrangement.spacedBy(3.dp),
                                    modifier = Modifier.padding(11.dp)
                                ) {
                                    Text(
                                        text = mode.labelRu,
                                        style = MaterialTheme.typography.labelLarge,
                                        color = if (isSelected) accent else CockpitTextPrimary
                                    )
                                    Text(
                                        text = mode.descRu,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = CockpitTextSecondary
                                    )
                                }
                            }
                        }
                    }
                }
            }

            HorizontalDivider(color = CarbonOutline, modifier = Modifier.padding(vertical = 4.dp))

            // Real-time Suspension Tuning Sliders
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = stringResource(R.string.suspension_stiffness),
                    style = MaterialTheme.typography.labelLarge,
                    color = CockpitTextPrimary
                )
                Text(
                    text = "${(suspensionStiffness * 100).roundToInt()}%",
                    style = MaterialTheme.typography.labelSmall,
                    color = TelemetryAmber
                )
            }
            Slider(
                value = suspensionStiffness,
                onValueChange = { onSuspensionChanged(it, suspensionHeight) },
                valueRange = 0.55f..1.65f,
                colors = SliderDefaults.colors(
                    thumbColor = TelemetryAmber,
                    activeTrackColor = TelemetryAmber
                ),
                modifier = Modifier.testTag("slider_suspension_stiffness")
            )

            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = stringResource(R.string.suspension_height),
                    style = MaterialTheme.typography.labelLarge,
                    color = CockpitTextPrimary
                )
                Text(
                    text = "${(suspensionHeight * 100).roundToInt()} см",
                    style = MaterialTheme.typography.labelSmall,
                    color = TelemetryCyan
                )
            }
            Slider(
                value = suspensionHeight,
                onValueChange = { onSuspensionChanged(suspensionStiffness, it) },
                valueRange = -0.08f..0.24f,
                colors = SliderDefaults.colors(
                    thumbColor = TelemetryCyan,
                    activeTrackColor = TelemetryCyan
                ),
                modifier = Modifier.testTag("slider_suspension_height")
            )

            Spacer(modifier = Modifier.height(12.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MapBottomSheet(
    selectedMap: MapType,
    onSelectMap: (MapType) -> Unit,
    onDismiss: () -> Unit
) {
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = CarbonSurface,
        contentColor = CockpitTextPrimary
    ) {
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .testTag("map_bottom_sheet")
        ) {
            Text(
                text = stringResource(R.string.sheet_map_title),
                style = MaterialTheme.typography.headlineSmall,
                color = CockpitTextPrimary
            )

            MapType.entries.forEach { map ->
                val isSelected = map == selectedMap
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = if (isSelected) TelemetryCyan.copy(alpha = 0.16f) else CarbonSurfaceElevated
                    ),
                    border = BorderStroke(
                        width = if (isSelected) 1.5.dp else 1.dp,
                        color = if (isSelected) TelemetryCyan else CarbonOutline
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectMap(map) }
                        .testTag("select_map_${map.id}")
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.padding(14.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Terrain,
                            contentDescription = map.titleRu,
                            tint = if (isSelected) TelemetryCyan else CockpitTextSecondary,
                            modifier = Modifier.size(28.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = map.titleRu,
                                style = MaterialTheme.typography.titleMedium,
                                color = CockpitTextPrimary
                            )
                            Text(
                                text = map.subtitleRu,
                                style = MaterialTheme.typography.bodyMedium,
                                color = CockpitTextSecondary
                            )
                        }
                        if (isSelected) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = TelemetryCyan,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))
        }
    }
}
