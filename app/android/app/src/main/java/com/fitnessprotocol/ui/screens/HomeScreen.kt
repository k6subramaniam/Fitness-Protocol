package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.fitnessprotocol.models.QCGrade
import com.fitnessprotocol.ui.components.*
import com.fitnessprotocol.ui.theme.*

@Composable
fun HomeScreen(navController: NavController) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Text("Fitness Protocol", style = FPTypography.headlineLarge)
            Spacer(modifier = Modifier.weight(1f))
            Box(
                modifier = Modifier.size(40.dp).background(SurfaceDark, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text("JD", color = Color.White, style = FPTypography.headlineSmall)
            }
        }

        // Readiness HUD
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Readiness", style = FPTypography.headlineMedium)
                    Text("Sleep: 85% · HRV: 72% · RHR: 58bpm", style = FPTypography.bodyMedium)
                }
                ReadinessGauge(score = 55.0, modifier = Modifier.size(60.dp))
            }
            // Warning if < 60
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(WarningYellow.copy(alpha = 0.1f), RoundedCornerShape(8.dp))
                    .padding(8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(Icons.Default.Warning, contentDescription = null, tint = WarningYellow, modifier = Modifier.size(16.dp))
                Text("Deload recommended today.", style = FPTypography.labelLarge, color = WarningYellow)
            }
        }

        // Today's Workout
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Today's Workout", style = FPTypography.headlineMedium)
            Column {
                Text("Day 3 — Pull", style = FPTypography.headlineSmall)
                Text("Back, Biceps, Rear Delts · 45 min", style = FPTypography.bodyMedium)
            }
            FPPrimaryButton(title = "Start Workout") {
                navController.navigate("workout")
            }
        }

        // Last Scan Summary
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Last Scan", style = FPTypography.headlineMedium)
                Spacer(modifier = Modifier.weight(1f))
                Text("Oct 24, 2026", style = FPTypography.bodyMedium)
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                CIBandView(estimate = 14.5, ciLower = 13.2, ciUpper = 15.8)
                Spacer(modifier = Modifier.weight(1f))
                QCGradeBadge(grade = QCGrade.A, size = 32)
            }
            Button(
                onClick = { navController.navigate("progress") },
                colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
                modifier = Modifier.fillMaxWidth().border(1.dp, PrimaryOrange, RoundedCornerShape(8.dp))
            ) {
                Text("View Progress Details", color = PrimaryOrange, style = FPTypography.bodyLarge)
            }
        }

        // Macro Summary
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Macros", style = FPTypography.headlineMedium)
                Spacer(modifier = Modifier.weight(1f))
                Text("1,850 / 2,400 kcal", style = FPTypography.bodyMedium)
            }
            Row(modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp))) {
                Box(modifier = Modifier.weight(0.4f).fillMaxHeight().background(PrimaryOrange))
                Box(modifier = Modifier.weight(0.3f).fillMaxHeight().background(InfoBlue))
                Box(modifier = Modifier.weight(0.15f).fillMaxHeight().background(WarningYellow))
                Box(modifier = Modifier.weight(0.15f).fillMaxHeight().background(SurfaceDark))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Protein: 140g", color = PrimaryOrange, style = FPTypography.labelSmall)
                Text("Carbs: 180g", color = InfoBlue, style = FPTypography.labelSmall)
                Text("Fat: 55g", color = WarningYellow, style = FPTypography.labelSmall)
            }
        }

        // AI Coach Quick Access
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = PrimaryOrange)
                Text("Dr. Chen", style = FPTypography.headlineMedium)
            }
            Text(
                "Your recovery is low today. I recommend swapping your heavy deadlifts for light rows and prioritizing sleep tonight.",
                style = FPTypography.bodyLarge,
                color = TextSecondary,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
            Button(
                onClick = { navController.navigate("coach") },
                colors = ButtonDefaults.buttonColors(containerColor = TextPrimary),
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp)
            ) {
                Text("Chat with Dr. Chen", color = AmoledBlack, style = FPTypography.bodyLarge)
            }
        }
        
        Spacer(modifier = Modifier.height(80.dp)) // Bottom nav padding
    }
}
