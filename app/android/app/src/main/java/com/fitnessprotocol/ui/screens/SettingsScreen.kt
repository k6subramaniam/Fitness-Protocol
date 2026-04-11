package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.fitnessprotocol.ui.components.fpCardStyle
import com.fitnessprotocol.ui.theme.*

@Composable
fun SettingsScreen() {
    var highContrast by remember { mutableStateOf(false) }
    var showDeleteConfirmation by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp)
    ) {
        Text("Settings", style = FPTypography.headlineLarge)

        SettingsSection("Profile") {
            SettingsRow("Age, Height, Weight", "32, 180cm, 80kg")
            SettingsRow("Goals", "Lean Bulk")
            SettingsRow("Injury Notes", "None")
        }

        SettingsSection("Scan Settings") {
            SettingsRow("Preferred Capture Mode", "3D (LiDAR)")
            SettingsRow("QC Sensitivity", "Strict")
        }

        SettingsSection("AI Coach") {
            SettingsRow("Response Language", "English")
            SettingsRow("Coaching Focus", "Hypertrophy")
        }

        SettingsSection("Preferences") {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Text("High Contrast Mode", style = FPTypography.bodyLarge)
                Spacer(modifier = Modifier.weight(1f))
                Switch(
                    checked = highContrast,
                    onCheckedChange = { highContrast = it },
                    colors = SwitchDefaults.colors(checkedThumbColor = PrimaryOrange, checkedTrackColor = PrimaryOrange.copy(alpha = 0.5f))
                )
            }
        }

        SettingsSection("Data Management") {
            Text("Export Data", style = FPTypography.bodyLarge, color = InfoBlue, modifier = Modifier.clickable { })
            Spacer(modifier = Modifier.height(16.dp))
            Text("Delete All Data", style = FPTypography.bodyLarge, color = ErrorRed, modifier = Modifier.clickable { showDeleteConfirmation = true })
        }

        SettingsSection("About") {
            SettingsRow("App Version", "1.0.0")
            SettingsRow("Model Version", "v1_2d")
            Spacer(modifier = Modifier.height(16.dp))
            Text("Privacy Policy", style = FPTypography.bodyLarge, color = TextSecondary, modifier = Modifier.clickable { })
            Spacer(modifier = Modifier.height(16.dp))
            Text("Wellness Disclaimer", style = FPTypography.bodyLarge, color = TextSecondary, modifier = Modifier.clickable { })
        }
        
        Spacer(modifier = Modifier.height(80.dp))
    }

    if (showDeleteConfirmation) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirmation = false },
            title = { Text("Delete All Data?", color = TextPrimary) },
            text = { Text("This action cannot be undone. All scans, workouts, and profile data will be permanently deleted.", color = TextSecondary) },
            confirmButton = {
                TextButton(onClick = { showDeleteConfirmation = false }) {
                    Text("Delete", color = ErrorRed)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirmation = false }) {
                    Text("Cancel", color = TextPrimary)
                }
            },
            containerColor = CardBackground,
            titleContentColor = TextPrimary,
            textContentColor = TextSecondary
        )
    }
}

@Composable
private fun SettingsSection(title: String, content: @Composable () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text(title, style = FPTypography.headlineMedium)
        Column(modifier = Modifier.fpCardStyle()) {
            content()
        }
    }
}

@Composable
private fun SettingsRow(title: String, value: String) {
    Row(modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
        Text(title, style = FPTypography.bodyLarge)
        Spacer(modifier = Modifier.weight(1f))
        Text(value, style = FPTypography.bodyLarge, color = TextSecondary)
    }
}
