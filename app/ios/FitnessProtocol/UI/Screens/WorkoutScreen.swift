import SwiftUI
import AudioToolbox

public struct WorkoutSet: Identifiable {
    public let id = UUID()
    public var weight: Double
    public var reps: Int
    public var rpe: Double
    public var isCompleted: Bool = false
}

public struct ExerciseVariation: Identifiable {
    public let id = UUID()
    public var name: String
    public var formDetails: String
}

public struct ExerciseHistoryEntry: Identifiable {
    public let id = UUID()
    public let date: Date
    public let sets: [WorkoutSet]
}

public enum Difficulty: String, CaseIterable {
    case beginner = "Beginner"
    case intermediate = "Intermediate"
    case advanced = "Advanced"
}

public struct Exercise: Identifiable {
    public let id = UUID()
    public let name: String
    public var sets: [WorkoutSet]
    public let restSeconds: Int
    public var variations: [ExerciseVariation] = []
    public var history: [ExerciseHistoryEntry] = []
    public var difficulty: Difficulty = .beginner
    public var instructions: String = ""
}

public struct Routine: Identifiable {
    public let id = UUID()
    public let name: String
    public let exercises: [Exercise]
}

public class WorkoutViewModel: ObservableObject {
    @Published public var activeDay: Int = 3
    @Published public var selectedExercise: Exercise? = nil
    @Published public var showRoutineLibrary: Bool = false
    @Published public var savedRoutines: [Routine] = [
        Routine(name: "Powerlifting A", exercises: [
            Exercise(name: "Squat", sets: [WorkoutSet(weight: 140, reps: 5, rpe: 8)], restSeconds: 180),
            Exercise(name: "Bench Press", sets: [WorkoutSet(weight: 100, reps: 5, rpe: 8)], restSeconds: 120)
        ]),
        Routine(name: "Bodybuilding: Pull", exercises: [
            Exercise(name: "Lat Pulldown", sets: [WorkoutSet(weight: 70, reps: 12, rpe: 8)], restSeconds: 90),
            Exercise(name: "Bicep Curls", sets: [WorkoutSet(weight: 15, reps: 15, rpe: 9)], restSeconds: 60)
        ])
    ]
    @Published public var exercises: [Exercise] = [
        Exercise(name: "Barbell Deadlift", sets: [
            WorkoutSet(weight: 100, reps: 5, rpe: 7),
            WorkoutSet(weight: 100, reps: 5, rpe: 8),
            WorkoutSet(weight: 100, reps: 5, rpe: 8.5)
        ], restSeconds: 180, variations: [
            ExerciseVariation(name: "Sumo Deadlift", formDetails: "Wide stance, toes pointed out, vertical torso."),
            ExerciseVariation(name: "Romanian Deadlift", formDetails: "Hinge at hips, slight knee bend, feel the stretch in hamstrings.")
        ], history: [
            ExerciseHistoryEntry(date: Date().addingTimeInterval(-86400 * 7), sets: [
                WorkoutSet(weight: 95, reps: 5, rpe: 7, isCompleted: true),
                WorkoutSet(weight: 95, reps: 5, rpe: 7.5, isCompleted: true)
            ]),
            ExerciseHistoryEntry(date: Date().addingTimeInterval(-86400 * 14), sets: [
                WorkoutSet(weight: 90, reps: 5, rpe: 7, isCompleted: true),
                WorkoutSet(weight: 90, reps: 5, rpe: 8, isCompleted: true)
            ])
        ], difficulty: .intermediate, instructions: "Keep your back straight, pull the bar close to your shins, and drive through your heels."),
        Exercise(name: "Pull-ups", sets: [
            WorkoutSet(weight: 70, reps: 8, rpe: 8),
            WorkoutSet(weight: 70, reps: 8, rpe: 8.5),
            WorkoutSet(weight: 70, reps: 8, rpe: 9)
        ], restSeconds: 120, history: [
            ExerciseHistoryEntry(date: Date().addingTimeInterval(-86400 * 5), sets: [
                WorkoutSet(weight: 0, reps: 6, rpe: 8, isCompleted: true),
                WorkoutSet(weight: 0, reps: 6, rpe: 8, isCompleted: true)
            ])
        ], difficulty: .intermediate, instructions: "Pull your chest to the bar, focusing on engaging your lats and keeping your core tight.")
    ]
    @Published public var allLibraryExercises: [Exercise] = ExerciseLibrary.intermediateExercises + ExerciseLibrary.advancedExercises
    @Published public var showExerciseLibrary: Bool = false
    @Published public var isCompleted: Bool = false
    @Published public var coachingTips: [String] = []
    
