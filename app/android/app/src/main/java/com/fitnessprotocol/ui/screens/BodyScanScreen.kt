package com.fitnessprotocol.ui.screens

import android.view.ViewGroup
import androidx.camera.core.CameraSelector
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import com.fitnessprotocol.core.QCBridge
import com.fitnessprotocol.models.InferenceResult
import com.fitnessprotocol.models.MeterStatus
import com.fitnessprotocol.models.QCGrade
import com.fitnessprotocol.models.QCSummary
import com.fitnessprotocol.ui.components.QCGradeBadge
import com.fitnessprotocol.ui.components.QCMeterHUD
import com.fitnessprotocol.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

sealed class ScanState {
    object Idle : ScanState()
    data class Capturing(val viewName: String) : ScanState()
    object Processing : ScanState()
    data class Results(val result: InferenceResult) : ScanState()
}

class BodyScanViewModel : ViewModel() {
    var state by mutableStateOf<ScanState>(ScanState.Idle)
    var currentSummary by mutableStateOf(QCBridge().getMockSummary())
    var targetDistance by mutableStateOf(2.1)
    var currentDistance by mutableStateOf(2.0)
    var hasFailures by mutableStateOf(false)

    private val viewsToCapture = listOf("Front", "Right Side", "Back", "Left Side")
    private var isUpdating = false

    fun startRealtimeUpdates() {
        isUpdating = true
        viewModelScope.launch {
            while (isUpdating) {
                delay(500)
                if (state is ScanState.Idle) {
                    simulateQCUpdate()
                }
            }
        }
    }

    fun stopRealtimeUpdates() {
        isUpdating = false
    }

    private fun simulateQCUpdate() {
        currentDistance = maxOf(1.5, minOf(2.5, currentDistance + (-0.1..0.1).random()))
        val shouldFail = Math.random() > 0.8
        val newGrade = if (shouldFail) QCGrade.D else QCGrade.A

        val newMeters = currentSummary.meters.map { meter ->
            when (meter.name) {
                "Framing" -> meter.copy(score = if (shouldFail) 40.0 else 100.0, status = if (shouldFail) MeterStatus.FAIL else MeterStatus.OK)
                "Distance" -> {
                    val distOk = Math.abs(currentDistance - targetDistance) < 0.2
                    meter.copy(score = if (distOk) 100.0 else 60.0, status = if (distOk) MeterStatus.OK else MeterStatus.WARN)
                }
                else -> meter
            }
        }

        currentSummary = QCSummary(grade = newGrade, meters = newMeters)
        hasFailures = newMeters.any { it.status == MeterStatus.FAIL }
    }

    fun initiateCapture() {
        stopRealtimeUpdates()
        captureNextView(0)
    }

    private fun captureNextView(index: Int) {
        if (index < viewsToCapture.size) {
            state = ScanState.Capturing(viewsToCapture[index])
            viewModelScope.launch {
                delay(1500)
                captureNextView(index + 1)
            }
        } else {
            state = ScanState.Processing
            viewModelScope.launch {
                delay(3000)
                val mockResult = InferenceResult(
                    bfEstimate = 14.5, ciLower = 13.2, ciUpper = 15.8,
                    grade = if (currentSummary.grade == QCGrade.D) QCGrade.C else currentSummary.grade,
                    method = "3D", scaleSource = "LiDAR",
                    fatMassKg = 11.2, ffmKg = 65.8, waistCm = 82.5, hipCm = 98.0, whr = 0.84,
                    coachingText = "Your body fat is estimated at 14.5%. To continue leaning out, consider a slight caloric deficit of 200 kcal/day while maintaining protein intake."
                )
                state = ScanState.Results(mockResult)
            }
        }
    }
}

@Composable
fun BodyScanScreen(navController: NavController, viewModel: BodyScanViewModel = viewModel()) {
    DisposableEffect(Unit) {
        viewModel.startRealtimeUpdates()
        onDispose { viewModel.stopRealtimeUpdates() }
    }

    Box(modifier = Modifier.fillMaxSize().background(AmoledBlack)) {
        when (val currentState = viewModel.state) {
            is ScanState.Idle -> {
                CameraPreviewView()
                HUDOverlay(viewModel)
            }
            is ScanState.Capturing -> {
                CameraPreviewView()
                CapturingOverlay(currentState.viewName)
            }
            is ScanState.Processing -> {
                ProcessingOverlay()
            }
            is ScanState.Results -> {
                // In a real app, we might navigate here, but for now we just show it
                ScanResultsScreen(navController, currentState.result)
            }
        }
    }
}

