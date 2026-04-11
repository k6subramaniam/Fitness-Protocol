import SwiftUI

struct CustomMeal: Identifiable {
    let id = UUID()
    let name: String
    let calories: Int
    let protein: Int
    let carbs: Int
    let fat: Int
}

struct DailyMacroSummary: Identifiable {
    let id = UUID()
    let dayName: String
    let calories: Int
    let protein: Int
    let carbs: Int
    let fat: Int
}

class NutritionViewModel: ObservableObject {
    @Published var meals: [CustomMeal] = [
        CustomMeal(name: "Breakfast: Oatmeal & Eggs", calories: 450, protein: 30, carbs: 45, fat: 15),
        CustomMeal(name: "Lunch: Chicken Salad", calories: 600, protein: 50, carbs: 20, fat: 25)
    ]
    
    @Published var targetCalories = 2400
    @Published var targetProtein = 180
    @Published var targetCarbs = 250
    @Published var targetFat = 70
    
    var totalCalories: Int { meals.map { $0.calories }.reduce(0, +) }
    var totalProtein: Int { meals.map { $0.protein }.reduce(0, +) }
    var totalCarbs: Int { meals.map { $0.carbs }.reduce(0, +) }
    var totalFat: Int { meals.map { $0.fat }.reduce(0, +) }
    
    @Published var weeklyHistory: [DailyMacroSummary] = [
        DailyMacroSummary(dayName: "Mon", calories: 2300, protein: 170, carbs: 240, fat: 65),
        DailyMacroSummary(dayName: "Tue", calories: 2450, protein: 185, carbs: 260, fat: 75),
        DailyMacroSummary(dayName: "Wed", calories: 2100, protein: 160, carbs: 220, fat: 60),
        DailyMacroSummary(dayName: "Thu", calories: 2500, protein: 190, carbs: 270, fat: 80),
        DailyMacroSummary(dayName: "Fri", calories: 2400, protein: 180, carbs: 250, fat: 70),
        DailyMacroSummary(dayName: "Sat", calories: 2800, protein: 160, carbs: 320, fat: 90),
        DailyMacroSummary(dayName: "Sun", calories: 2200, protein: 175, carbs: 230, fat: 65)
    ]
    
    var avgCalories: Int { weeklyHistory.map { $0.calories }.reduce(0, +) / 7 }
    var avgProtein: Int { weeklyHistory.map { $0.protein }.reduce(0, +) / 7 }
    var avgCarbs: Int { weeklyHistory.map { $0.carbs }.reduce(0, +) / 7 }
    var avgFat: Int { weeklyHistory.map { $0.fat }.reduce(0, +) / 7 }
    
    func addMeal(name: String, cals: Int, p: Int, c: Int, f: Int) {
        meals.append(CustomMeal(name: name, calories: cals, protein: p, carbs: c, fat: f))
    }
    
    func updateGoals(cals: Int, p: Int, c: Int, f: Int) {
        targetCalories = cals
        targetProtein = p
        targetCarbs = c
        targetFat = f
    }
}

struct NutritionScreen: View {
    @StateObject private var viewModel = NutritionViewModel()
    @State private var isDaily = true
    @State private var showCustomMealModal = false
    @State private var showSetGoalsModal = false
    
    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // Header
                HStack {
                    Text("Nutrition")
                        .font(.system(size: 28, weight: .bold))
                        .foregroundColor(.white)
                    Spacer()
                    
                    // Segmented Control
                    HStack(spacing: 0) {
                        Text("Daily")
                            .font(.system(size: 12))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(isDaily ? Color(hex: "#111111") : Color.clear)
                            .cornerRadius(4)
                            .foregroundColor(isDaily ? .white : Color(hex: "#888888"))
                            .onTapGesture { isDaily = true }
                        
                        Text("Weekly")
                            .font(.system(size: 12))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(!isDaily ? Color(hex: "#111111") : Color.clear)
                            .cornerRadius(4)
                            .foregroundColor(!isDaily ? .white : Color(hex: "#888888"))
                            .onTapGesture { isDaily = false }
                    }
                    .padding(4)
                    .background(Color(hex: "#0A0A0A"))
                    .cornerRadius(8)
                }
                