    @Published public var isResting: Bool = false
    @Published public var restTimeRemaining: Int = 0
    private var timer: Timer?
    
    public var totalVolume: Double {
        exercises.flatMap { $0.sets }.filter { $0.isCompleted }.reduce(0) { $0 + ($1.weight * Double($1.reps)) }
    }
    
    public func completeSet(exerciseIndex: Int, setIndex: Int) {
        let set = exercises[exerciseIndex].sets[setIndex]
        
        // Validation: weight and reps must be positive
        if !set.isCompleted {
            guard set.weight > 0, set.reps > 0 else {
                let generator = UINotificationFeedbackGenerator()
                generator.notificationOccurred(.error)
                return
            }
        }
        
        let wasCompleted = exercises[exerciseIndex].sets[setIndex].isCompleted
        exercises[exerciseIndex].sets[setIndex].isCompleted.toggle()
        
        if !wasCompleted {
            startRestTimer(seconds: exercises[exerciseIndex].restSeconds)
        }
        objectWillChange.send()
    }
    
    public func addVariation(exerciseIndex: Int) {
        exercises[exerciseIndex].variations.append(ExerciseVariation(name: "New Variation", formDetails: ""))
        objectWillChange.send()
    }
    
    public func removeVariation(exerciseIndex: Int, variationIndex: Int) {
        exercises[exerciseIndex].variations.remove(at: variationIndex)
        objectWillChange.send()
    }
    
    public func addSet(exerciseIndex: Int) {
        guard exercises[exerciseIndex].sets.count < 5 else { return }
        let lastSet = exercises[exerciseIndex].sets.last ?? WorkoutSet(weight: 0, reps: 0, rpe: 0)
        exercises[exerciseIndex].sets.append(WorkoutSet(weight: lastSet.weight, reps: lastSet.reps, rpe: lastSet.rpe))
        objectWillChange.send()
    }
    
    public func removeSet(exerciseIndex: Int, setIndex: Int) {
        guard exercises[exerciseIndex].sets.count > 3 else { return }
        exercises[exerciseIndex].sets.remove(at: setIndex)
        objectWillChange.send()
    }
    
    private func startRestTimer(seconds: Int) {
        timer?.invalidate()
        restTimeRemaining = seconds
        isResting = true
        
        timer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] _ in
            guard let self = self else { return }
            if self.restTimeRemaining > 0 {
                self.restTimeRemaining -= 1
            } else {
                self.timer?.invalidate()
                self.isResting = false
                self.playTimerCompleteSound()
            }
        }
    }
    
    public func skipRest() {
        timer?.invalidate()
        isResting = false
        restTimeRemaining = 0
    }
    
    private func playTimerCompleteSound() {
        AudioServicesPlaySystemSound(1005) // Standard alert sound
        let generator = UINotificationFeedbackGenerator()
        generator.notificationOccurred(.success)
    }
    
    public func finishWorkout() {
        generateCoachingTips()
        withAnimation {
            isCompleted = true
        }
    }
    
    private func generateCoachingTips() {
        var tips: [String] = []
        
        // Analyze volume
        let volume = totalVolume
        if volume > 500 {
            tips.append("Great intensity! Your total volume exceeded 500kg. Consider increasing your rest periods slightly to maintain power output in future sessions.")
        }
        
        // Analyze RPE
        let highRPECount = exercises.flatMap { $0.sets }.filter { $0.isCompleted && $0.rpe >= 9 }.count
        if highRPECount > 3 {
            tips.append("You pushed hard today with \(highRPECount) sets at RPE 9+. Ensure you prioritize recovery and sleep tonight to avoid CNS fatigue.")
        }
        
        // Analyze specific exercises
        if let deadlift = exercises.first(where: { $0.name.contains("Deadlift") }) {
            let completedSets = deadlift.sets.filter { $0.isCompleted }
            if !completedSets.isEmpty {
                tips.append("On Deadlifts, focus on 'pulling the slack' out of the bar before the lift to improve spinal stability.")
            }
        }
        
        // General progress tip
        tips.append("Your consistency is improving. You've completed 85% of your planned sessions this month. Keep it up!")
        
        self.coachingTips = tips
    }
    
    public func saveCurrentAsRoutine(name: String) {
        let routineExercises = exercises.map { ex in
            var newEx = ex
            newEx.sets = ex.sets.map { set in
                var newSet = set
                newSet.isCompleted = false
                return newSet
            }
            return newEx
        }
        savedRoutines.append(Routine(name: name, exercises: routineExercises))
        objectWillChange.send()
    }
    
    public func loadRoutine(_ routine: Routine) {
        self.exercises = routine.exercises
        self.showRoutineLibrary = false
        objectWillChange.send()
    }
    
    public func addExerciseToWorkout(_ exercise: Exercise) {
        self.exercises.append(exercise)
        self.showExerciseLibrary = false
        objectWillChange.send()
    }
}

