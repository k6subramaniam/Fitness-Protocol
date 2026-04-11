package com.fitnessprotocol.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddCircle
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.outlined.Circle
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Folder
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.List
import androidx.compose.ui.unit.sp
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.DirectionsRun
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import android.content.Context
import android.media.RingtoneManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import com.fitnessprotocol.models.AdherenceDay
import com.fitnessprotocol.models.AdherenceStatus
import com.fitnessprotocol.ui.components.AdherenceCalendar
import com.fitnessprotocol.ui.components.FPPrimaryButton
import com.fitnessprotocol.ui.components.fpCardStyle
import com.fitnessprotocol.ui.theme.*
import java.util.*

data class WorkoutSet(val id: UUID = UUID.randomUUID(), var weight: Double, var reps: Int, var rpe: Double, var isCompleted: Boolean = false)
data class ExerciseHistoryEntry(val id: UUID = UUID.randomUUID(), val date: Date, val sets: List<WorkoutSet>)
data class ExerciseVariation(val id: UUID = UUID.randomUUID(), var name: String, var formDetails: String)
data class Exercise(val id: UUID = UUID.randomUUID(), val name: String, val sets: List<WorkoutSet>, val restSeconds: Int, val variations: List<ExerciseVariation> = emptyList(), val history: List<ExerciseHistoryEntry> = emptyList())
data class Routine(val id: UUID = UUID.randomUUID(), val name: String, val exercises: List<Exercise>)

class WorkoutViewModel : ViewModel() {
    var activeDay by mutableStateOf(3)
    var isCompleted by mutableStateOf(false)
    var selectedExercise by mutableStateOf<Exercise?>(null)
    var showRoutineLibrary by mutableStateOf(false)
    
    var savedRoutines = mutableStateListOf(
        Routine(name = "Powerlifting A", exercises = listOf(
            Exercise(name = "Squat", sets = listOf(WorkoutSet(weight = 140.0, reps = 5, rpe = 8.0)), restSeconds = 180),
            Exercise(name = "Bench Press", sets = listOf(WorkoutSet(weight = 100.0, reps = 5, rpe = 8.0)), restSeconds = 120)
        )),
        Routine(name = "Bodybuilding: Pull", exercises = listOf(
            Exercise(name = "Lat Pulldown", sets = listOf(WorkoutSet(weight = 70.0, reps = 12, rpe = 8.0)), restSeconds = 90),
            Exercise(name = "Bicep Curls", sets = listOf(WorkoutSet(weight = 15.0, reps = 15, rpe = 9.0)), restSeconds = 60)
        ))
    )
    
    var isResting by mutableStateOf(false)
    var restTimeRemaining by mutableStateOf(0)
    private var timerJob: Job? = null
    
    private val _timerEvent = MutableSharedFlow<Unit>()
    val timerEvent = _timerEvent.asSharedFlow()
    
    var exercises = mutableStateListOf(
        Exercise(name = "Barbell Deadlift", sets = listOf(
            WorkoutSet(weight = 100.0, reps = 5, rpe = 7.0),
            WorkoutSet(weight = 100.0, reps = 5, rpe = 8.0),
            WorkoutSet(weight = 100.0, reps = 5, rpe = 8.5)
        ), restSeconds = 180, variations = listOf(
            ExerciseVariation(name = "Sumo Deadlift", formDetails = "Wide stance, toes pointed out, vertical torso."),
            ExerciseVariation(name = "Romanian Deadlift", formDetails = "Hinge at hips, slight knee bend, feel the stretch in hamstrings.")
        ), history = listOf(
            ExerciseHistoryEntry(date = Date(System.currentTimeMillis() - 86400000 * 7), sets = listOf(
                WorkoutSet(weight = 95.0, reps = 5, rpe = 7.0, isCompleted = true),
                WorkoutSet(weight = 95.0, reps = 5, rpe = 7.5, isCompleted = true)
            )),
            ExerciseHistoryEntry(date = Date(System.currentTimeMillis() - 86400000 * 14), sets = listOf(
                WorkoutSet(weight = 90.0, reps = 5, rpe = 7.0, isCompleted = true),
                WorkoutSet(weight = 90.0, reps = 5, rpe = 8.0, isCompleted = true)
            ))
        )),
        Exercise(name = "Pull-ups", sets = listOf(
            WorkoutSet(weight = 0.0, reps = 8, rpe = 8.0),
            WorkoutSet(weight = 0.0, reps = 8, rpe = 9.0)
        ), restSeconds = 120, history = listOf(
            ExerciseHistoryEntry(date = Date(System.currentTimeMillis() - 86400000 * 5), sets = listOf(
                WorkoutSet(weight = 0.0, reps = 6, rpe = 8.0, isCompleted = true),
                WorkoutSet(weight = 0.0, reps = 6, rpe = 8.0, isCompleted = true)
            ))
        ))
    )