                if isDaily {
                    // Daily Targets Card
                    VStack(alignment: .leading, spacing: 24) {
                        HStack {
                            Text("Today's Targets")
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundColor(.white)
                            Spacer()
                            Button(action: { showSetGoalsModal = true }) {
                                Text("Set Daily Goals")
                                    .font(.system(size: 12, weight: .bold))
                                    .foregroundColor(.white)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 6)
                                    .background(Color(hex: "#FF6B35"))
                                    .cornerRadius(12)
                            }
                        }
                        
                        HStack {
                            MacroRing(title: "Calories", current: Double(viewModel.totalCalories), target: Double(viewModel.targetCalories), color: Color(hex: "#FF6B35"), suffix: "kcal")
                            Spacer()
                            MacroRing(title: "Protein", current: Double(viewModel.totalProtein), target: Double(viewModel.targetProtein), color: Color(hex: "#2196F3"), suffix: "g")
                            Spacer()
                            MacroRing(title: "Carbs", current: Double(viewModel.totalCarbs), target: Double(viewModel.targetCarbs), color: Color(hex: "#4CAF50"), suffix: "g")
                            Spacer()
                            MacroRing(title: "Fat", current: Double(viewModel.totalFat), target: Double(viewModel.targetFat), color: Color(hex: "#FFC107"), suffix: "g")
                        }
                    }
                    .padding()
                    .background(Color(hex: "#111111"))
                    .cornerRadius(12)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
                    
                    // Quick Add
                    HStack(spacing: 12) {
                        QuickAddButton(icon: "cup.and.saucer.fill", title: "Coffee")
                        QuickAddButton(icon: "drop.fill", title: "Water")
                        QuickAddButton(icon: "leaf.fill", title: "Salad")
                        QuickAddButton(icon: "bolt.fill", title: "Shake")
                    }
                    
                    // Meal Log
                    VStack(spacing: 16) {
                        HStack {
                            Text("Meal Log")
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundColor(.white)
                            Spacer()
                            Button(action: { showCustomMealModal = true }) {
                                Image(systemName: "plus.circle.fill")
                                    .foregroundColor(Color(hex: "#FF6B35"))
                                    .font(.system(size: 24))
                            }
                        }
                        
                        ForEach(viewModel.meals) { meal in
                            MealRow(name: meal.name, cals: meal.calories, p: meal.protein, c: meal.carbs, f: meal.fat)
                            Divider().background(Color(hex: "#1A1A1A"))
                        }
                    }
                    .padding()
                    .background(Color(hex: "#111111"))
                    .cornerRadius(12)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
                } else {
                    WeeklySummaryView(viewModel: viewModel)
                }
                
                Spacer().frame(height: 80)
            }
            .padding(16)
        }
        .background(Color(hex: "#000000").edgesIgnoringSafeArea(.all))
        .sheet(isPresented: $showCustomMealModal) {
            CustomMealModal(viewModel: viewModel, isPresented: $showCustomMealModal)
        }
        .sheet(isPresented: $showSetGoalsModal) {
            SetGoalsModal(viewModel: viewModel, isPresented: $showSetGoalsModal)
        }
    }
}

struct WeeklySummaryView: View {
    @ObservedObject var viewModel: NutritionViewModel
    