public struct WorkoutScreen: View {
    @StateObject private var viewModel = WorkoutViewModel()
    
    public init() {}
    
    public var body: some View {
        ZStack {
            Color.amoledBlack.ignoresSafeArea()
            
            if viewModel.isCompleted {
                CompletionCelebrationView(viewModel: viewModel)
            } else {
                VStack(spacing: 0) {
                    // Weekly Program View
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 12) {
                            ForEach(1...5, id: \.self) { day in
                                DayCard(day: day, isActive: day == viewModel.activeDay)
                                    .onTapGesture { viewModel.activeDay = day }
                            }
                        }
                        .padding(16)
                    }
                    
                    // Session Logger
                    ScrollView {
                        VStack(spacing: 16) {
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text("Session Logger")
                                        .font(FPTypography.h2)
                                        .foregroundColor(Color.textPrimary)
                                    Button(action: { viewModel.showRoutineLibrary = true }) {
                                        HStack(spacing: 4) {
                                            Image(systemName: "folder.fill")
                                            Text("Routine Library")
                                        }
                                        .font(FPTypography.caption)
                                        .foregroundColor(Color.primaryOrange)
                                    }
                                    
                                    Button(action: { viewModel.showExerciseLibrary = true }) {
                                        HStack(spacing: 4) {
                                            Image(systemName: "plus.square.fill")
                                            Text("Add Exercise")
                                        }
                                        .font(FPTypography.caption)
                                        .foregroundColor(Color.primaryOrange)
                                        .padding(.leading, 12)
                                    }
                                }
                                Spacer()
                                Text("Volume: \(viewModel.totalVolume, specifier: "%.0f") kg")
                                    .font(FPTypography.h3)
                                    .foregroundColor(Color.primaryOrange)
                            }
                            .padding(.horizontal, 16)
                            
                            ForEach(viewModel.exercises.indices, id: \.self) { exIndex in
                                ExerciseCard(viewModel: viewModel, exerciseIndex: exIndex)
                            }
                            
                            VStack(spacing: 12) {
                                FPPrimaryButton(title: "Finish Workout") {
                                    viewModel.finishWorkout()
                                }
                                
                                Button(action: {
                                    // In a real app, we'd show a text input alert here
                                    viewModel.saveCurrentAsRoutine(name: "Custom Routine \(viewModel.savedRoutines.count + 1)")
                                }) {
                                    Text("Save as Routine")
                                        .font(FPTypography.body)
                                        .foregroundColor(Color.textSecondary)
                                        .padding(.vertical, 8)
                                }
                            }
                            .padding(16)
                            
                            // Adherence Calendar
                            VStack(alignment: .leading, spacing: 12) {
                                Text("28-Day Adherence")
                                    .font(FPTypography.h2)
                                    .foregroundColor(Color.textPrimary)
                                AdherenceCalendar(days: mockAdherenceDays())
                            }
                            .fpCardStyle()
                            .padding(.horizontal, 16)
                            .padding(.bottom, viewModel.isResting ? 120 : 32)
                        }
                    }
                }
                
                if viewModel.isResting {
                    RestTimerBanner(viewModel: viewModel)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                        .zIndex(1)
                }
            }
        }
        .animation(.easeInOut, value: viewModel.isResting)
        .sheet(item: $viewModel.selectedExercise) { exercise in
            ExerciseDetailScreen(exercise: exercise)
        }
        .sheet(isPresented: $viewModel.showRoutineLibrary) {
            RoutineLibraryScreen(viewModel: viewModel)
        }
        .sheet(isPresented: $viewModel.showExerciseLibrary) {
            ExerciseLibraryScreen(viewModel: viewModel)
        }
    }
    
    private func mockAdherenceDays() -> [AdherenceDay] {
        return (0..<28).map { i in
            let status: AdherenceStatus = (i % 7 == 0) ? .rest : (i < 20 ? .completed : .planned)
            return AdherenceDay(date: Date().addingTimeInterval(TimeInterval(i * 86400)), status: status)
        }
    }
}

