export interface Exercise {
  id: string;
  name: string;
  sets: { id: string; weight: number; reps: number; rpe: number; isCompleted: boolean; type?: 'normal' | 'drop' | 'failure' }[];
  restSeconds: number;
  variations: { id: string; name: string; formDetails: string }[];
  history: { id: string; date: string; sets: any[] }[];
  technique?: 'normal' | 'dropset' | 'triset' | 'superset' | 'giantset';
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  tips: string[];
  exercises: Exercise[];
}

export const WORKOUT_LIBRARY: Routine[] = [
  {
    id: 'lib-1',
    name: 'Full Body Strength (Beginner)',
    description: 'A foundational workout focusing on compound movements to build overall strength.',
    tips: ['Focus on form over weight', 'Keep a neutral spine', 'Breathe out on exertion'],
    exercises: [
      { id: 'e1', name: 'Barbell Squat', sets: [{ id: 's1', weight: 40, reps: 8, rpe: 6, isCompleted: false }], restSeconds: 120, variations: [], history: [] },
      { id: 'e2', name: 'Bench Press', sets: [{ id: 's2', weight: 30, reps: 8, rpe: 6, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e3', name: 'Deadlift', sets: [{ id: 's3', weight: 50, reps: 5, rpe: 6, isCompleted: false }], restSeconds: 180, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-2',
    name: 'Push Day (Hypertrophy)',
    description: 'Targeting chest, shoulders, and triceps for maximum muscle growth.',
    tips: ['Control the eccentric phase', 'Feel the squeeze', 'Stay hydrated'],
    exercises: [
      { id: 'e4', name: 'Incline DB Press', sets: [{ id: 's4', weight: 20, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e5', name: 'Overhead Press', sets: [{ id: 's5', weight: 30, reps: 10, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e6', name: 'Tricep Pushdowns', sets: [{ id: 's6', weight: 15, reps: 15, rpe: 9, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-3',
    name: 'Pull Day (Hypertrophy)',
    description: 'Focusing on back and biceps to build a strong, wide frame.',
    tips: ['Pull with your elbows', 'Avoid swinging', 'Use straps if grip fails'],
    exercises: [
      { id: 'e7', name: 'Lat Pulldowns', sets: [{ id: 's7', weight: 50, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e8', name: 'Seated Cable Row', sets: [{ id: 's8', weight: 45, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e9', name: 'Hammer Curls', sets: [{ id: 's9', weight: 12, reps: 12, rpe: 9, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-4',
    name: 'Leg Day (Hypertrophy)',
    description: 'Intense lower body session for quads, hamstrings, and glutes.',
    tips: ['Go deep on squats', 'Drive through heels', 'Brace your core'],
    exercises: [
      { id: 'e10', name: 'Leg Press', sets: [{ id: 's10', weight: 100, reps: 15, rpe: 8, isCompleted: false }], restSeconds: 120, variations: [], history: [] },
      { id: 'e11', name: 'Leg Curls', sets: [{ id: 's11', weight: 30, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 60, variations: [], history: [] },
      { id: 'e12', name: 'Calf Raises', sets: [{ id: 's12', weight: 40, reps: 20, rpe: 9, isCompleted: false }], restSeconds: 45, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-5',
    name: 'Upper Body Power',
    description: 'Heavy compound movements for the upper body to maximize strength.',
    tips: ['Longer rest periods', 'Explosive concentric', 'Perfect technique'],
    exercises: [
      { id: 'e13', name: 'Weighted Pull-ups', sets: [{ id: 's13', weight: 10, reps: 5, rpe: 9, isCompleted: false }], restSeconds: 120, variations: [], history: [] },
      { id: 'e14', name: 'Barbell Row', sets: [{ id: 's14', weight: 60, reps: 5, rpe: 8, isCompleted: false }], restSeconds: 120, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-6',
    name: 'Lower Body Power',
    description: 'Heavy squats and deadlifts to build a powerful lower body.',
    tips: ['Warm up thoroughly', 'Use a belt for heavy sets', 'Focus on bracing'],
    exercises: [
      { id: 'e15', name: 'Front Squat', sets: [{ id: 's15', weight: 60, reps: 5, rpe: 8, isCompleted: false }], restSeconds: 180, variations: [], history: [] },
      { id: 'e16', name: 'Romanian Deadlift', sets: [{ id: 's16', weight: 80, reps: 8, rpe: 8, isCompleted: false }], restSeconds: 120, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-7',
    name: 'Core Crusher',
    description: 'A dedicated session to build a rock-solid midsection.',
    tips: ['Quality over quantity', 'Control the movement', 'Don\'t hold your breath'],
    exercises: [
      { id: 'e17', name: 'Hanging Leg Raises', sets: [{ id: 's17', weight: 0, reps: 15, rpe: 8, isCompleted: false }], restSeconds: 60, variations: [], history: [] },
      { id: 'e18', name: 'Plank', sets: [{ id: 's18', weight: 0, reps: 60, rpe: 7, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-8',
    name: 'HIIT: Fat Burner',
    description: 'High intensity interval training to boost metabolism and burn fat.',
    tips: ['Maximum effort during work', 'Keep moving during rest', 'Stay focused'],
    exercises: [
      { id: 'e19', name: 'Burpees', sets: [{ id: 's19', weight: 0, reps: 20, rpe: 9, isCompleted: false }], restSeconds: 30, variations: [], history: [] },
      { id: 'e20', name: 'Mountain Climbers', sets: [{ id: 's20', weight: 0, reps: 40, rpe: 8, isCompleted: false }], restSeconds: 30, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-9',
    name: 'Mobility Flow',
    description: 'Dynamic stretching and mobility work to improve range of motion.',
    tips: ['Move smoothly', 'Don\'t force the stretch', 'Focus on breathing'],
    exercises: [
      { id: 'e21', name: 'World\'s Greatest Stretch', sets: [{ id: 's21', weight: 0, reps: 10, rpe: 5, isCompleted: false }], restSeconds: 0, variations: [], history: [] },
      { id: 'e22', name: 'Cat-Cow', sets: [{ id: 's22', weight: 0, reps: 15, rpe: 4, isCompleted: false }], restSeconds: 0, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-10',
    name: 'Home Bodyweight: Full Body',
    description: 'No equipment needed. A complete workout you can do anywhere.',
    tips: ['Find a clear space', 'Use a mat if possible', 'Stay consistent'],
    exercises: [
      { id: 'e23', name: 'Push-ups', sets: [{ id: 's23', weight: 0, reps: 20, rpe: 8, isCompleted: false }], restSeconds: 60, variations: [], history: [] },
      { id: 'e24', name: 'Bodyweight Squats', sets: [{ id: 's24', weight: 0, reps: 30, rpe: 7, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-11',
    name: '5x5 Stronglifts: Workout A',
    description: 'Classic strength program focusing on the big three.',
    tips: ['Add 2.5kg each session', 'Rest 3-5 mins', 'Eat big'],
    exercises: [
      { id: 'e25', name: 'Squat', sets: Array(5).fill(0).map((_, i) => ({ id: `s25-${i}`, weight: 60, reps: 5, rpe: 7, isCompleted: false })), restSeconds: 180, variations: [], history: [] },
      { id: 'e26', name: 'Bench Press', sets: Array(5).fill(0).map((_, i) => ({ id: `s26-${i}`, weight: 40, reps: 5, rpe: 7, isCompleted: false })), restSeconds: 180, variations: [], history: [] },
      { id: 'e27', name: 'Barbell Row', sets: Array(5).fill(0).map((_, i) => ({ id: `s27-${i}`, weight: 40, reps: 5, rpe: 7, isCompleted: false })), restSeconds: 180, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-12',
    name: '5x5 Stronglifts: Workout B',
    description: 'The second half of the classic 5x5 program.',
    tips: ['Focus on overhead press form', 'Deadlift is only 1x5', 'Stay patient'],
    exercises: [
      { id: 'e28', name: 'Squat', sets: Array(5).fill(0).map((_, i) => ({ id: `s28-${i}`, weight: 62.5, reps: 5, rpe: 7, isCompleted: false })), restSeconds: 180, variations: [], history: [] },
      { id: 'e29', name: 'Overhead Press', sets: Array(5).fill(0).map((_, i) => ({ id: `s29-${i}`, weight: 30, reps: 5, rpe: 7, isCompleted: false })), restSeconds: 180, variations: [], history: [] },
      { id: 'e30', name: 'Deadlift', sets: [{ id: 's30', weight: 80, reps: 5, rpe: 8, isCompleted: false }], restSeconds: 180, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-13',
    name: 'Arnold Split: Chest & Back',
    description: 'High volume supersets for chest and back.',
    tips: ['Superset exercises', 'Chase the pump', 'Mind-muscle connection'],
    exercises: [
      { id: 'e31', name: 'Bench Press', sets: [{ id: 's31', weight: 60, reps: 10, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e32', name: 'Wide Grip Pull-ups', sets: [{ id: 's32', weight: 0, reps: 10, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-14',
    name: 'Arnold Split: Shoulders & Arms',
    description: 'Building boulder shoulders and massive arms.',
    tips: ['Strict form', 'High reps', 'Short rest'],
    exercises: [
      { id: 'e33', name: 'Military Press', sets: [{ id: 's33', weight: 40, reps: 10, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e34', name: 'Barbell Curls', sets: [{ id: 's34', weight: 25, reps: 12, rpe: 9, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-15',
    name: 'Arnold Split: Legs',
    description: 'Arnold\'s approach to building legendary legs.',
    tips: ['High volume', 'Squat deep', 'Don\'t skip calves'],
    exercises: [
      { id: 'e35', name: 'Back Squat', sets: [{ id: 's35', weight: 80, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 120, variations: [], history: [] },
      { id: 'e36', name: 'Leg Extensions', sets: [{ id: 's36', weight: 40, reps: 15, rpe: 9, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-16',
    name: 'Kettlebell Circuit',
    description: 'Full body conditioning using only kettlebells.',
    tips: ['Master the swing', 'Keep core tight', 'Fluid movements'],
    exercises: [
      { id: 'e37', name: 'KB Swings', sets: [{ id: 's37', weight: 16, reps: 20, rpe: 7, isCompleted: false }], restSeconds: 30, variations: [], history: [] },
      { id: 'e38', name: 'KB Goblet Squat', sets: [{ id: 's38', weight: 16, reps: 15, rpe: 7, isCompleted: false }], restSeconds: 30, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-17',
    name: 'Tabata Inferno',
    description: '20 seconds on, 10 seconds off. Pure intensity.',
    tips: ['Go all out', 'Watch the clock', 'Breathe'],
    exercises: [
      { id: 'e39', name: 'Sprints', sets: [{ id: 's39', weight: 0, reps: 1, rpe: 10, isCompleted: false }], restSeconds: 10, variations: [], history: [] },
      { id: 'e40', name: 'Jumping Jacks', sets: [{ id: 's40', weight: 0, reps: 30, rpe: 8, isCompleted: false }], restSeconds: 10, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-18',
    name: 'Yoga for Athletes',
    description: 'Recovery focused yoga to improve flexibility and focus.',
    tips: ['Focus on breath', 'Relax into poses', 'Quiet mind'],
    exercises: [
      { id: 'e41', name: 'Downward Dog', sets: [{ id: 's41', weight: 0, reps: 1, rpe: 3, isCompleted: false }], restSeconds: 0, variations: [], history: [] },
      { id: 'e42', name: 'Warrior II', sets: [{ id: 's42', weight: 0, reps: 1, rpe: 4, isCompleted: false }], restSeconds: 0, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-19',
    name: 'Deadlift Specialization',
    description: 'Focusing solely on improving your deadlift strength.',
    tips: ['Pull slack out of bar', 'Push floor away', 'Lock out strong'],
    exercises: [
      { id: 'e43', name: 'Deadlift', sets: [{ id: 's43', weight: 120, reps: 3, rpe: 9, isCompleted: false }], restSeconds: 300, variations: [], history: [] },
      { id: 'e44', name: 'Deficit Deadlift', sets: [{ id: 's44', weight: 100, reps: 5, rpe: 8, isCompleted: false }], restSeconds: 180, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-20',
    name: 'Bench Press Specialization',
    description: 'Targeted work to increase your bench press max.',
    tips: ['Leg drive', 'Tight upper back', 'Touch chest'],
    exercises: [
      { id: 'e45', name: 'Bench Press', sets: [{ id: 's45', weight: 80, reps: 3, rpe: 9, isCompleted: false }], restSeconds: 300, variations: [], history: [] },
      { id: 'e46', name: 'Close Grip Bench', sets: [{ id: 's46', weight: 70, reps: 5, rpe: 8, isCompleted: false }], restSeconds: 180, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-21',
    name: 'Squat Specialization',
    description: 'Building massive leg strength through squat variations.',
    tips: ['Chest up', 'Knees out', 'Brace hard'],
    exercises: [
      { id: 'e47', name: 'Back Squat', sets: [{ id: 's47', weight: 100, reps: 3, rpe: 9, isCompleted: false }], restSeconds: 300, variations: [], history: [] },
      { id: 'e48', name: 'Pause Squat', sets: [{ id: 's48', weight: 80, reps: 5, rpe: 8, isCompleted: false }], restSeconds: 180, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-22',
    name: 'Functional Fitness: The Chief',
    description: 'Max rounds in 3 mins of: 3 Power Cleans, 6 Pushups, 9 Squats.',
    tips: ['Pace yourself', 'Quick transitions', 'Keep moving'],
    exercises: [
      { id: 'e49', name: 'Power Clean', sets: [{ id: 's49', weight: 40, reps: 3, rpe: 8, isCompleted: false }], restSeconds: 0, variations: [], history: [] },
      { id: 'e50', name: 'Push-ups', sets: [{ id: 's50', weight: 0, reps: 6, rpe: 7, isCompleted: false }], restSeconds: 0, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-23',
    name: 'Functional Fitness: Cindy',
    description: 'AMRAP in 20 mins: 5 Pull-ups, 10 Push-ups, 15 Squats.',
    tips: ['Steady pace', 'Don\'t redline early', 'Count rounds'],
    exercises: [
      { id: 'e51', name: 'Pull-ups', sets: [{ id: 's51', weight: 0, reps: 5, rpe: 7, isCompleted: false }], restSeconds: 0, variations: [], history: [] },
      { id: 'e52', name: 'Push-ups', sets: [{ id: 's52', weight: 0, reps: 10, rpe: 7, isCompleted: false }], restSeconds: 0, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-24',
    name: 'Murph (Modified)',
    description: '1 mile run, 100 pullups, 200 pushups, 300 squats, 1 mile run.',
    tips: ['Partition reps', 'Stay hydrated', 'Mental toughness'],
    exercises: [
      { id: 'e53', name: 'Pull-ups', sets: [{ id: 's53', weight: 0, reps: 100, rpe: 9, isCompleted: false }], restSeconds: 0, variations: [], history: [] },
      { id: 'e54', name: 'Push-ups', sets: [{ id: 's54', weight: 0, reps: 200, rpe: 9, isCompleted: false }], restSeconds: 0, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-25',
    name: 'Glute Builder',
    description: 'Focused lower body session for glute hypertrophy.',
    tips: ['Hip thrust is king', 'Squeeze at top', 'High volume'],
    exercises: [
      { id: 'e55', name: 'Hip Thrust', sets: [{ id: 's55', weight: 60, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 120, variations: [], history: [] },
      { id: 'e56', name: 'Glute Medius Kickbacks', sets: [{ id: 's56', weight: 10, reps: 15, rpe: 9, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-26',
    name: 'Shoulder Health & Prehab',
    description: 'Strengthening the rotator cuff and improving shoulder stability.',
    tips: ['Light weights only', 'Perfect control', 'Consistency'],
    exercises: [
      { id: 'e57', name: 'Face Pulls', sets: [{ id: 's57', weight: 15, reps: 20, rpe: 7, isCompleted: false }], restSeconds: 60, variations: [], history: [] },
      { id: 'e58', name: 'External Rotations', sets: [{ id: 's58', weight: 2, reps: 15, rpe: 6, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-27',
    name: 'Back Thickness Focus',
    description: 'Targeting the mid-back for a thick, powerful look.',
    tips: ['Row heavy', 'Squeeze shoulder blades', 'Full stretch'],
    exercises: [
      { id: 'e59', name: 'T-Bar Row', sets: [{ id: 's59', weight: 45, reps: 10, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] },
      { id: 'e60', name: 'One Arm DB Row', sets: [{ id: 's60', weight: 30, reps: 10, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-28',
    name: 'Arm Day (Biceps/Triceps)',
    description: 'The ultimate arm pump session.',
    tips: ['Superset biceps/triceps', 'Strict form', 'Chase the burn'],
    exercises: [
      { id: 'e61', name: 'Skull Crushers', sets: [{ id: 's61', weight: 25, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 60, variations: [], history: [] },
      { id: 'e62', name: 'Incline DB Curls', sets: [{ id: 's62', weight: 10, reps: 12, rpe: 8, isCompleted: false }], restSeconds: 60, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-29',
    name: 'Agility & Speed',
    description: 'Improving footwork and explosive speed.',
    tips: ['Stay on toes', 'Quick feet', 'Full recovery'],
    exercises: [
      { id: 'e63', name: 'Ladder Drills', sets: [{ id: 's63', weight: 0, reps: 5, rpe: 7, isCompleted: false }], restSeconds: 60, variations: [], history: [] },
      { id: 'e64', name: 'Box Jumps', sets: [{ id: 's64', weight: 0, reps: 8, rpe: 8, isCompleted: false }], restSeconds: 90, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-30',
    name: 'Active Recovery: Swimming/Walking',
    description: 'Low intensity movement to aid recovery.',
    tips: ['Keep it easy', 'Focus on movement', 'Enjoy the process'],
    exercises: [
      { id: 'e65', name: 'Steady State Walk', sets: [{ id: 's65', weight: 0, reps: 1, rpe: 2, isCompleted: false }], restSeconds: 0, variations: [], history: [] },
      { id: 'e66', name: 'Light Swim', sets: [{ id: 's66', weight: 0, reps: 1, rpe: 3, isCompleted: false }], restSeconds: 0, variations: [], history: [] }
    ]
  },
  {
    id: 'lib-31',
    name: 'Advanced Hypertrophy: Drop Set Madness',
    description: 'A high-intensity session using drop sets to push past failure.',
    tips: ['No rest during drop sets', 'Reduce weight by 20-30%', 'Focus on the burn'],
    exercises: [
      { 
        id: 'e67', 
        name: 'Lateral Raises', 
        technique: 'dropset',
        sets: [
          { id: 's67-1', weight: 12, reps: 12, rpe: 8, isCompleted: false },
          { id: 's67-2', weight: 12, reps: 12, rpe: 9, isCompleted: false },
          { id: 's67-3', weight: 12, reps: 10, rpe: 10, isCompleted: false, type: 'normal' },
          { id: 's67-4', weight: 8, reps: 12, rpe: 10, isCompleted: false, type: 'drop' },
          { id: 's67-5', weight: 4, reps: 15, rpe: 10, isCompleted: false, type: 'drop' }
        ], 
        restSeconds: 60, variations: [], history: [] 
      },
      { 
        id: 'e68', 
        name: 'Leg Extensions', 
        technique: 'dropset',
        sets: [
          { id: 's68-1', weight: 50, reps: 12, rpe: 8, isCompleted: false },
          { id: 's68-2', weight: 50, reps: 12, rpe: 9, isCompleted: false },
          { id: 's68-3', weight: 50, reps: 12, rpe: 10, isCompleted: false, type: 'normal' },
          { id: 's68-4', weight: 35, reps: 12, rpe: 10, isCompleted: false, type: 'drop' }
        ], 
        restSeconds: 90, variations: [], history: [] 
      }
    ]
  },
  {
    id: 'lib-32',
    name: 'Advanced Upper: Triset Finisher',
    description: 'Targeting the upper body with intense trisets for maximum density.',
    tips: ['Move quickly between exercises', 'Maintain strict form', 'Breathe through the fatigue'],
    exercises: [
      { 
        id: 'e69', 
        name: 'DB Chest Press', 
        technique: 'triset',
        sets: Array(3).fill(0).map((_, i) => ({ id: `s69-${i}`, weight: 24, reps: 10, rpe: 8, isCompleted: false })), 
        restSeconds: 0, variations: [], history: [] 
      },
      { 
        id: 'e70', 
        name: 'DB Rows', 
        technique: 'triset',
        sets: Array(3).fill(0).map((_, i) => ({ id: `s70-${i}`, weight: 24, reps: 10, rpe: 8, isCompleted: false })), 
        restSeconds: 0, variations: [], history: [] 
      },
      { 
        id: 'e71', 
        name: 'DB Overhead Press', 
        technique: 'triset',
        sets: Array(3).fill(0).map((_, i) => ({ id: `s71-${i}`, weight: 16, reps: 10, rpe: 8, isCompleted: false })), 
        restSeconds: 90, variations: [], history: [] 
      }
    ]
  }
];
