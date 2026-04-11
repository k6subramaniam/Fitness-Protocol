package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.fitnessprotocol.ui.components.FPPrimaryButton
import com.fitnessprotocol.ui.components.fpCardStyle
import com.fitnessprotocol.ui.theme.*
import java.util.UUID

data class CustomMeal(
    val id: UUID = UUID.randomUUID(),
    val name: String,
    val calories: Int,
    val protein: Int,
    val carbs: Int,
    val fat: Int
)

data class DailyMacroSummary(
    val id: UUID = UUID.randomUUID(),
    val dayName: String,
    val calories: Int,
    val protein: Int,
    val carbs: Int,
    val fat: Int
)

class NutritionViewModel : ViewModel() {
    var meals = mutableStateListOf(
        CustomMeal(name = "Breakfast: Oatmeal & Eggs", calories = 450, protein = 30, carbs = 45, fat = 15),
        CustomMeal(name = "Lunch: Chicken Salad", calories = 600, protein = 50, carbs = 20, fat = 25)
    )

    var targetCalories by mutableStateOf(2400)
    var targetProtein by mutableStateOf(180)
    var targetCarbs by mutableStateOf(250)
    var targetFat by mutableStateOf(70)

    val totalCalories: Int get() = meals.sumOf { it.calories }
    val totalProtein: Int get() = meals.sumOf { it.protein }
    val totalCarbs: Int get() = meals.sumOf { it.carbs }
    val totalFat: Int get() = meals.sumOf { it.fat }

    var weeklyHistory = mutableStateListOf(
        DailyMacroSummary(dayName = "Mon", calories = 2300, protein = 170, carbs = 240, fat = 65),
        DailyMacroSummary(dayName = "Tue", calories = 2450, protein = 185, carbs = 260, fat = 75),
        DailyMacroSummary(dayName = "Wed", calories = 2100, protein = 160, carbs = 220, fat = 60),
        DailyMacroSummary(dayName = "Thu", calories = 2500, protein = 190, carbs = 270, fat = 80),
        DailyMacroSummary(dayName = "Fri", calories = 2400, protein = 180, carbs = 250, fat = 70),
        DailyMacroSummary(dayName = "Sat", calories = 2800, protein = 160, carbs = 320, fat = 90),
        DailyMacroSummary(dayName = "Sun", calories = 2200, protein = 175, carbs = 230, fat = 65)
    )

    val avgCalories: Int get() = if (weeklyHistory.isNotEmpty()) weeklyHistory.sumOf { it.calories } / weeklyHistory.size else 0
    val avgProtein: Int get() = if (weeklyHistory.isNotEmpty()) weeklyHistory.sumOf { it.protein } / weeklyHistory.size else 0
    val avgCarbs: Int get() = if (weeklyHistory.isNotEmpty()) weeklyHistory.sumOf { it.carbs } / weeklyHistory.size else 0
    val avgFat: Int get() = if (weeklyHistory.isNotEmpty()) weeklyHistory.sumOf { it.fat } / weeklyHistory.size else 0

    fun addMeal(name: String, cals: Int, p: Int, c: Int, f: Int) {
        meals.add(CustomMeal(name = name, calories = cals, protein = p, carbs = c, fat = f))
    }

    fun updateGoals(cals: Int, p: Int, c: Int, f: Int) {
        targetCalories = cals
        targetProtein = p
        targetCarbs = c
        targetFat = f
    }
}