private struct RestTimerBanner: View {
    @ObservedObject var viewModel: WorkoutViewModel
    
    var body: some View {
        VStack {
            Spacer()
            HStack {
                Image(systemName: "timer")
                    .foregroundColor(Color.primaryOrange)
                    .font(.system(size: 24))
                
                VStack(alignment: .leading) {
                    Text("Resting")
                        .font(FPTypography.caption)
                        .foregroundColor(Color.textSecondary)
                    Text(timeString(from: viewModel.restTimeRemaining))
                        .font(FPTypography.h2)
                        .foregroundColor(Color.textPrimary)
                }
                
                Spacer()
                
                Button(action: {
                    viewModel.skipRest()
                }) {
                    Text("Skip")
                        .font(FPTypography.body)
                        .foregroundColor(Color.primaryOrange)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 8)
                        .background(Color.surfaceDark)
                        .cornerRadius(8)
                }
            }
            .padding(16)
            .background(Color.cardBackground)
            .cornerRadius(16)
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(Color.border, lineWidth: 1)
            )
            .padding(16)
        }
    }
    
    private func timeString(from seconds: Int) -> String {
        let m = seconds / 60
        let s = seconds % 60
        return String(format: "%02d:%02d", m, s)
    }
}

private struct DayCard: View {
    let day: Int
    let isActive: Bool
    
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Day \(day)")
                    .font(FPTypography.h3)
                    .foregroundColor(isActive ? Color.primaryOrange : Color.textPrimary)
                Spacer()
                Image(systemName: day % 2 == 0 ? "figure.strengthtraining.traditional" : "figure.core.training")
                    .foregroundColor(isActive ? Color.primaryOrange : Color.textMuted)
            }
            
            VStack(alignment: .leading, spacing: 2) {
                Text(day % 2 == 0 ? "Push" : "Pull")
                    .font(FPTypography.body)
                    .foregroundColor(Color.textPrimary)
                    .fontWeight(.semibold)
                Text(day % 2 == 0 ? "Chest, Shoulders" : "Back, Biceps")
                    .font(.system(size: 10))
                    .foregroundColor(Color.textMuted)
            }
            
            HStack {
                Image(systemName: "clock")
                    .font(.system(size: 10))
                Text("45 min")
                    .font(FPTypography.caption)
            }
            .foregroundColor(Color.textSecondary)
        }
        .padding(14)
        .frame(width: 140)
        .background(isActive ? Color.primaryOrange.opacity(0.1) : Color.cardBackground)
        .cornerRadius(16)
        .overlay(
            RoundedRectangle(cornerRadius: 16)
                .stroke(isActive ? Color.primaryOrange : Color.border, lineWidth: isActive ? 2 : 1)
        )
    }
}

private struct ExerciseCard: View {
    @ObservedObject var viewModel: WorkoutViewModel
    let exerciseIndex: Int
    
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text(viewModel.exercises[exerciseIndex].name)
                            .font(FPTypography.h3)
                            .foregroundColor(Color.textPrimary)
                        
