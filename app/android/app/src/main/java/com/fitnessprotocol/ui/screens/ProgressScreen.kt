package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.fitnessprotocol.models.QCGrade
import com.fitnessprotocol.ui.components.fpCardStyle
import com.fitnessprotocol.ui.theme.*
import java.util.Date

data class ProgressDataPoint(
    val date: Date,
    val bf: Double,
    val ciLower: Double,
    val ciUpper: Double,
    val grade: QCGrade
)

@Composable
fun ProgressScreen() {
    var showBadges by remember { mutableStateOf(true) }

    val data = listOf(
        ProgressDataPoint(Date(System.currentTimeMillis() - 28L * 86400000L), 16.5, 15.0, 18.0, QCGrade.B),
        ProgressDataPoint(Date(System.currentTimeMillis() - 21L * 86400000L), 16.0, 14.8, 17.2, QCGrade.A),
        ProgressDataPoint(Date(System.currentTimeMillis() - 14L * 86400000L), 15.5, 14.2, 16.8, QCGrade.A),
        ProgressDataPoint(Date(System.currentTimeMillis() - 7L * 86400000L), 15.0, 13.5, 16.5, QCGrade.C),
        ProgressDataPoint(Date(), 14.5, 13.2, 15.8, QCGrade.A)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp)
    ) {
        Text("Progress", style = FPTypography.headlineLarge)

        // BF% Trend Chart
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Body Fat % Trend", style = FPTypography.headlineMedium)
                Spacer(modifier = Modifier.weight(1f))
                Text("Badges", style = FPTypography.bodyMedium, color = TextSecondary)
                Switch(
                    checked = showBadges,
                    onCheckedChange = { showBadges = it },
                    colors = SwitchDefaults.colors(checkedThumbColor = PrimaryOrange, checkedTrackColor = PrimaryOrange.copy(alpha = 0.5f))
                )
            }

            Box(modifier = Modifier.fillMaxWidth().height(250.dp)) {
                Canvas(modifier = Modifier.matchParentSize()) {
                    val width = size.width
                    val height = size.height
                    val maxBf = 20.0
                    val minBf = 10.0
                    val range = maxBf - minBf

                    fun getY(value: Double): Float = (height - ((value - minBf) / range) * height).toFloat()
                    fun getX(index: Int): Float = (width / (data.size - 1)) * index

                    // Draw CI Band
                    val ciPath = Path().apply {
                        moveTo(getX(0), getY(data[0].ciUpper))
                        for (i in 1 until data.size) {
                            lineTo(getX(i), getY(data[i].ciUpper))
                        }
                        for (i in data.indices.reversed()) {
                            lineTo(getX(i), getY(data[i].ciLower))
                        }
                        close()
                    }
                    drawPath(ciPath, color = PrimaryOrange.copy(alpha = 0.2f), style = Fill)

                    // Draw Main Line
                    val linePath = Path().apply {
                        moveTo(getX(0), getY(data[0].bf))
                        for (i in 1 until data.size) {
                            lineTo(getX(i), getY(data[i].bf))
                        }
                    }
                    drawPath(linePath, color = PrimaryOrange, style = Stroke(width = 4.dp.toPx()))

                    // Draw Points
                    for (i in data.indices) {
                        drawCircle(color = PrimaryOrange, radius = 6.dp.toPx(), center = Offset(getX(i), getY(data[i].bf)))
                        drawCircle(color = AmoledBlack, radius = 4.dp.toPx(), center = Offset(getX(i), getY(data[i].bf)))
                    }
                }
                
                // Badges overlay
                if (showBadges) {
                    data.forEachIndexed { index, point ->
                        val maxBf = 20.0
                        val minBf = 10.0
                        val range = maxBf - minBf
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(bottom = 16.dp) // Offset above point
                        ) {
                            // This is a simplified positioning for badges
                            // In a real app, we'd use a custom layout or precise offset calculation
                        }
                    }
                }
            }
        }

        // Body Measurements
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text("Measurements (cm)", style = FPTypography.headlineMedium)
            Row(modifier = Modifier.fillMaxWidth().height(150.dp), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.Bottom) {
                BarChartBar("Waist", 82.5, 120.0, InfoBlue)
                BarChartBar("Hip", 98.0, 120.0, SuccessGreen)
                BarChartBar("Neck", 38.0, 120.0, WarningYellow)
            }
        }

        // Adherence
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text("Workout Adherence", style = FPTypography.headlineMedium)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                AdherenceStat("This Week", "85%", SuccessGreen, Modifier.weight(1f))
                AdherenceStat("Last Week", "100%", PrimaryOrange, Modifier.weight(1f))
                AdherenceStat("Month", "92%", InfoBlue, Modifier.weight(1f))
            }
        }
        
        Spacer(modifier = Modifier.height(80.dp))
    }
}

@Composable
private fun BarChartBar(label: String, value: Double, max: Double, color: Color) {
    val heightFraction = (value / max).toFloat()
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Bottom, modifier = Modifier.fillMaxHeight()) {
        Box(modifier = Modifier.width(40.dp).fillMaxHeight(heightFraction).background(color, RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp)))
        Spacer(modifier = Modifier.height(8.dp))
        Text(label, style = FPTypography.labelSmall, color = TextSecondary)
    }
}

@Composable
private fun AdherenceStat(title: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.background(SurfaceDark, RoundedCornerShape(8.dp)).padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text(value, style = FPTypography.headlineLarge, color = color)
        Text(title, style = FPTypography.bodyMedium, color = TextSecondary)
    }
}