    var body: some View {
        VStack(spacing: 24) {
            // Averages
            VStack(alignment: .leading, spacing: 16) {
                Text("7-Day Averages")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.white)
                
                HStack {
                    MacroRing(title: "Calories", current: Double(viewModel.avgCalories), target: Double(viewModel.targetCalories), color: Color(hex: "#FF6B35"), suffix: "kcal")
                    Spacer()
                    MacroRing(title: "Protein", current: Double(viewModel.avgProtein), target: Double(viewModel.targetProtein), color: Color(hex: "#2196F3"), suffix: "g")
                    Spacer()
                    MacroRing(title: "Carbs", current: Double(viewModel.avgCarbs), target: Double(viewModel.targetCarbs), color: Color(hex: "#4CAF50"), suffix: "g")
                    Spacer()
                    MacroRing(title: "Fat", current: Double(viewModel.avgFat), target: Double(viewModel.targetFat), color: Color(hex: "#FFC107"), suffix: "g")
                }
            }
            .padding()
            .background(Color(hex: "#111111"))
            .cornerRadius(12)
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
            
            // Trend Chart
            VStack(alignment: .leading, spacing: 16) {
                Text("Caloric Trend")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.white)
                
                HStack(alignment: .bottom, spacing: 12) {
                    let maxCals = max(viewModel.weeklyHistory.map { $0.calories }.max() ?? 3000, viewModel.targetCalories)
                    ForEach(viewModel.weeklyHistory) { day in
                        VStack(spacing: 8) {
                            GeometryReader { geo in
                                VStack {
                                    Spacer()
                                    Rectangle()
                                        .fill(day.calories > viewModel.targetCalories ? Color(hex: "#FF6B35") : Color(hex: "#4CAF50"))
                                        .frame(height: max(0, CGFloat(day.calories) / CGFloat(maxCals) * geo.size.height))
                                        .cornerRadius(4)
                                }
                            }
                            .frame(height: 150)
                            
                            Text(day.dayName)
                                .font(.system(size: 10))
                                .foregroundColor(Color(hex: "#888888"))
                        }
                    }
                }
            }
            .padding()
            .background(Color(hex: "#111111"))
            .cornerRadius(12)
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
        }
    }
}

struct MacroRing: View {
    let title: String
    let current: Double
    let target: Double
    let color: Color
    let suffix: String
    
    var progress: Double { target > 0 ? min(current / target, 1.0) : 0.0 }
    
    var body: some View {
        VStack(spacing: 8) {
            ZStack {
                Circle()
                    .stroke(Color(hex: "#1A1A1A"), lineWidth: 6)
                Circle()
                    .trim(from: 0, to: progress)
                    .stroke(color, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(Int(current))")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundColor(.white)
            }
            .frame(width: 60, height: 60)
            
            Text(title)
                .font(.system(size: 10))
                .foregroundColor(Color(hex: "#888888"))
        }
    }
}

struct QuickAddButton: View {
    let icon: String
    let title: String
    
    var body: some View {
        VStack(spacing: 8) {
            Image(systemName: icon)
                .foregroundColor(Color(hex: "#FF6B35"))
                .font(.system(size: 20))
            Text(title)
                .font(.system(size: 10))
                .foregroundColor(.white)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 12)
        .background(Color(hex: "#111111"))
        .cornerRadius(12)
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
    }
}

struct MealRow: View {
    let name: String
    let cals: Int
    let p: Int
    let c: Int
    let f: Int
    
    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Text(name)
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(.white)
                Spacer()
                Text("\(cals) kcal")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(Color(hex: "#FF6B35"))
            }
            HStack {
                Text("P: \(p)g")
                    .font(.system(size: 12))
                    .foregroundColor(Color(hex: "#2196F3"))
                Spacer()
                Text("C: \(c)g")
                    .font(.system(size: 12))
                    .foregroundColor(Color(hex: "#4CAF50"))
                Spacer()
                Text("F: \(f)g")
                    .font(.system(size: 12))
                    .foregroundColor(Color(hex: "#FFC107"))
            }
        }
    }
}

struct CustomMealModal: View {
    @ObservedObject var viewModel: NutritionViewModel
    @Binding var isPresented: Bool
    
    @State private var name = ""
    @State private var calories = ""
    @State private var protein = ""
    @State private var carbs = ""
    @State private var fat = ""
    