                        Button(action: {
                            viewModel.selectedExercise = viewModel.exercises[exerciseIndex]
                        }) {
                            Image(systemName: "info.circle")
                                .foregroundColor(Color.primaryOrange)
                                .font(.system(size: 16))
                        }
                    }
                    Text("Last session: 100kg x 5")
                        .font(FPTypography.caption)
                        .foregroundColor(Color.textSecondary)
                }
                Spacer()
                HStack(spacing: 4) {
                    Image(systemName: "timer")
                        .font(.system(size: 12))
                    Text("\(viewModel.exercises[exerciseIndex].restSeconds)s")
                        .font(FPTypography.caption)
                }
                .foregroundColor(Color.primaryOrange)
                .padding(.horizontal, 8)
                .padding(.vertical, 4)
                .background(Color.primaryOrange.opacity(0.1))
                .cornerRadius(8)
            }
            
            // Header
            HStack {
                Text("Set").frame(width: 40, alignment: .leading)
                Text("kg").frame(width: 60, alignment: .center)
                Text("Reps").frame(width: 60, alignment: .center)
                Text("RPE").frame(width: 60, alignment: .center)
                Spacer()
            }
            .font(FPTypography.caption)
            .foregroundColor(Color.textSecondary)
            .padding(.horizontal, 12)
            
            // Sets
            VStack(spacing: 8) {
                ForEach(viewModel.exercises[exerciseIndex].sets.indices, id: \.self) { setIndex in
                    let set = viewModel.exercises[exerciseIndex].sets[setIndex]
                    HStack {
                        Text("\(setIndex + 1)")
                            .font(FPTypography.body)
                            .foregroundColor(Color.textPrimary)
                            .frame(width: 40, alignment: .leading)
                        
                        TextField("kg", value: $viewModel.exercises[exerciseIndex].sets[setIndex].weight, format: .number)
                            .keyboardType(.decimalPad)
                            .textFieldStyle(RoundedBorderTextFieldStyle())
                            .frame(width: 60)
                            .colorScheme(.dark)
                            .overlay(
                                RoundedRectangle(cornerRadius: 4)
                                    .stroke(set.weight <= 0 ? Color.errorRed.opacity(0.5) : Color.clear, lineWidth: 1)
                            )
                        
                        TextField("reps", value: $viewModel.exercises[exerciseIndex].sets[setIndex].reps, format: .number)
                            .keyboardType(.numberPad)
                            .textFieldStyle(RoundedBorderTextFieldStyle())
                            .frame(width: 60)
                            .colorScheme(.dark)
                            .overlay(
                                RoundedRectangle(cornerRadius: 4)
                                    .stroke(set.reps <= 0 ? Color.errorRed.opacity(0.5) : Color.clear, lineWidth: 1)
                            )
                        
                        Text(String(format: "%.1f", set.rpe))
                            .font(FPTypography.body)
                            .foregroundColor(Color.textPrimary)
                            .frame(width: 60, alignment: .center)
                        
                        Spacer()
                        
                        Button(action: {
                            viewModel.completeSet(exerciseIndex: exerciseIndex, setIndex: setIndex)
                        }) {
                            Image(systemName: set.isCompleted ? "checkmark.circle.fill" : "circle")
                                .font(.system(size: 24))
                                .foregroundColor(set.isCompleted ? Color.successGreen : Color.textMuted)
                        }
                        
                        if viewModel.exercises[exerciseIndex].sets.count > 3 {
                            Button(action: {
                                viewModel.removeSet(exerciseIndex: exerciseIndex, setIndex: setIndex)
                            }) {
                                Image(systemName: "minus.circle")
                                    .foregroundColor(Color.errorRed.opacity(0.7))
                                    .font(.system(size: 16))
                            }
                        }
                    }
                    .padding(.vertical, 8)
                    .padding(.horizontal, 12)
                    .background(set.isCompleted ? Color.successGreen.opacity(0.05) : Color.surfaceDark)
                    .cornerRadius(8)
                    .overlay(
                        RoundedRectangle(cornerRadius: 8)
                            .stroke(set.isCompleted ? Color.successGreen.opacity(0.3) : Color.clear, lineWidth: 1)
                    )
                }
            }
            
            if viewModel.exercises[exerciseIndex].sets.count < 5 {
                Button(action: {
                    viewModel.addSet(exerciseIndex: exerciseIndex)
                }) {
                    HStack {
                        Image(systemName: "plus.circle")
                        Text("Add Set")
                    }
                    .font(FPTypography.caption)
                    .foregroundColor(Color.primaryOrange)
                }
                .padding(.horizontal, 12)
            }
            
            // Variations Section
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Text("Exercise Variations")
                        .font(FPTypography.body)
                        .foregroundColor(Color.textPrimary)
                        .fontWeight(.semibold)
                    Spacer()
                    Button(action: {
                        viewModel.addVariation(exerciseIndex: exerciseIndex)
                    }) {
                        Image(systemName: "plus.circle.fill")
                            .foregroundColor(Color.primaryOrange)
                    }
                }
                
                ForEach(viewModel.exercises[exerciseIndex].variations.indices, id: \.self) { vIndex in
                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            TextField("Variation Name", text: $viewModel.exercises[exerciseIndex].variations[vIndex].name)
                                .font(FPTypography.body)
                                .foregroundColor(Color.primaryOrange)
                            
                            Button(action: {
                                viewModel.removeVariation(exerciseIndex: exerciseIndex, variationIndex: vIndex)
                            }) {
                                Image(systemName: "trash")
                                    .font(.system(size: 14))
                                    .foregroundColor(Color.errorRed)
                            }
                        }
                        
                        TextField("Form details (e.g. grip width, tempo)", text: $viewModel.exercises[exerciseIndex].variations[vIndex].formDetails, axis: .vertical)
                            .font(FPTypography.caption)
                            .foregroundColor(Color.textSecondary)
                            .padding(8)
                            .background(Color.surfaceDark)
                            .cornerRadius(8)
                    }
                    .padding(12)
                    .background(Color.cardBackground.opacity(0.5))
                    .cornerRadius(12)
                    .overlay(
                        RoundedRectangle(cornerRadius: 12)
                            .stroke(Color.border.opacity(0.5), lineWidth: 1)
                    )
                }
            }
            .padding(.top, 8)
        }
        .fpCardStyle()
        .padding(.horizontal, 16)
    }
}

