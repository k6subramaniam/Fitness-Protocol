package com.fitnessprotocol.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val AmoledBlack = Color(0xFF000000)
val SurfaceDark = Color(0xFF0A0A0A)
val CardBackground = Color(0xFF111111)
val Border = Color(0xFF1A1A1A)
val PrimaryOrange = Color(0xFFFF6B35)
val OrangeGradientEnd = Color(0xFFFF8C5A)
val SuccessGreen = Color(0xFF4CAF50)
val InfoBlue = Color(0xFF2196F3)
val WarningYellow = Color(0xFFFFC107)
val ErrorRed = Color(0xFFF44336)
val TextPrimary = Color(0xFFFFFFFF)
val TextSecondary = Color(0xFF888888)
val TextMuted = Color(0xFF666666)

val PrimaryGradient = Brush.linearGradient(
    colors = listOf(PrimaryOrange, OrangeGradientEnd)
)

val FPTypography = Typography(
    headlineLarge = TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextPrimary), // h1
    headlineMedium = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary), // h2
    headlineSmall = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary), // h3
    bodyLarge = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Normal, color = TextPrimary), // body
    bodyMedium = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Normal, color = TextSecondary), // caption
    labelLarge = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.Medium, color = TextSecondary), // small
    labelSmall = TextStyle(fontSize = 10.sp, fontWeight = FontWeight.Normal, color = TextMuted) // tiny
)

private val DarkColorScheme = darkColorScheme(
    primary = PrimaryOrange,
    background = AmoledBlack,
    surface = SurfaceDark,
    onPrimary = TextPrimary,
    onBackground = TextPrimary,
    onSurface = TextPrimary,
    error = ErrorRed
)

@Composable
fun FitnessProtocolTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    // Force dark theme for AMOLED optimization
    MaterialTheme(
        colorScheme = DarkColorScheme,
        typography = FPTypography,
        content = content
    )
}
