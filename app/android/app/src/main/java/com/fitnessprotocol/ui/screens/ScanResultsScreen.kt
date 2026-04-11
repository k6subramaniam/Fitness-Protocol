package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.fitnessprotocol.models.InferenceResult
import com.fitnessprotocol.ui.components.CIBandView
import com.fitnessprotocol.ui.components.QCGradeBadge
import com.fitnessprotocol.ui.components.fpCardStyle
import com.fitnessprotocol.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScanResultsScreen(navController: NavController, result: InferenceResult) {
    var showCalibrationModal by remember { mutableStateOf(false) }
    var showCIModal by remember { mutableStateOf(false) }
    var showMethodModal by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp)
    ) {
        // Top Section
        Column(
            modifier = Modifier.fillMaxWidth().padding(top = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text("Body Fat", style = FPTypography.headlineMedium, color = TextSecondary)
            CIBandView(estimate = result.bfEstimate, ciLower = result.ciLower, ciUpper = result.ciUpper)
            
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                QCGradeBadge(grade = result.grade, size = 28)
                Box(
                    modifier = Modifier
                        .background(SurfaceDark, RoundedCornerShape(16.dp))
                        .border(1.dp, Border, RoundedCornerShape(16.dp))
                        .padding(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Text(result.method, style = FPTypography.labelLarge)
                }
            }
            
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.ViewInAr, contentDescription = null, tint = TextMuted, modifier = Modifier.size(16.dp))
                Text("Scale: ${result.scaleSource}", style = FPTypography.bodyMedium, color = TextMuted)
            }
        }

        // Body Composition Card
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text("Body Composition", style = FPTypography.headlineSmall)
            CompRow("Fat Mass", String.format("%.1f kg", result.fatMassKg))
            Divider(color = Border)
            CompRow("Fat-Free Mass", String.format("%.1f kg", result.ffmKg))
            Divider(color = Border)
            CompRow("Waist", String.format("%.1f cm", result.waistCm))
            Divider(color = Border)
            CompRow("Hip", String.format("%.1f cm", result.hipCm))
            Divider(color = Border)
            CompRow("WHR", String.format("%.2f", result.whr))
        }

        // Action Buttons
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            ActionButton("Calibrate with DXA", Icons.Default.Tune) { showCalibrationModal = true }
            ActionButton("How CI Works", Icons.Default.Info) { showCIModal = true }
            ActionButton("Measurement Method", Icons.Default.Category) { showMethodModal = true }
        }

        // AI Coaching Section
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = PrimaryOrange)
                Text("AI Coaching", style = FPTypography.headlineSmall)
            }
            Text(result.coachingText, style = FPTypography.bodyLarge, color = TextSecondary)
        }
        
        Spacer(modifier = Modifier.height(40.dp))
    }

    if (showCalibrationModal) {
        DXACalibrationModal(
            currentAIEstimate = result.bfEstimate,
            currentGrade = result.grade,
            isScaleLocked = result.scaleSource != "None",
            onDismiss = { showCalibrationModal = false }
        )
    }

    if (showCIModal) {
        AlertDialog(
            onDismissRequest = { showCIModal = false },
            title = { Text("Confidence Intervals", color = TextPrimary) },
            text = { Text("The CI band shows the 90% confidence interval for your estimate. A narrower band means higher confidence, typically achieved with Grade A scans.", color = TextSecondary) },
            confirmButton = { TextButton(onClick = { showCIModal = false }) { Text("Got it", color = PrimaryOrange) } },
            containerColor = CardBackground
        )
    }

    if (showMethodModal) {
        ModalBottomSheet(
            onDismissRequest = { showMethodModal = false },
            containerColor = CardBackground
        ) {
            Column(modifier = Modifier.padding(24.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Measurement Method", style = FPTypography.headlineLarge)
                Spacer(modifier = Modifier.height(16.dp))
                Text("2D vs 3D Method Explanation goes here.", style = FPTypography.bodyLarge, color = TextSecondary)
                Spacer(modifier = Modifier.height(32.dp))
            }
        }
    }
}

@Composable
private fun CompRow(title: String, value: String) {
    Row(modifier = Modifier.fillMaxWidth()) {
        Text(title, style = FPTypography.bodyLarge, color = TextSecondary)
        Spacer(modifier = Modifier.weight(1f))
        Text(value, style = FPTypography.bodyLarge, color = TextPrimary)
    }
}

@Composable
private fun ActionButton(title: String, icon: ImageVector, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(CardBackground, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = TextPrimary, modifier = Modifier.size(24.dp))
        Spacer(modifier = Modifier.width(12.dp))
        Text(title, style = FPTypography.headlineSmall, color = TextPrimary)
        Spacer(modifier = Modifier.weight(1f))
        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = TextMuted, modifier = Modifier.size(16.dp))
    }
}