private struct CompletionCelebrationView: View {
    @ObservedObject var viewModel: WorkoutViewModel
    @State private var showConfetti = false
    
    var body: some View {
        VStack(spacing: 24) {
            Spacer()
            
            ZStack {
                Image(systemName: "sparkles")
                    .font(.system(size: 80))
                    .foregroundColor(Color.primaryOrange)
                    .scaleEffect(showConfetti ? 1.2 : 0.8)
                    .opacity(showConfetti ? 1 : 0)
                    .animation(.spring(response: 0.5, dampingFraction: 0.5, blendDuration: 0).repeatForever(), value: showConfetti)
            }
            
            Text("Workout Complete!")
                .font(FPTypography.h1)
                .foregroundColor(Color.textPrimary)
            
            VStack(spacing: 12) {
                HStack {
                    Text("Total Volume")
                        .foregroundColor(Color.textSecondary)
                    Spacer()
                    Text("\(viewModel.totalVolume, specifier: "%.0f") kg")
                        .foregroundColor(Color.textPrimary)
                }
                HStack {
                    Text("Exercises")
                        .foregroundColor(Color.textSecondary)
                    Spacer()
                    Text("\(viewModel.exercises.count)")
                        .foregroundColor(Color.textPrimary)
                }
            }
            .fpCardStyle()
            .padding(.horizontal, 32)
            
            if !viewModel.coachingTips.isEmpty {
                VStack(alignment: .leading, spacing: 12) {
                    HStack {
                        Image(systemName: "sparkles")
                            .foregroundColor(Color.primaryOrange)
                        Text("AI Coaching Tips")
                            .font(FPTypography.h3)
                            .foregroundColor(Color.textPrimary)
                    }
                    
                    ForEach(viewModel.coachingTips, id: \.self) { tip in
                        HStack(alignment: .top, spacing: 8) {
                            Text("•")
                                .foregroundColor(Color.primaryOrange)
                            Text(tip)
                                .font(FPTypography.caption)
                                .foregroundColor(Color.textSecondary)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }
                }
                .padding(16)
                .background(Color.surfaceDark)
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(Color.primaryOrange.opacity(0.3), lineWidth: 1)
                )
                .padding(.horizontal, 32)
            }
            
            Spacer()
            
            FPPrimaryButton(title: "Done") {
                viewModel.isCompleted = false
            }
            .padding(32)
        }
        .onAppear {
            showConfetti = true
        }
    }
}

struct RoutineLibraryScreen: View {
    @ObservedObject var viewModel: WorkoutViewModel
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        ZStack {
            Color.amoledBlack.ignoresSafeArea()
            
            VStack(spacing: 0) {
                HStack {
                    Text("Routine Library")
                        .font(FPTypography.h1)
                        .foregroundColor(Color.textPrimary)
                    Spacer()
                    Button(action: { dismiss() }) {
                        Image(systemName: "xmark.circle.fill")
                            .font(.system(size: 24))
                            .foregroundColor(Color.textMuted)
                    }
                }
                .padding(24)
                
                ScrollView {
                    VStack(spacing: 16) {
                        ForEach(viewModel.savedRoutines) { routine in
                            Button(action: {
                                viewModel.loadRoutine(routine)
                            }) {
                                VStack(alignment: .leading, spacing: 12) {
                                    HStack {
                                        Text(routine.name)
                                            .font(FPTypography.h3)
                                            .foregroundColor(Color.textPrimary)
                                        Spacer()
                                        Image(systemName: "chevron.right")
                                            .foregroundColor(Color.textMuted)
                                    }
                                    
                                    Text("\(routine.exercises.count) Exercises")
                                        .font(FPTypography.caption)
                                        .foregroundColor(Color.primaryOrange)
                                    
                                    HStack {
                                        ForEach(routine.exercises.prefix(3)) { ex in
                                            Text(ex.name)
                                                .font(.system(size: 10))
                                                .padding(.horizontal, 8)
                                                .padding(.vertical, 4)
                                                .background(Color.surfaceDark)
                                                .cornerRadius(4)
                                                .foregroundColor(Color.textSecondary)
                                        }
                                        if routine.exercises.count > 3 {
                                            Text("+\(routine.exercises.count - 3)")
                                                .font(.system(size: 10))
                                                .foregroundColor(Color.textMuted)
                                        }
                                    }
                                }
                                .padding(16)
                                .background(Color.cardBackground)
                                .cornerRadius(16)
                                .overlay(
                                    RoundedRectangle(cornerRadius: 16)
                                        .stroke(Color.border, lineWidth: 1)
                                )
                            }
                        }
                    }
                    .padding(24)
                }
            }
        }
    }
}

