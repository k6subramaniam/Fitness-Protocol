package com.fitnessprotocol.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitnessprotocol.models.*
import com.fitnessprotocol.ui.theme.*

@Composable
fun Modifier.fpCardStyle(): Modifier = this
    .background(CardBackground, RoundedCornerShape(12.dp))
    .border(1.dp, Border, RoundedCornerShape(12.dp))
    .padding(16.dp)

@Composable
fun FPPrimaryButton(title: String, enabled: Boolean = true, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        enabled = enabled,
        colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, disabledContainerColor = Color.Transparent),
        contentPadding = PaddingValues(0.dp),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    if (enabled) PrimaryGradient else Brush.horizontalGradient(listOf(Border, Border)),
                    RoundedCornerShape(12.dp)
                )
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(title, style = FPTypography.headlineMedium, color = if (enabled) Color.White else TextMuted)
        }
    }
}

@Composable
fun QCGradeBadge(grade: QCGrade, size: Int = 24) {
    val color = when (grade) {
        QCGrade.A -> SuccessGreen
        QCGrade.B -> InfoBlue
        QCGrade.C -> WarningYellow
        QCGrade.D -> ErrorRed
    }
    val textColor = if (grade == QCGrade.C) Color.Black else Color.White
    
    Box(
        modifier = Modifier
            .size(size.dp)
            .background(color, CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = grade.name,
            color = textColor,
            fontSize = (size * 0.5).sp,
            fontWeight = FontWeight.Bold
        )
    }
}

@Composable
fun CIBandView(estimate: Double, ciLower: Double, ciUpper: Double) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(String.format("%.1f%%", estimate), fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(String.format("%.1f", ciLower), fontSize = 11.sp, color = TextSecondary)
            Box(
                modifier = Modifier
                    .height(8.dp)
                    .width(100.dp)
                    .background(
                        Brush.horizontalGradient(listOf(Color.Transparent, PrimaryOrange, Color.Transparent)),
                        RoundedCornerShape(4.dp)
                    )
            )
            Text(String.format("%.1f", ciUpper), fontSize = 11.sp, color = TextSecondary)
        }
    }
}

@Composable
fun ReadinessGauge(score: Double, modifier: Modifier = Modifier) {
    val animatedScore by animateFloatAsState(targetValue = score.toFloat(), animationSpec = tween(1000))
    val color = when (score) {
        in 0.0..40.0 -> ErrorRed
        in 41.0..60.0 -> WarningYellow
        in 61.0..80.0 -> InfoBlue
        else -> SuccessGreen
    }
    
    Box(modifier = modifier, contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.matchParentSize()) {
            drawCircle(color = Border, style = Stroke(width = 8.dp.toPx()))
            drawArc(
                color = color,
                startAngle = -90f,
                sweepAngle = (animatedScore / 100f) * 360f,
                useCenter = false,
                style = Stroke(width = 8.dp.toPx(), cap = StrokeCap.Round)
            )
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text("${animatedScore.toInt()}", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
            Text("Readiness", style = FPTypography.bodySmall, color = TextSecondary)
        }
    }
}

@Composable
fun AdherenceCalendar(days: List<AdherenceDay>) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(7),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        items(days) { day ->
            val fillColor = when (day.status) {
                AdherenceStatus.COMPLETED -> PrimaryOrange
                else -> Color.Transparent
            }
            val strokeColor = when (day.status) {
                AdherenceStatus.COMPLETED, AdherenceStatus.PLANNED -> PrimaryOrange
                AdherenceStatus.REST -> Border
            }
            Box(
                modifier = Modifier
                    .aspectRatio(1f)
                    .background(fillColor, RoundedCornerShape(4.dp))
                    .border(1.dp, strokeColor, RoundedCornerShape(4.dp))
            )
        }
    }
}

@Composable
fun QCMeterHUD(summary: QCSummary, isCompact: Boolean = false) {
    Column(
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier
            .background(SurfaceDark.copy(alpha = 0.8f), RoundedCornerShape(12.dp))
            .padding(if (isCompact) 8.dp else 12.dp)
    ) {
        summary.meters.forEach { meter ->
            if (isCompact) {
                CompactMeterView(meter)
            } else {
                FullMeterView(meter)
            }
        }
    }
}

@Composable
private fun FullMeterView(meter: MeterResult) {
    val color = when (meter.status) {
        MeterStatus.OK -> SuccessGreen
        MeterStatus.WARN -> WarningYellow
        MeterStatus.FAIL -> ErrorRed
    }
    val animatedScore by animateFloatAsState(targetValue = meter.score.toFloat(), animationSpec = tween(300))
    
    Column(verticalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.width(120.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Icon(
                imageVector = getIconForMeter(meter.name),
                contentDescription = null,
                tint = color,
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(meter.name, style = FPTypography.labelSmall, color = TextPrimary)
            Spacer(modifier = Modifier.weight(1f))
            Text("${meter.score.toInt()}", style = FPTypography.labelSmall, color = TextSecondary)
        }
        Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Border, RoundedCornerShape(2.dp))) {
            Box(
                modifier = Modifier
                    .fillMaxHeight()
                    .fillMaxWidth(animatedScore / 100f)
                    .background(color, RoundedCornerShape(2.dp))
            )
        }
    }
}

@Composable
private fun CompactMeterView(meter: MeterResult) {
    val color = when (meter.status) {
        MeterStatus.OK -> SuccessGreen
        MeterStatus.WARN -> WarningYellow
        MeterStatus.FAIL -> ErrorRed
    }
    Box(modifier = Modifier.size(8.dp).background(color, CircleShape))
}

private fun getIconForMeter(name: String) = when (name.lowercase()) {
    "framing" -> Icons.Default.CropFree
    "lighting" -> Icons.Default.WbSunny
    "sharpness" -> Icons.Default.Camera
    "motion" -> Icons.Default.DirectionsRun
    "occlusion" -> Icons.Default.VisibilityOff
    "distance" -> Icons.Default.Straighten
    "breath" -> Icons.Default.Air
    else -> Icons.Default.Circle
}
