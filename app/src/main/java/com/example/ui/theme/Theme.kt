package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val MotorsportDarkColorScheme = darkColorScheme(
    primary = RacingRed,
    onPrimary = CockpitTextPrimary,
    primaryContainer = RacingRedDark,
    onPrimaryContainer = CockpitTextPrimary,
    secondary = TelemetryAmber,
    onSecondary = CarbonBlack,
    tertiary = TelemetryCyan,
    onTertiary = CarbonBlack,
    background = CarbonBlack,
    onBackground = CockpitTextPrimary,
    surface = CarbonSurface,
    onSurface = CockpitTextPrimary,
    surfaceVariant = CarbonSurfaceElevated,
    onSurfaceVariant = CockpitTextSecondary,
    outline = CarbonOutline
)

@Composable
fun CrashDriveTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = MotorsportDarkColorScheme,
        typography = Typography,
        content = content
    )
}