struct ExerciseDetailScreen: View {
    let exercise: Exercise
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        ZStack {
            Color.amoledBlack.ignoresSafeArea()
            
            VStack(spacing: 0) {
                // Header
                HStack {
                    Text(exercise.name)
                        .font(FPTypography.h1)
                        .foregroundColor(Color.textPrimary)
                    Spacer()
                    Button(action: { dismiss() }) {
                        Image(systemName: "xmark.circle.fill")
                            .font(.system(size: 24))
                            .foregroundColor(Color.textMuted)
                    }
                }
                .padding(24)
                
                ScrollView {
                    VStack(alignment: .leading, spacing: 24) {
                        // Difficulty & Instructions
                        VStack(alignment: .leading, spacing: 12) {
                            HStack {
                                Text(exercise.difficulty.rawValue)
                                    .font(FPTypography.caption)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 4)
                                    .background(difficultyColor(exercise.difficulty).opacity(0.1))
                                    .foregroundColor(difficultyColor(exercise.difficulty))
                                    .cornerRadius(8)
                                Spacer()
                            }
                            
                            Text("Instructions")
                                .font(FPTypography.h3)
                                .foregroundColor(Color.textPrimary)
                            
                            Text(exercise.instructions.isEmpty ? "No instructions provided." : exercise.instructions)
                                .font(FPTypography.body)
                                .foregroundColor(Color.textSecondary)
                                .lineSpacing(4)
                        }
                        .padding(.horizontal, 24)
                        
                        // Stats Overview
                        HStack(spacing: 16) {
                            StatMiniCard(title: "Rest", value: "\(exercise.restSeconds)s", icon: "timer")
                            StatMiniCard(title: "Sets", value: "\(exercise.sets.count)", icon: "list.bullet")
                            StatMiniCard(title: "History", value: "\(exercise.history.count)", icon: "clock.arrow.circlepath")
                        }
                        .padding(.horizontal, 24)
                        
                        // History Section
                        VStack(alignment: .leading, spacing: 16) {
                            Text("History")
                                .font(FPTypography.h2)
                                .foregroundColor(Color.textPrimary)
                                .padding(.horizontal, 24)
                            
                            if exercise.history.isEmpty {
                                Text("No history available yet.")
                                    .font(FPTypography.body)
                                    .foregroundColor(Color.textMuted)
                                    .padding(.horizontal, 24)
                            } else {
                                ForEach(exercise.history) { entry in
                                    VStack(alignment: .leading, spacing: 12) {
                                        HStack {
                                            Text(entry.date.formatted(date: .abbreviated, time: .omitted))
                                                .font(FPTypography.body)
                                                .foregroundColor(Color.primaryOrange)
                                                .fontWeight(.bold)
                                            Spacer()
                                            Text("\(entry.sets.count) Sets")
                                                .font(FPTypography.caption)
                                                .foregroundColor(Color.textMuted)
                                        }
                                        
                                        ForEach(entry.sets.indices, id: \.self) { i in
                                            let set = entry.sets[i]
                                            HStack {
                                                Text("Set \(i + 1)")
                                                    .font(FPTypography.caption)
                                                    .foregroundColor(Color.textSecondary)
                                                Spacer()
                                                Text("\(set.weight, specifier: "%.1f")kg x \(set.reps)")
                                                    .font(FPTypography.body)
                                                    .foregroundColor(Color.textPrimary)
                                                Text("RPE \(set.rpe, specifier: "%.1f")")
                                                    .font(FPTypography.caption)
                                                    .foregroundColor(Color.textMuted)
                                                    .frame(width: 50, alignment: .trailing)
                                            }
                                            .padding(.vertical, 4)
                                        }
                                    }
                                    .padding(16)
                                    .background(Color.cardBackground)
                                    .cornerRadius(16)
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 16)
                                            .stroke(Color.border, lineWidth: 1)
                                    )
                                    .padding(.horizontal, 24)
                                }
                            }
                        }
                    }
                    .padding(.vertical, 16)
                }
            }
        }
    }
}