    val totalVolume: Double
        get() = exercises.flatMap { it.sets }.filter { it.isCompleted }.sumOf { it.weight * it.reps }

    fun completeSet(exIndex: Int, setIndex: Int) {
        val ex = exercises[exIndex]
        val set = ex.sets[setIndex]
        val wasCompleted = set.isCompleted
        
        val newSets = ex.sets.toMutableList()
        newSets[setIndex] = set.copy(isCompleted = !wasCompleted)
        exercises[exIndex] = ex.copy(sets = newSets)
        
        if (!wasCompleted) {
            startRestTimer(ex.restSeconds)
        }
    }

    fun addVariation(exIndex: Int) {
        val ex = exercises[exIndex]
        val newVariations = ex.variations.toMutableList()
        newVariations.add(ExerciseVariation(name = "New Variation", formDetails = ""))
        exercises[exIndex] = ex.copy(variations = newVariations)
    }

    fun removeVariation(exIndex: Int, vIndex: Int) {
        val ex = exercises[exIndex]
        val newVariations = ex.variations.toMutableList()
        newVariations.removeAt(vIndex)
        exercises[exIndex] = ex.copy(variations = newVariations)
    }

    fun updateVariation(exIndex: Int, vIndex: Int, name: String, details: String) {
        val ex = exercises[exIndex]
        val newVariations = ex.variations.toMutableList()
        newVariations[vIndex] = newVariations[vIndex].copy(name = name, formDetails = details)
        exercises[exIndex] = ex.copy(variations = newVariations)
    }

    private fun startRestTimer(seconds: Int) {
        timerJob?.cancel()
        restTimeRemaining = seconds
        isResting = true
        
        timerJob = viewModelScope.launch {
            while (restTimeRemaining > 0) {
                delay(1000)
                restTimeRemaining--
            }
            isResting = false
            _timerEvent.emit(Unit)
        }
    }

    fun skipRest() {
        timerJob?.cancel()
        isResting = false
        restTimeRemaining = 0
    }

    fun finishWorkout() {
        isCompleted = true
    }

    fun saveCurrentAsRoutine(name: String) {
        val routineExercises = exercises.map { ex ->
            ex.copy(sets = ex.sets.map { it.copy(isCompleted = false) })
        }
        savedRoutines.add(Routine(name = name, exercises = routineExercises))
    }

    fun loadRoutine(routine: Routine) {
        exercises.clear()
        exercises.addAll(routine.exercises)
        showRoutineLibrary = false
    }
}