@Composable
private fun CameraPreviewView() {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    AndroidView(
        factory = { ctx ->
            val previewView = PreviewView(ctx).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
                scaleType = PreviewView.ScaleType.FILL_CENTER
            }

            val cameraProviderFuture = ProcessCameraProvider.getInstance(ctx)
            cameraProviderFuture.addListener({
                val cameraProvider = cameraProviderFuture.get()
                val preview = Preview.Builder().build().also {
                    it.setSurfaceProvider(previewView.surfaceProvider)
                }
                val cameraSelector = CameraSelector.DEFAULT_FRONT_CAMERA

                try {
                    cameraProvider.unbindAll()
                    cameraProvider.bindToLifecycle(lifecycleOwner, cameraSelector, preview)
                } catch (exc: Exception) {
                    // Handle exception
                }
            }, ContextCompat.getMainExecutor(ctx))

            previewView
        },
        modifier = Modifier.fillMaxSize()
    )
}

@Composable
private fun HUDOverlay(viewModel: BodyScanViewModel) {
    Column(modifier = Modifier.fillMaxSize()) {
        // Top Bar
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("Body Scan", style = FPTypography.headlineMedium)
            QCGradeBadge(grade = viewModel.currentSummary.grade, size = 28)
        }

        if (viewModel.hasFailures) {
            Box(
                modifier = Modifier
                    .padding(horizontal = 16.dp, vertical = 8.dp)
                    .background(WarningYellow, RoundedCornerShape(16.dp))
                    .padding(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Text("Adjust position", style = FPTypography.bodyLarge, color = AmoledBlack)
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Middle Section
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            verticalAlignment = Alignment.Bottom,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            QCMeterHUD(summary = viewModel.currentSummary, isCompact = false)

            Column(
                modifier = Modifier
                    .background(SurfaceDark.copy(alpha = 0.8f), RoundedCornerShape(12.dp))
                    .padding(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text("Distance", style = FPTypography.labelSmall, color = TextSecondary)
                val distColor = if (Math.abs(viewModel.currentDistance - viewModel.targetDistance) < 0.2) SuccessGreen else WarningYellow
                Text(String.format("%.1fm", viewModel.currentDistance), style = FPTypography.headlineSmall, color = distColor)
                Text(String.format("Target: %.1fm", viewModel.targetDistance), style = FPTypography.labelSmall, color = TextMuted)
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Bottom Capture Button
        val isEnabled = viewModel.currentSummary.grade != QCGrade.D
        Box(
            modifier = Modifier.fillMaxWidth().padding(bottom = 100.dp), // Padding for bottom nav
            contentAlignment = Alignment.Center
        ) {
            IconButton(
                onClick = { if (isEnabled) viewModel.initiateCapture() },
                modifier = Modifier.size(64.dp)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(if (isEnabled) PrimaryGradient else Brush.linearGradient(listOf(SurfaceDark, SurfaceDark)), CircleShape)
                        .border(2.dp, if (isEnabled) Color.Transparent else TextMuted, CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.CameraAlt, contentDescription = "Capture", tint = if (isEnabled) Color.White else TextMuted, modifier = Modifier.size(24.dp))
                }
            }
        }
    }
}

@Composable
private fun CapturingOverlay(viewName: String) {
    var isPulsing by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (isPulsing) 1.2f else 0.8f,
        animationSpec = infiniteRepeatable(animation = tween(1000), repeatMode = RepeatMode.Reverse)
    )
    val alpha by animateFloatAsState(
        targetValue = if (isPulsing) 0f else 1f,
        animationSpec = infiniteRepeatable(animation = tween(1000), repeatMode = RepeatMode.Reverse)
    )

    LaunchedEffect(Unit) { isPulsing = true }

    Column(modifier = Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(modifier = Modifier.weight(1f))
        Text(
            "Capturing $viewName...",
            style = FPTypography.headlineLarge,
            color = Color.White,
            modifier = Modifier.background(AmoledBlack.copy(alpha = 0.7f), RoundedCornerShape(16.dp)).padding(16.dp)
        )
        Box(modifier = Modifier.padding(bottom = 100.dp).size(80.dp), contentAlignment = Alignment.Center) {
            Box(modifier = Modifier.fillMaxSize().border(4.dp, PrimaryOrange.copy(alpha = 0.3f), CircleShape))
            Box(modifier = Modifier.fillMaxSize().scale(scale).border(4.dp, PrimaryOrange.copy(alpha = alpha), CircleShape))
        }
    }
}

@Composable
private fun ProcessingOverlay() {
    Column(
        modifier = Modifier.fillMaxSize().background(AmoledBlack),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        CircularProgressIndicator(color = PrimaryOrange, modifier = Modifier.size(64.dp))
        Spacer(modifier = Modifier.height(24.dp))
        Text("Analyzing Body Composition...", style = FPTypography.headlineMedium)
    }
}