private struct StatMiniCard: View {
    let title: String
    let value: String
    let icon: String
    
    var body: some View {
        VStack(spacing: 8) {
            Image(systemName: icon)
                .foregroundColor(Color.primaryOrange)
                .font(.system(size: 16))
            Text(value)
                .font(FPTypography.h3)
                .foregroundColor(Color.textPrimary)
            Text(title)
                .font(FPTypography.caption)
                .foregroundColor(Color.textMuted)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 16)
        .background(Color.cardBackground)
        .cornerRadius(16)
        .overlay(
            RoundedRectangle(cornerRadius: 16)
                .stroke(Color.border, lineWidth: 1)
        )
    }
}

    private func difficultyColor(_ difficulty: Difficulty) -> Color {
        switch difficulty {
        case .beginner: return Color.successGreen
        case .intermediate: return Color.warningYellow
        case .advanced: return Color.errorRed
        }
    }
}

struct ExerciseLibraryScreen: View {
    @ObservedObject var viewModel: WorkoutViewModel
    @Environment(\.dismiss) var dismiss
    @State private var searchText = ""
    @State private var selectedDifficulty: Difficulty? = nil
    
    var filteredExercises: [Exercise] {
        viewModel.allLibraryExercises.filter { ex in
            (searchText.isEmpty || ex.name.lowercased().contains(searchText.lowercased())) &&
            (selectedDifficulty == nil || ex.difficulty == selectedDifficulty)
        }
    }
    
    var body: some View {
        ZStack {
            Color.amoledBlack.ignoresSafeArea()
            
            VStack(spacing: 0) {
                HStack {
                    Text("Exercise Library")
                        .font(FPTypography.h1)
                        .foregroundColor(Color.textPrimary)
                    Spacer()
                    Button(action: { dismiss() }) {
                        Image(systemName: "xmark.circle.fill")
                            .font(.system(size: 24))
                            .foregroundColor(Color.textMuted)
                    }
                }
                .padding(24)
                
                // Search & Filter
                VStack(spacing: 16) {
                    HStack {
                        Image(systemName: "magnifyingglass")
                            .foregroundColor(Color.textMuted)
                        TextField("Search exercises...", text: $searchText)
                            .foregroundColor(.white)
                            .colorScheme(.dark)
                    }
                    .padding()
                    .background(Color.surfaceDark)
                    .cornerRadius(12)
                    
                    HStack(spacing: 8) {
                        ForEach(Difficulty.allCases, id: \.self) { diff in
                            Button(action: {
                                if selectedDifficulty == diff {
                                    selectedDifficulty = nil
                                } else {
                                    selectedDifficulty = diff
                                }
                            }) {
                                Text(diff.rawValue)
                                    .font(.system(size: 12, weight: .semibold))
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 6)
                                    .background(selectedDifficulty == diff ? difficultyColor(diff) : Color.surfaceDark)
                                    .foregroundColor(selectedDifficulty == diff ? .white : Color.textSecondary)
                                    .cornerRadius(8)
                            }
                        }
                    }
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 16)
                
                ScrollView {
                    VStack(spacing: 12) {
                        ForEach(filteredExercises) { ex in
                            Button(action: {
                                viewModel.addExerciseToWorkout(ex)
                            }) {
                                HStack {
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(ex.name)
                                            .font(FPTypography.bodyBold)
                                            .foregroundColor(.white)
                                        Text(ex.difficulty.rawValue)
                                            .font(.system(size: 10))
                                            .foregroundColor(difficultyColor(ex.difficulty))
                                    }
                                    Spacer()
                                    Image(systemName: "plus.circle")
                                        .foregroundColor(Color.primaryOrange)
                                }
                                .padding()
                                .background(Color.cardBackground)
                                .cornerRadius(12)
                                .overlay(
                                    RoundedRectangle(cornerRadius: 12)
                                        .stroke(Color.border, lineWidth: 1)
                                )
                            }
                        }
                    }
                    .padding(24)
                }
            }
        }
    }
    
    private func difficultyColor(_ difficulty: Difficulty) -> Color {
        switch difficulty {
        case .beginner: return Color.successGreen
        case .intermediate: return Color.warningYellow
        case .advanced: return Color.errorRed
        }
    }
}
struct WorkoutScreen_Previews: PreviewProvider {
    static var previews: some View {
        WorkoutScreen()
    }
}