@Composable
fun NutritionScreen(viewModel: NutritionViewModel = viewModel()) {
    var isDaily by remember { mutableStateOf(true) }
    var showCustomMealDialog by remember { mutableStateOf(false) }
    var showSetGoalsDialog by remember { mutableStateOf(false) }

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
            Text("Nutrition", style = FPTypography.headlineLarge)
            Spacer(modifier = Modifier.weight(1f))
            // Custom Segmented Control
            Row(modifier = Modifier.background(SurfaceDark, RoundedCornerShape(8.dp)).padding(4.dp)) {
                Box(modifier = Modifier.background(if (isDaily) CardBackground else Color.Transparent, RoundedCornerShape(4.dp)).clickable { isDaily = true }.padding(horizontal = 12.dp, vertical = 6.dp)) {
                    Text("Daily", style = FPTypography.bodyMedium, color = if (isDaily) TextPrimary else TextSecondary)
                }
                Box(modifier = Modifier.background(if (!isDaily) CardBackground else Color.Transparent, RoundedCornerShape(4.dp)).clickable { isDaily = false }.padding(horizontal = 12.dp, vertical = 6.dp)) {
                    Text("Weekly", style = FPTypography.bodyMedium, color = if (!isDaily) TextPrimary else TextSecondary)
                }
            }
        }

        if (isDaily) {
            // Daily Targets Card
            Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(24.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                    Text("Today's Targets", style = FPTypography.headlineMedium)
                    Spacer(modifier = Modifier.weight(1f))
                    Button(
                        onClick = { showSetGoalsDialog = true },
                        colors = ButtonDefaults.buttonColors(containerColor = PrimaryOrange),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                        modifier = Modifier.height(32.dp)
                    ) {
                        Text("Set Daily Goals", style = FPTypography.labelSmall, color = Color.White)
                    }
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    MacroRing("Calories", viewModel.totalCalories.toDouble(), viewModel.targetCalories.toDouble(), PrimaryOrange, "kcal")
                    MacroRing("Protein", viewModel.totalProtein.toDouble(), viewModel.targetProtein.toDouble(), InfoBlue, "g")
                    MacroRing("Carbs", viewModel.totalCarbs.toDouble(), viewModel.targetCarbs.toDouble(), SuccessGreen, "g")
                    MacroRing("Fat", viewModel.totalFat.toDouble(), viewModel.targetFat.toDouble(), WarningYellow, "g")
                }
            }

            // Quick Add
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                QuickAddButton(Icons.Default.LocalCafe, "Coffee", Modifier.weight(1f))
                QuickAddButton(Icons.Default.WaterDrop, "Water", Modifier.weight(1f))
                QuickAddButton(Icons.Default.Eco, "Salad", Modifier.weight(1f))
                QuickAddButton(Icons.Default.Bolt, "Shake", Modifier.weight(1f))
            }

            // Meal Log
            Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                    Text("Meal Log", style = FPTypography.headlineMedium)
                    Spacer(modifier = Modifier.weight(1f))
                    IconButton(onClick = { showCustomMealDialog = true }, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Default.AddCircle, contentDescription = "Add Meal", tint = PrimaryOrange)
                    }
                }

                viewModel.meals.forEachIndexed { index, meal ->
                    MealRow(meal.name, meal.calories, meal.protein, meal.carbs, meal.fat)
                    if (index < viewModel.meals.size - 1) {
                        Divider(color = Border)
                    }
                }
            }
        } else {
            WeeklySummaryView(viewModel)
        }
        
        Spacer(modifier = Modifier.height(80.dp))
    }

    if (showCustomMealDialog) {
        CustomMealDialog(
            onDismiss = { showCustomMealDialog = false },
            onSave = { name, cals, p, c, f ->
                viewModel.addMeal(name, cals, p, c, f)
                showCustomMealDialog = false
            }
        )
    }

    if (showSetGoalsDialog) {
        SetGoalsDialog(
            viewModel = viewModel,
            onDismiss = { showSetGoalsDialog = false },
            onSave = { cals, p, c, f ->
                viewModel.updateGoals(cals, p, c, f)
                showSetGoalsDialog = false
            }
        )
    }
}

@Composable
private fun WeeklySummaryView(viewModel: NutritionViewModel) {
    Column(verticalArrangement = Arrangement.spacedBy(24.dp)) {
        // Averages
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text("7-Day Averages", style = FPTypography.headlineMedium)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                MacroRing("Calories", viewModel.avgCalories.toDouble(), viewModel.targetCalories.toDouble(), PrimaryOrange, "kcal")
                MacroRing("Protein", viewModel.avgProtein.toDouble(), viewModel.targetProtein.toDouble(), InfoBlue, "g")
                MacroRing("Carbs", viewModel.avgCarbs.toDouble(), viewModel.targetCarbs.toDouble(), SuccessGreen, "g")
                MacroRing("Fat", viewModel.avgFat.toDouble(), viewModel.targetFat.toDouble(), WarningYellow, "g")
            }
        }

        // Trend Chart
        Column(modifier = Modifier.fpCardStyle(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text("Caloric Trend", style = FPTypography.headlineMedium)
            
            val maxCals = maxOf(viewModel.weeklyHistory.maxOfOrNull { it.calories } ?: 3000, viewModel.targetCalories)
            
            Row(
                modifier = Modifier.fillMaxWidth().height(180.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Bottom
            ) {
                viewModel.weeklyHistory.forEach { day ->
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Bottom,
                        modifier = Modifier.weight(1f)
                    ) {
                        val heightFraction = (day.calories.toFloat() / maxCals.toFloat()).coerceIn(0f, 1f)
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(0.6f)
                                .fillMaxHeight(heightFraction)
                                .background(
                                    if (day.calories > viewModel.targetCalories) PrimaryOrange else SuccessGreen,
                                    RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp)
                                )
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(day.dayName, style = FPTypography.labelSmall, color = TextSecondary)
                    }
                }
            }
        }
    }
}

