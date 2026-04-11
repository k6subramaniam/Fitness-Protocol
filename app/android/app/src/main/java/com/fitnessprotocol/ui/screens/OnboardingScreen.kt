package com.fitnessprotocol.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.ExperimentalAnimationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.fitnessprotocol.ui.components.FPPrimaryButton
import com.fitnessprotocol.ui.theme.*

@OptIn(ExperimentalAnimationApi::class, ExperimentalMaterial3Api::class)
@Composable
fun OnboardingScreen(navController: NavController) {
    var currentStep by remember { mutableStateOf(0) }
    var primaryGoal by remember { mutableStateOf("Hypertrophy") }
    var targetWeight by remember { mutableStateOf("") }

    val goals = listOf("Hypertrophy", "Leaning Out", "Maintenance", "Strength")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
            .padding(24.dp)
    ) {
        // Progress Bar
        Row(
            modifier = Modifier.fillMaxWidth().padding(top = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            for (i in 0..2) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(4.dp)
                        .background(
                            if (i <= currentStep) PrimaryOrange else Border,
                            RoundedCornerShape(2.dp)
                        )
                )
            }
        }

        Spacer(modifier = Modifier.height(32.dp))

        // Content
        Box(modifier = Modifier.weight(1f)) {
            AnimatedContent(targetState = currentStep) { step ->
                Column(
                    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(24.dp)
                ) {
                    when (step) {
                        0 -> WelcomeStep()
                        1 -> GoalSettingStep(
                            selectedGoal = primaryGoal,
                            onGoalSelected = { primaryGoal = it },
                            targetWeight = targetWeight,
                            onWeightChanged = { targetWeight = it },
                            goals = goals
                        )
                        2 -> DXACalibrationStep()
                    }
                }
            }
        }

        // Bottom Action
        FPPrimaryButton(
            title = if (currentStep == 2) "Get Started" else "Continue",
            onClick = {
                if (currentStep < 2) {
                    currentStep++
                } else {
                    // Save preferences and request notification permissions here
                    navController.navigate("home") {
                        popUpTo("onboarding") { inclusive = true }
                    }
                }
            }
        )
    }
}

@Composable
private fun WelcomeStep() {
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Icon(
            Icons.Default.MonitorHeart,
            contentDescription = null,
            tint = PrimaryOrange,
            modifier = Modifier.size(64.dp)
        )
        Text("Welcome to\nFitness Protocol", style = FPTypography.headlineLarge.copy(fontSize = 32.sp))
        Text(
            "Your AI-driven coaching and body composition tracking system. Let's personalize your experience.",
            style = FPTypography.bodyLarge,
            color = TextSecondary
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun GoalSettingStep(
    selectedGoal: String,
    onGoalSelected: (String) -> Unit,
    targetWeight: String,
    onWeightChanged: (String) -> Unit,
    goals: List<String>
) {
    Column(verticalArrangement = Arrangement.spacedBy(24.dp)) {
        Text("Personalize Your Plan", style = FPTypography.headlineLarge)

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Primary Goal", style = FPTypography.labelLarge)
            goals.forEach { goal ->
                val isSelected = selectedGoal == goal
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(CardBackground, RoundedCornerShape(12.dp))
                        .border(1.dp, if (isSelected) PrimaryOrange else Border, RoundedCornerShape(12.dp))
                        .clickable { onGoalSelected(goal) }
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(goal, style = FPTypography.bodyLarge, color = if (isSelected) PrimaryOrange else TextPrimary)
                    Spacer(modifier = Modifier.weight(1f))
                    if (isSelected) {
                        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = PrimaryOrange)
                    }
                }
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Target Weight (kg)", style = FPTypography.labelLarge)
            OutlinedTextField(
                value = targetWeight,
                onValueChange = onWeightChanged,
                placeholder = { Text("e.g. 75", color = TextMuted) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth(),
                colors = TextFieldDefaults.outlinedTextFieldColors(
                    containerColor = CardBackground,
                    unfocusedBorderColor = Border,
                    focusedBorderColor = PrimaryOrange
                ),
                shape = RoundedCornerShape(12.dp)
            )
        }
    }
}

@Composable
private fun DXACalibrationStep() {
    Column(verticalArrangement = Arrangement.spacedBy(24.dp)) {
        Icon(
            Icons.Default.ViewInAr,
            contentDescription = null,
            tint = PrimaryOrange,
            modifier = Modifier.size(48.dp)
        )
        Text("DXA Calibration", style = FPTypography.headlineLarge)
        Text(
            "Fitness Protocol uses advanced 3D scanning to estimate body fat. For clinical-grade accuracy, we support DXA scan calibration.",
            style = FPTypography.bodyLarge,
            color = TextSecondary
        )

        Column(verticalArrangement = Arrangement.spacedBy(16.dp), modifier = Modifier.padding(top = 16.dp)) {
            InfoRow(Icons.Default.Filter1, "Take a Baseline Scan", "Perform an in-app 3D scan under strict QC conditions (Grade A or B).")
            InfoRow(Icons.Default.Filter2, "Get a DXA Scan", "Visit a clinic for a Dual-Energy X-ray Absorptiometry scan within 48 hours.")
            InfoRow(Icons.Default.Filter3, "Enter Your Results", "Input your DXA body fat percentage. Our AI will compute a personalized offset for all future scans.")
        }
    }
}

@Composable
private fun InfoRow(icon: ImageVector, title: String, desc: String) {
    Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Top) {
        Icon(icon, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(24.dp))
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, style = FPTypography.headlineSmall)
            Text(desc, style = FPTypography.bodyMedium, color = TextSecondary)
        }
    }
}
