package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.fitnessprotocol.models.QCGrade
import com.fitnessprotocol.ui.components.FPPrimaryButton
import com.fitnessprotocol.ui.theme.*
import kotlin.math.abs

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DXACalibrationModal(
    currentAIEstimate: Double,
    currentGrade: QCGrade,
    isScaleLocked: Boolean,
    onDismiss: () -> Unit
) {
    var dxaInput by remember { mutableStateOf("") }
    var showConfirmation by remember { mutableStateOf(false) }
    var showSuccess by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val hasValidGrade = currentGrade == QCGrade.A || currentGrade == QCGrade.B
    val hasValidInput = dxaInput.toDoubleOrNull() != null
    val canCalibrate = hasValidGrade && isScaleLocked && hasValidInput

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(AmoledBlack)
                .padding(24.dp)
        ) {
            // Top Bar
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Default.Close, contentDescription = "Close", tint = PrimaryOrange)
                }
            }

            if (showSuccess) {
                Column(
                    modifier = Modifier.fillMaxSize(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SuccessGreen, modifier = Modifier.size(64.dp))
                    Spacer(modifier = Modifier.height(24.dp))
                    Text("Calibration Applied", style = FPTypography.headlineLarge)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text("Future scans with A/B grade will use this calibration.", style = FPTypography.bodyLarge, color = TextSecondary, textAlign = TextAlign.Center)
                    Spacer(modifier = Modifier.height(48.dp))
                    FPPrimaryButton("Done") { onDismiss() }
                }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    Text("Enter your DXA body fat %", style = FPTypography.headlineMedium)

                    OutlinedTextField(
                        value = dxaInput,
                        onValueChange = { dxaInput = it },
                        placeholder = { Text("e.g. 15.5", color = TextMuted) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        textStyle = FPTypography.headlineLarge,
                        modifier = Modifier.fillMaxWidth(),
                        colors = TextFieldDefaults.outlinedTextFieldColors(
                            containerColor = CardBackground,
                            unfocusedBorderColor = Border,
                            focusedBorderColor = PrimaryOrange
                        ),
                        shape = RoundedCornerShape(8.dp)
                    )

                    errorMessage?.let {
                        Text(it, style = FPTypography.bodyMedium, color = ErrorRed)
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(SurfaceDark, RoundedCornerShape(8.dp))
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text("Requirements:", style = FPTypography.headlineSmall)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(
                                if (hasValidGrade) Icons.Default.CheckCircle else Icons.Default.Close,
                                contentDescription = null,
                                tint = if (hasValidGrade) SuccessGreen else ErrorRed,
                                modifier = Modifier.size(20.dp)
                            )
                            Text("Grade A or B scan", style = FPTypography.bodyLarge, color = TextSecondary)
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(
                                if (isScaleLocked) Icons.Default.CheckCircle else Icons.Default.Close,
                                contentDescription = null,
                                tint = if (isScaleLocked) SuccessGreen else ErrorRed,
                                modifier = Modifier.size(20.dp)
                            )
                            Text("Locked scale measurement", style = FPTypography.bodyLarge, color = TextSecondary)
                        }
                    }

                    Spacer(modifier = Modifier.weight(1f))

                    FPPrimaryButton("Calibrate", enabled = canCalibrate) {
                        val dxaValue = dxaInput.toDoubleOrNull()
                        if (dxaValue == null) {
                            errorMessage = "Please enter a valid number."
                            return@FPPrimaryButton
                        }
                        errorMessage = null
                        if (abs(dxaValue - currentAIEstimate) > 10.0) {
                            showConfirmation = true
                        } else {
                            showSuccess = true
                        }
                    }
                }
            }
        }

        if (showConfirmation) {
            AlertDialog(
                onDismissRequest = { showConfirmation = false },
                title = { Text("Confirm Large Difference", color = TextPrimary) },
                text = { Text("The entered DXA value differs from your scan by more than 10 percentage points. Are you sure this is correct?", color = TextSecondary) },
                confirmButton = {
                    TextButton(onClick = {
                        showConfirmation = false
                        showSuccess = true
                    }) {
                        Text("Confirm", color = PrimaryOrange)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showConfirmation = false }) {
                        Text("Cancel", color = TextPrimary)
                    }
                },
                containerColor = CardBackground
            )
        }
    }
}