@Composable
fun WorkoutScreen(viewModel: WorkoutViewModel = viewModel()) {
    val context = LocalContext.current
    LaunchedEffect(Unit) {
        viewModel.timerEvent.collect {
            // Vibrate
            val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(500, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(500)
            }
            
            // Play Sound
            try {
                val notification = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                val r = RingtoneManager.getRingtone(context, notification)
                r.play()
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    if (viewModel.isCompleted) {
        CompletionCelebrationView(viewModel)
    } else if (viewModel.showRoutineLibrary) {
        RoutineLibraryScreen(viewModel)
    } else if (viewModel.selectedExercise != null) {
        ExerciseDetailScreen(exercise = viewModel.selectedExercise!!) {
            viewModel.selectedExercise = null
        }
    } else {
        Box(modifier = Modifier.fillMaxSize().background(AmoledBlack)) {
            Column(modifier = Modifier.fillMaxSize()) {
                // Weekly Program View
                LazyRow(contentPadding = PaddingValues(16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(5) { index ->
                        val day = index + 1
                        DayCard(day = day, isActive = day == viewModel.activeDay) { viewModel.activeDay = day }
                    }
                }

                // Session Logger
                Column(modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                        Column {
                            Text("Session Logger", style = FPTypography.headlineMedium)
                            TextButton(
                                onClick = { viewModel.showRoutineLibrary = true },
                                contentPadding = PaddingValues(0.dp),
                                modifier = Modifier.height(24.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Icon(Icons.Default.Folder, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(14.dp))
                                    Text("Routine Library", style = FPTypography.labelSmall, color = PrimaryOrange)
                                }
                            }
                        }
                        Spacer(modifier = Modifier.weight(1f))
                        Text("Volume: ${viewModel.totalVolume.toInt()} kg", style = FPTypography.headlineSmall, color = PrimaryOrange)
                    }

                    viewModel.exercises.forEachIndexed { exIndex, exercise ->
                        ExerciseCard(viewModel, exIndex, exercise)
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        FPPrimaryButton(title = "Finish Workout") { viewModel.finishWorkout() }
                        TextButton(onClick = { viewModel.saveCurrentAsRoutine("Custom Routine ${viewModel.savedRoutines.size + 1}") }) {
                            Text("Save as Routine", style = FPTypography.bodyLarge, color = TextSecondary)
                        }
                    }

                    // Adherence Calendar
                    Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text("28-Day Adherence", style = FPTypography.headlineMedium)
                        AdherenceCalendar(days = mockAdherenceDays())
                    }
                    Spacer(modifier = Modifier.height(if (viewModel.isResting) 120.dp else 80.dp))
                }
            }
            
            AnimatedVisibility(
                visible = viewModel.isResting,
                enter = slideInVertically(initialOffsetY = { it }),
                exit = slideOutVertically(targetOffsetY = { it }),
                modifier = Modifier.align(Alignment.BottomCenter)
            ) {
                RestTimerBanner(viewModel)
            }
        }
    }
}

@Composable
private fun DayCard(day: Int, isActive: Boolean, onClick: () -> Unit) {
    Column(
        modifier = Modifier
            .width(140.dp)
            .background(if (isActive) PrimaryOrange.copy(alpha = 0.1f) else CardBackground, RoundedCornerShape(16.dp))
            .border(if (isActive) 2.dp else 1.dp, if (isActive) PrimaryOrange else Border, RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("Day $day", style = FPTypography.headlineSmall, color = if (isActive) PrimaryOrange else TextPrimary)
            Icon(
                imageVector = if (day % 2 == 0) Icons.Default.FitnessCenter else Icons.Default.DirectionsRun,
                contentDescription = null,
                tint = if (isActive) PrimaryOrange else TextMuted,
                modifier = Modifier.size(16.dp)
            )
        }
        
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(if (day % 2 == 0) "Push" else "Pull", style = FPTypography.bodyLarge.copy(fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold), color = TextPrimary)
            Text(if (day % 2 == 0) "Chest, Shoulders" else "Back, Biceps", style = androidx.compose.ui.text.TextStyle(fontSize = 10.sp), color = TextMuted)
        }
        
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Icon(Icons.Default.Schedule, contentDescription = null, tint = TextSecondary, modifier = Modifier.size(12.dp))
            Text("45 min", style = FPTypography.labelSmall, color = TextSecondary)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ExerciseCard(viewModel: WorkoutViewModel, exIndex: Int, exercise: Exercise) {
    Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Row(verticalAlignment = Alignment.Top) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(exercise.name, style = FPTypography.headlineSmall)
                    IconButton(onClick = { viewModel.selectedExercise = exercise }, modifier = Modifier.size(20.dp)) {
                        Icon(Icons.Default.Info, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(16.dp))
                    }
                }
                Text("Last session: 100kg x 5", style = FPTypography.labelSmall, color = TextSecondary)
            }
            Spacer(modifier = Modifier.weight(1f))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier
                    .background(PrimaryOrange.copy(alpha = 0.1f), RoundedCornerShape(8.dp))
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                Icon(Icons.Default.Timer, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(12.dp))
                Text("${exercise.restSeconds}s", style = FPTypography.labelSmall, color = PrimaryOrange)
            }
        }

        Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp)) {
            Text("Set", modifier = Modifier.width(40.dp), style = FPTypography.bodyMedium, color = TextSecondary)
            Text("kg", modifier = Modifier.width(60.dp), textAlign = TextAlign.Center, style = FPTypography.bodyMedium, color = TextSecondary)
            Text("Reps", modifier = Modifier.width(60.dp), textAlign = TextAlign.Center, style = FPTypography.bodyMedium, color = TextSecondary)
            Text("RPE", modifier = Modifier.width(60.dp), textAlign = TextAlign.Center, style = FPTypography.bodyMedium, color = TextSecondary)
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            exercise.sets.forEachIndexed { setIndex, set ->
                Row(
                    verticalAlignment = Alignment.CenterVertically, 
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(if (set.isCompleted) SuccessGreen.copy(alpha = 0.05f) else SurfaceDark, RoundedCornerShape(8.dp))
                        .border(1.dp, if (set.isCompleted) SuccessGreen.copy(alpha = 0.3f) else Color.Transparent, RoundedCornerShape(8.dp))
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text("${setIndex + 1}", modifier = Modifier.width(40.dp), style = FPTypography.bodyLarge)
                    
                    OutlinedTextField(
                        value = set.weight.toString(),
                        onValueChange = { /* update logic */ },
                        modifier = Modifier.width(60.dp).height(50.dp),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        textStyle = FPTypography.bodyLarge.copy(textAlign = TextAlign.Center),
                        colors = TextFieldDefaults.outlinedTextFieldColors(unfocusedBorderColor = Border, focusedBorderColor = PrimaryOrange)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    OutlinedTextField(
                        value = set.reps.toString(),
                        onValueChange = { /* update logic */ },
                        modifier = Modifier.width(60.dp).height(50.dp),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        textStyle = FPTypography.bodyLarge.copy(textAlign = TextAlign.Center),
                        colors = TextFieldDefaults.outlinedTextFieldColors(unfocusedBorderColor = Border, focusedBorderColor = PrimaryOrange)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(String.format(Locale.US, "%.1f", set.rpe), modifier = Modifier.width(60.dp), textAlign = TextAlign.Center, style = FPTypography.bodyLarge)
                    Spacer(modifier = Modifier.weight(1f))
                    IconButton(onClick = { viewModel.completeSet(exIndex, setIndex) }) {
                        Icon(
                            imageVector = if (set.isCompleted) Icons.Default.CheckCircle else Icons.Outlined.Circle,
                            contentDescription = null,
                            tint = if (set.isCompleted) SuccessGreen else TextMuted,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                }
            }
        }

        // Variations Section
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Text("Exercise Variations", style = FPTypography.bodyLarge.copy(fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold), color = TextPrimary)
                Spacer(modifier = Modifier.weight(1f))
                IconButton(onClick = { viewModel.addVariation(exIndex) }) {
                    Icon(Icons.Default.AddCircle, contentDescription = null, tint = PrimaryOrange)
                }
            }

            exercise.variations.forEachIndexed { vIndex, variation ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(CardBackground.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                        .border(1.dp, Border.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = variation.name,
                            onValueChange = { viewModel.updateVariation(exIndex, vIndex, it, variation.formDetails) },
                            modifier = Modifier.weight(1f),
                            textStyle = FPTypography.bodyLarge.copy(color = PrimaryOrange, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold),
                            colors = TextFieldDefaults.outlinedTextFieldColors(
                                unfocusedBorderColor = Color.Transparent,
                                focusedBorderColor = Color.Transparent,
                                containerColor = Color.Transparent
                            ),
                            placeholder = { Text("Variation Name", style = FPTypography.bodyLarge, color = TextMuted) }
                        )
                        IconButton(onClick = { viewModel.removeVariation(exIndex, vIndex) }) {
                            Icon(Icons.Default.Delete, contentDescription = null, tint = ErrorRed, modifier = Modifier.size(18.dp))
                        }
                    }

                    OutlinedTextField(
                        value = variation.formDetails,
                        onValueChange = { viewModel.updateVariation(exIndex, vIndex, variation.name, it) },
                        placeholder = { Text("Form details (e.g. grip width, tempo)", style = FPTypography.labelSmall, color = TextMuted) },
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = FPTypography.labelSmall.copy(color = TextSecondary),
                        colors = TextFieldDefaults.outlinedTextFieldColors(
                            unfocusedBorderColor = Color.Transparent,
                            focusedBorderColor = PrimaryOrange,
                            containerColor = SurfaceDark
                        ),
                        shape = RoundedCornerShape(8.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun RoutineLibraryScreen(viewModel: WorkoutViewModel) {
    Column(modifier = Modifier.fillMaxSize().background(AmoledBlack)) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(24.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Routine Library", style = FPTypography.headlineLarge, modifier = Modifier.weight(1f))
            IconButton(onClick = { viewModel.showRoutineLibrary = false }) {
                Icon(Icons.Default.Close, contentDescription = null, tint = TextMuted)
            }
        }

        Column(
            modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            viewModel.savedRoutines.forEach { routine ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(CardBackground, RoundedCornerShape(16.dp))
                        .border(1.dp, Border, RoundedCornerShape(16.dp))
                        .clickable { viewModel.loadRoutine(routine) }
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(routine.name, style = FPTypography.headlineSmall, modifier = Modifier.weight(1f))
                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = TextMuted)
                    }

                    Text("${routine.exercises.size} Exercises", style = FPTypography.labelSmall, color = PrimaryOrange)

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        routine.exercises.take(3).forEach { ex ->
                            Text(
                                ex.name,
                                style = androidx.compose.ui.text.TextStyle(fontSize = 10.sp),
                                modifier = Modifier
                                    .background(SurfaceDark, RoundedCornerShape(4.dp))
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                                color = TextSecondary
                            )
                        }
                        if (routine.exercises.size > 3) {
                            Text("+${routine.exercises.size - 3}", style = androidx.compose.ui.text.TextStyle(fontSize = 10.sp), color = TextMuted)
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}

@Composable
private fun ExerciseDetailScreen(exercise: Exercise, onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(AmoledBlack)) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth().padding(24.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(exercise.name, style = FPTypography.headlineLarge, modifier = Modifier.weight(1f))
            IconButton(onClick = onBack) {
                Icon(Icons.Default.Close, contentDescription = null, tint = TextMuted)
            }
        }

        Column(
            modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp)
        ) {
            // Stats Overview
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                StatMiniCard(title = "Rest", value = "${exercise.restSeconds}s", icon = Icons.Default.Timer, modifier = Modifier.weight(1f))
                StatMiniCard(title = "Sets", value = "${exercise.sets.size}", icon = Icons.Default.List, modifier = Modifier.weight(1f))
                StatMiniCard(title = "History", value = "${exercise.history.size}", icon = Icons.Default.History, modifier = Modifier.weight(1f))
            }

            // History Section
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Text("History", style = FPTypography.headlineMedium)
                
                if (exercise.history.isEmpty()) {
                    Text("No history available yet.", style = FPTypography.bodyLarge, color = TextMuted)
                } else {
                    exercise.history.forEach { entry ->
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(CardBackground, RoundedCornerShape(16.dp))
                                .border(1.dp, Border, RoundedCornerShape(16.dp))
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Row {
                                Text(
                                    java.text.SimpleDateFormat("MMM dd, yyyy", Locale.getDefault()).format(entry.date),
                                    style = FPTypography.bodyLarge,
                                    color = PrimaryOrange,
                                    fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                                )
                                Spacer(modifier = Modifier.weight(1f))
                                Text("${entry.sets.size} Sets", style = FPTypography.labelSmall, color = TextMuted)
                            }

                            entry.sets.forEachIndexed { i, set ->
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text("Set ${i + 1}", style = FPTypography.labelSmall, color = TextSecondary)
                                    Spacer(modifier = Modifier.weight(1f))
                                    Text("${set.weight}kg x ${set.reps}", style = FPTypography.bodyLarge)
                                    Spacer(modifier = Modifier.width(16.dp))
                                    Text("RPE ${set.rpe}", style = FPTypography.labelSmall, color = TextMuted, modifier = Modifier.width(50.dp), textAlign = TextAlign.End)
                                }
                            }
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}

@Composable
private fun StatMiniCard(title: String, value: String, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .background(CardBackground, RoundedCornerShape(16.dp))
            .border(1.dp, Border, RoundedCornerShape(16.dp))
            .padding(vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Icon(icon, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(16.dp))
        Text(value, style = FPTypography.headlineSmall)
        Text(title, style = FPTypography.labelSmall, color = TextMuted)
    }
}

@Composable
private fun CompletionCelebrationView(viewModel: WorkoutViewModel) {
    var showConfetti by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (showConfetti) 1.2f else 0.8f,
        animationSpec = infiniteRepeatable(animation = tween(500), repeatMode = RepeatMode.Reverse)
    )

    LaunchedEffect(Unit) { showConfetti = true }

    Column(
        modifier = Modifier.fillMaxSize().background(AmoledBlack).padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Spacer(modifier = Modifier.weight(1f))
        Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(80.dp).scale(scale))
        Spacer(modifier = Modifier.height(24.dp))
        Text("Workout Complete!", style = FPTypography.headlineLarge)
        Spacer(modifier = Modifier.height(24.dp))
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row { Text("Total Volume", color = TextSecondary); Spacer(modifier = Modifier.weight(1f)); Text("${viewModel.totalVolume.toInt()} kg") }
            Row { Text("Exercises", color = TextSecondary); Spacer(modifier = Modifier.weight(1f)); Text("${viewModel.exercises.size}") }
        }
        Spacer(modifier = Modifier.weight(1f))
        FPPrimaryButton(title = "Done") { viewModel.isCompleted = false }
    }
}

private fun mockAdherenceDays(): List<AdherenceDay> {
    return (0 until 28).map { i ->
        val status = if (i % 7 == 0) AdherenceStatus.REST else if (i < 20) AdherenceStatus.COMPLETED else AdherenceStatus.PLANNED
        AdherenceDay(date = Date(System.currentTimeMillis() + i * 86400000L), status = status)
    }
}

@Composable
private fun RestTimerBanner(viewModel: WorkoutViewModel) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .background(CardBackground, RoundedCornerShape(16.dp))
            .border(1.dp, Border, RoundedCornerShape(16.dp))
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(Icons.Default.Timer, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(24.dp))
        Spacer(modifier = Modifier.width(12.dp))
        Column {
            Text("Resting", style = FPTypography.labelSmall, color = TextSecondary)
            val m = viewModel.restTimeRemaining / 60
            val s = viewModel.restTimeRemaining % 60
            Text(String.format(Locale.US, "%02d:%02d", m, s), style = FPTypography.headlineMedium, color = TextPrimary)
        }
        Spacer(modifier = Modifier.weight(1f))
        TextButton(
            onClick = { viewModel.skipRest() },
            colors = ButtonDefaults.textButtonColors(contentColor = PrimaryOrange),
            modifier = Modifier.background(SurfaceDark, RoundedCornerShape(8.dp))
        ) {
            Text("Skip", style = FPTypography.bodyLarge)
        }
    }
}