    var body: some View {
        NavigationView {
            ZStack {
                Color(hex: "#000000").edgesIgnoringSafeArea(.all)
                
                VStack(spacing: 20) {
                    inputField(title: "Meal Name", text: $name, isNumber: false)
                    inputField(title: "Calories (kcal)", text: $calories, isNumber: true)
                    inputField(title: "Protein (g)", text: $protein, isNumber: true)
                    inputField(title: "Carbs (g)", text: $carbs, isNumber: true)
                    inputField(title: "Fat (g)", text: $fat, isNumber: true)
                    
                    Spacer()
                    
                    Button(action: {
                        if let c = Int(calories), let p = Int(protein), let cb = Int(carbs), let f = Int(fat), !name.isEmpty {
                            viewModel.addMeal(name: name, cals: c, p: p, c: cb, f: f)
                            isPresented = false
                        }
                    }) {
                        Text("Save Meal")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundColor(.white)
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(
                                LinearGradient(colors: [Color(hex: "#FF6B35"), Color(hex: "#FF8C5A")], startPoint: .leading, endPoint: .trailing)
                            )
                            .cornerRadius(12)
                    }
                }
                .padding(24)
            }
            .navigationTitle("Log Custom Meal")
            .navigationBarTitleDisplayMode(.inline)
            .navigationBarItems(trailing: Button("Cancel") { isPresented = false }.foregroundColor(Color(hex: "#FF6B35")))
        }
    }
    
    private func inputField(title: String, text: Binding<String>, isNumber: Bool) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(.system(size: 14, weight: .medium))
                .foregroundColor(Color(hex: "#888888"))
            
            TextField("", text: text)
                .keyboardType(isNumber ? .numberPad : .default)
                .padding()
                .background(Color(hex: "#111111"))
                .cornerRadius(12)
                .foregroundColor(.white)
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
        }
    }
}

struct SetGoalsModal: View {
    @ObservedObject var viewModel: NutritionViewModel
    @Binding var isPresented: Bool
    
    @State private var calories: String
    @State private var protein: String
    @State private var carbs: String
    @State private var fat: String
    
    init(viewModel: NutritionViewModel, isPresented: Binding<Bool>) {
        self.viewModel = viewModel
        self._isPresented = isPresented
        self._calories = State(initialValue: String(viewModel.targetCalories))
        self._protein = State(initialValue: String(viewModel.targetProtein))
        self._carbs = State(initialValue: String(viewModel.targetCarbs))
        self._fat = State(initialValue: String(viewModel.targetFat))
    }
    
    var body: some View {
        NavigationView {
            ZStack {
                Color(hex: "#000000").edgesIgnoringSafeArea(.all)
                
                VStack(spacing: 20) {
                    inputField(title: "Target Calories (kcal)", text: $calories)
                    inputField(title: "Target Protein (g)", text: $protein)
                    inputField(title: "Target Carbs (g)", text: $carbs)
                    inputField(title: "Target Fat (g)", text: $fat)
                    
                    Spacer()
                    
                    Button(action: {
                        if let c = Int(calories), let p = Int(protein), let cb = Int(carbs), let f = Int(fat) {
                            viewModel.updateGoals(cals: c, p: p, c: cb, f: f)
                            isPresented = false
                        }
                    }) {
                        Text("Save Goals")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundColor(.white)
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(
                                LinearGradient(colors: [Color(hex: "#FF6B35"), Color(hex: "#FF8C5A")], startPoint: .leading, endPoint: .trailing)
                            )
                            .cornerRadius(12)
                    }
                }
                .padding(24)
            }
            .navigationTitle("Set Daily Goals")
            .navigationBarTitleDisplayMode(.inline)
            .navigationBarItems(trailing: Button("Cancel") { isPresented = false }.foregroundColor(Color(hex: "#FF6B35")))
        }
    }
    
    private func inputField(title: String, text: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(.system(size: 14, weight: .medium))
                .foregroundColor(Color(hex: "#888888"))
            
            TextField("", text: text)
                .keyboardType(.numberPad)
                .padding()
                .background(Color(hex: "#111111"))
                .cornerRadius(12)
                .foregroundColor(.white)
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: "#1A1A1A"), lineWidth: 1))
        }
    }
}