@Composable
private fun MacroRing(title: String, current: Double, target: Double, color: Color, suffix: String) {
    val progress = if (target > 0) (current / target).coerceAtMost(1.0).toFloat() else 0f
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Box(modifier = Modifier.size(60.dp), contentAlignment = Alignment.Center) {
            Canvas(modifier = Modifier.matchParentSize()) {
                drawCircle(color = Border, style = Stroke(width = 6.dp.toPx()))
                drawArc(
                    color = color,
                    startAngle = -90f,
                    sweepAngle = progress * 360f,
                    useCenter = false,
                    style = Stroke(width = 6.dp.toPx(), cap = StrokeCap.Round)
                )
            }
            Text("${current.toInt()}", style = FPTypography.labelLarge, color = TextPrimary)
        }
        Text(title, style = FPTypography.labelSmall, color = TextSecondary)
    }
}

@Composable
private fun QuickAddButton(icon: ImageVector, title: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .background(CardBackground, RoundedCornerShape(12.dp))
            .border(1.dp, Border, RoundedCornerShape(12.dp))
            .padding(vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Icon(icon, contentDescription = null, tint = PrimaryOrange, modifier = Modifier.size(20.dp))
        Text(title, style = FPTypography.labelSmall, color = TextPrimary)
    }
}

@Composable
private fun MealRow(name: String, cals: Int, p: Int, c: Int, f: Int) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(modifier = Modifier.fillMaxWidth()) {
            Text(name, style = FPTypography.headlineSmall)
            Spacer(modifier = Modifier.weight(1f))
            Text("$cals kcal", style = FPTypography.headlineSmall, color = PrimaryOrange)
        }
        Row(modifier = Modifier.fillMaxWidth()) {
            Text("P: ${p}g", color = InfoBlue, style = FPTypography.bodyMedium)
            Spacer(modifier = Modifier.weight(1f))
            Text("C: ${c}g", color = SuccessGreen, style = FPTypography.bodyMedium)
            Spacer(modifier = Modifier.weight(1f))
            Text("F: ${f}g", color = WarningYellow, style = FPTypography.bodyMedium)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CustomMealDialog(onDismiss: () -> Unit, onSave: (String, Int, Int, Int, Int) -> Unit) {
    var name by remember { mutableStateOf("") }
    var calories by remember { mutableStateOf("") }
    var protein by remember { mutableStateOf("") }
    var carbs by remember { mutableStateOf("") }
    var fat by remember { mutableStateOf("") }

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
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Log Custom Meal", style = FPTypography.headlineLarge)
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Default.Close, contentDescription = "Close", tint = PrimaryOrange)
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            Column(modifier = Modifier.weight(1f).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                InputField("Meal Name", name, false) { name = it }
                InputField("Calories (kcal)", calories, true) { calories = it }
                InputField("Protein (g)", protein, true) { protein = it }
                InputField("Carbs (g)", carbs, true) { carbs = it }
                InputField("Fat (g)", fat, true) { fat = it }
            }

            FPPrimaryButton(
                title = "Save Meal",
                enabled = name.isNotBlank() && calories.isNotBlank() && protein.isNotBlank() && carbs.isNotBlank() && fat.isNotBlank()
            ) {
                val c = calories.toIntOrNull() ?: 0
                val p = protein.toIntOrNull() ?: 0
                val cb = carbs.toIntOrNull() ?: 0
                val f = fat.toIntOrNull() ?: 0
                onSave(name, c, p, cb, f)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SetGoalsDialog(viewModel: NutritionViewModel, onDismiss: () -> Unit, onSave: (Int, Int, Int, Int) -> Unit) {
    var calories by remember { mutableStateOf(viewModel.targetCalories.toString()) }
    var protein by remember { mutableStateOf(viewModel.targetProtein.toString()) }
    var carbs by remember { mutableStateOf(viewModel.targetCarbs.toString()) }
    var fat by remember { mutableStateOf(viewModel.targetFat.toString()) }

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
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Set Daily Goals", style = FPTypography.headlineLarge)
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Default.Close, contentDescription = "Close", tint = PrimaryOrange)
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            Column(modifier = Modifier.weight(1f).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                InputField("Target Calories (kcal)", calories, true) { calories = it }
                InputField("Target Protein (g)", protein, true) { protein = it }
                InputField("Target Carbs (g)", carbs, true) { carbs = it }
                InputField("Target Fat (g)", fat, true) { fat = it }
            }

            FPPrimaryButton(
                title = "Save Goals",
                enabled = calories.isNotBlank() && protein.isNotBlank() && carbs.isNotBlank() && fat.isNotBlank()
            ) {
                val c = calories.toIntOrNull() ?: 0
                val p = protein.toIntOrNull() ?: 0
                val cb = carbs.toIntOrNull() ?: 0
                val f = fat.toIntOrNull() ?: 0
                onSave(c, p, cb, f)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun InputField(title: String, value: String, isNumber: Boolean, onValueChange: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(title, style = FPTypography.labelLarge)
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            keyboardOptions = KeyboardOptions(keyboardType = if (isNumber) KeyboardType.Number else KeyboardType.Text),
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
