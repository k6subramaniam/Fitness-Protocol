import Foundation

public struct ExerciseLibrary {
    public static let intermediateExercises: [Exercise] = [
        Exercise(name: "Archer Push-ups", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Extend one arm fully to the side while lowering with the other."),
        Exercise(name: "L-Sit", sets: defaultSets(), restSeconds: 60, difficulty: .intermediate, instructions: "Support your body on your hands with legs extended straight in front, parallel to the floor."),
        Exercise(name: "Ring Dips", sets: defaultSets(), restSeconds: 120, difficulty: .intermediate, instructions: "Perform dips on gymnastic rings, focusing on stabilizing the rings."),
        Exercise(name: "Pseudo Planche Push-ups", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Push-ups with hands placed further down towards the hips and leaning forward."),
        Exercise(name: "Skin the Cat", sets: defaultSets(), restSeconds: 120, difficulty: .intermediate, instructions: "Hang from rings, tuck legs, and rotate your body through your arms and back."),
        Exercise(name: "Tuck Front Lever", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Hang from a bar and pull your body horizontal with knees tucked to chest."),
        Exercise(name: "Tuck Back Lever", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Hang from a bar, rotate backwards until horizontal with knees tucked to chest."),
        Exercise(name: "Handstand (Against Wall)", sets: defaultSets(), restSeconds: 60, difficulty: .intermediate, instructions: "Kick up into a handstand against a wall for support and balance."),
        Exercise(name: "Muscle-up (Explosive)", sets: defaultSets(), restSeconds: 180, difficulty: .intermediate, instructions: "Pull up explosively to transition from a pull-up to a dip above the bar."),
        Exercise(name: "Weighted Pull-ups", sets: defaultSets(), restSeconds: 180, difficulty: .intermediate, instructions: "Perform pull-ups with additional weight attached to a dip belt."),
        Exercise(name: "Weighted Dips", sets: defaultSets(), restSeconds: 180, difficulty: .intermediate, instructions: "Perform dips with additional weight attached to a dip belt."),
        Exercise(name: "Bulgarian Split Squat (Weighted)", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "One foot elevated behind you, squatting with dumbbells or a barbell."),
        Exercise(name: "Nordic Curls", sets: defaultSets(), restSeconds: 120, difficulty: .intermediate, instructions: "Kneel with feet anchored, lower your torso slowly using your hamstrings."),
        Exercise(name: "Glute Ham Raise", sets: defaultSets(), restSeconds: 120, difficulty: .intermediate, instructions: "Using a GHD machine, lower and raise your torso focusing on glutes and hamstrings."),
        Exercise(name: "Hanging Leg Raises (Toes to Bar)", sets: defaultSets(), restSeconds: 60, difficulty: .intermediate, instructions: "Hang from a bar and lift your toes until they touch the bar."),
        Exercise(name: "Hollow Body Hold (Weighted)", sets: defaultSets(), restSeconds: 60, difficulty: .intermediate, instructions: "Lie on back, lift legs and shoulders, holding a weight plate."),
        Exercise(name: "Plank (Weighted)", sets: defaultSets(), restSeconds: 60, difficulty: .intermediate, instructions: "Hold a plank position with a weight plate on your back."),
        Exercise(name: "Single Leg Deadlift (Weighted)", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Balance on one leg, hinge at hips to lower weight towards the floor."),
        Exercise(name: "Cossack Squat (Weighted)", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Wide stance, squat to one side while keeping the other leg straight."),
        Exercise(name: "Pike Push-ups (Elevated)", sets: defaultSets(), restSeconds: 90, difficulty: .intermediate, instructions: "Feet elevated on a box, hips high, performing a vertical push-up.")
    ]
    
    public static let advancedExercises: [Exercise] = [
        Exercise(name: "Muscle-up", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "A combination of a high pull-up and a dip to get above the bar."),
        Exercise(name: "Front Lever", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Hold your body horizontal and straight while hanging from a bar."),
        Exercise(name: "Back Lever", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Hold your body horizontal and straight while hanging backwards from a bar."),
        Exercise(name: "Planche Push-ups", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Perform push-ups while in a planche position (feet off the ground)."),
        Exercise(name: "One-Arm Pull-up", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "Perform a full pull-up using only one arm."),
        Exercise(name: "Pistol Squat (Weighted)", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Single-leg squat with additional weight held at chest height."),
        Exercise(name: "Dragon Flag", sets: defaultSets(), restSeconds: 90, difficulty: .advanced, instructions: "Lie on a bench, grip behind head, and lift your entire body straight up."),
        Exercise(name: "Handstand Push-ups (Freestanding)", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Perform vertical push-ups while balancing in a handstand without a wall."),
        Exercise(name: "Human Flag", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Hold your body horizontal to the side of a vertical pole."),
        Exercise(name: "Iron Cross (Rings)", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Hold your body suspended on rings with arms extended straight to the sides."),
        Exercise(name: "L-Sit to Handstand", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Transition from an L-sit position directly into a handstand."),
        Exercise(name: "Ring Dips (Weighted)", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Perform dips on rings with significant additional weight."),
        Exercise(name: "Archer Pull-ups", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Pull up while extending one arm fully to the side on the bar."),
        Exercise(name: "Typewriter Pull-ups", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Pull up and move your chin across the bar from one hand to the other."),
        Exercise(name: "One-Arm Push-up", sets: defaultSets(), restSeconds: 120, difficulty: .advanced, instructions: "Perform a push-up using only one arm, keeping the body stable."),
        Exercise(name: "Clapping Pull-ups", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Explosive pull-up where you release the bar and clap before regripping."),
        Exercise(name: "Muscle-up (Slow)", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "Perform a muscle-up with slow, controlled movement throughout the transition."),
        Exercise(name: "Front Lever Pull-ups", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Perform pull-ups while holding a full front lever position."),
        Exercise(name: "Back Lever Pull-ups", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Perform pull-ups while holding a full back lever position."),
        Exercise(name: "Planche Lean", sets: defaultSets(), restSeconds: 90, difficulty: .advanced, instructions: "Lean forward in a push-up position until feet are light, focusing on shoulder strength."),
        Exercise(name: "Straddle Planche", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Hold your body horizontal with arms straight and legs spread in a straddle."),
        Exercise(name: "Full Planche", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "Hold your body horizontal with arms straight and legs together."),
        Exercise(name: "One-Arm Front Lever", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "Hold a front lever using only one arm."),
        Exercise(name: "One-Arm Back Lever", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "Hold a back lever using only one arm."),
        Exercise(name: "360 Pull-up", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Explosive pull-up with a full 360-degree rotation in the air."),
        Exercise(name: "Hefesto", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "A behind-the-back muscle-up from a hanging position."),
        Exercise(name: "Victorian Cross", sets: defaultSets(), restSeconds: 300, difficulty: .advanced, instructions: "An inverted iron cross held on rings or a bar."),
        Exercise(name: "Maltese", sets: defaultSets(), restSeconds: 300, difficulty: .advanced, instructions: "A planche-like hold with arms wider and body lower, common in gymnastics."),
        Exercise(name: "One-Arm Handstand", sets: defaultSets(), restSeconds: 180, difficulty: .advanced, instructions: "Balance in a handstand using only one arm."),
        Exercise(name: "Impossible Dip", sets: defaultSets(), restSeconds: 240, difficulty: .advanced, instructions: "A dip where the forearms touch the bars and you push back up without using momentum.")
    ]
    
    private static func defaultSets() -> [WorkoutSet] {
        return [
            WorkoutSet(weight: 0, reps: 5, rpe: 8),
            WorkoutSet(weight: 0, reps: 5, rpe: 8),
            WorkoutSet(weight: 0, reps: 5, rpe: 8)
        ]
    }
}
