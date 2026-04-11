import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Timer, 
  CheckCircle2, 
  Circle, 
  PlusCircle, 
  Trash2, 
  Info, 
  History, 
  Folder, 
  X,
  ChevronRight,
  Dumbbell,
  Sparkles,
  Trophy,
  Activity,
  Brain
} from 'lucide-react';

import { WORKOUT_LIBRARY, Routine as LibraryRoutine } from '../data/workoutLibrary';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, orderBy, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { GoogleGenAI, Type } from "@google/genai";
import confetti from 'canvas-confetti';

interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe: number;
  isCompleted: boolean;
  type?: 'warmup' | 'working' | 'dropset' | 'failure';
}

interface ExerciseVariation {
  id: string;
  name: string;
  formDetails: string;
}

interface ExerciseHistoryEntry {
  id: string;
  date: string;
  sets: WorkoutSet[];
}

interface Exercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
  restSeconds: number;
  variations: ExerciseVariation[];
  history: ExerciseHistoryEntry[];
  technique?: string;
  instructions?: string;
}

interface Routine {
  id: string;
  name: string;
  description?: string;
  tips?: string[];
  exercises: Exercise[];
}

export default function Workout({ onBack }: { onBack: () => void }) {
  const { user } = useAuth();
  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [showRoutineLibrary, setShowRoutineLibrary] = useState(false);
  const [libraryMode, setLibraryMode] = useState<'replace' | 'append'>('replace');
  const [libraryTab, setLibraryTab] = useState<'saved' | 'discover' | 'custom'>('saved');
  const [isResting, setIsResting] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [totalRestTime, setTotalRestTime] = useState(0);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showCustomExerciseModal, setShowCustomExerciseModal] = useState(false);
  const [userCustomExercises, setUserCustomExercises] = useState<Exercise[]>([]);
  const [customExerciseForm, setCustomExerciseForm] = useState({
    name: '',
    restSeconds: 90,
    instructions: ''
  });
  const [workoutSummaryTips, setWorkoutSummaryTips] = useState<string[]>([]);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const { profile } = useAuth();
  
  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: '1',
      name: 'Barbell Deadlift',
      restSeconds: 180,
      sets: [
        { id: 's1', weight: 100, reps: 5, rpe: 7, isCompleted: false },
        { id: 's2', weight: 100, reps: 5, rpe: 8, isCompleted: false },
        { id: 's3', weight: 100, reps: 5, rpe: 8.5, isCompleted: false },
      ],
      variations: [
        { id: 'v1', name: 'Sumo Deadlift', formDetails: 'Wide stance, toes pointed out, vertical torso.' },
        { id: 'v2', name: 'Romanian Deadlift', formDetails: 'Hinge at hips, slight knee bend, feel the stretch in hamstrings.' }
      ],
      history: []
    },
    {
      id: '2',
      name: 'Pull-ups',
      restSeconds: 120,
      sets: [
        { id: 's4', weight: 70, reps: 8, rpe: 8, isCompleted: false },
        { id: 's5', weight: 70, reps: 8, rpe: 9, isCompleted: false },
        { id: 's6', weight: 70, reps: 8, rpe: 9.5, isCompleted: false }
      ],
      variations: [],
      history: []
    }
  ]);

  const [savedRoutines, setSavedRoutines] = useState<Routine[]>([]);

  useEffect(() => {
    if (!user) return;

    // Fetch saved routines
    const routinesRef = collection(db, 'users', user.uid, 'routines');
    const unsubscribeRoutines = onSnapshot(routinesRef, (snapshot) => {
      const routines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Routine));
      setSavedRoutines(routines);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, routinesRef.path);
    });

    return () => unsubscribeRoutines();
  }, [user]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isResting && restTimeRemaining > 0) {
      timer = setInterval(() => {
        setRestTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (restTimeRemaining === 0) {
      setIsResting(false);
    }
    return () => clearInterval(timer);
  }, [isResting, restTimeRemaining]);

  const addSet = (exIndex: number) => {
    const newExercises = [...exercises];
    const lastSet = newExercises[exIndex].sets[newExercises[exIndex].sets.length - 1];
    newExercises[exIndex].sets.push({
      id: `s${Math.random().toString(36).substr(2, 9)}`,
      weight: lastSet ? lastSet.weight : 0,
      reps: lastSet ? lastSet.reps : 0,
      rpe: lastSet ? lastSet.rpe : 0,
      isCompleted: false
    });
    setExercises(newExercises);
  };

  const removeSet = (exIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    if (newExercises[exIndex].sets.length > 3) {
      newExercises[exIndex].sets.splice(setIndex, 1);
      setExercises(newExercises);
    }
  };

  const toggleSet = (exIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    const set = newExercises[exIndex].sets[setIndex];
    const wasCompleted = set.isCompleted;
    set.isCompleted = !wasCompleted;
    
    if (!wasCompleted) {
      setRestTimeRemaining(newExercises[exIndex].restSeconds);
      setTotalRestTime(newExercises[exIndex].restSeconds);
      setIsResting(true);
    }
    
    setExercises(newExercises);
  };

  const addVariation = (exIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exIndex].variations.push({
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Variation',
      formDetails: ''
    });
    setExercises(newExercises);
  };

  const removeVariation = (exIndex: number, vIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exIndex].variations.splice(vIndex, 1);
    setExercises(newExercises);
  };

  const updateVariation = (exIndex: number, vIndex: number, field: 'name' | 'formDetails', value: string) => {
    const newExercises = [...exercises];
    newExercises[exIndex].variations[vIndex][field] = value;
    setExercises(newExercises);
  };

  const updateInstructions = (exIndex: number, value: string) => {
    const newExercises = [...exercises];
    newExercises[exIndex].instructions = value;
    setExercises(newExercises);
  };

  const setVariationActive = (exIndex: number, vIndex: number) => {
    const newExercises = [...exercises];
    const variation = newExercises[exIndex].variations[vIndex];
    newExercises[exIndex].name = variation.name;
    // Optionally move the old name to variations if it's not already there
    setExercises(newExercises);
  };

  const saveAsRoutine = async () => {
    if (!user) return;
    const name = `Custom Routine ${savedRoutines.length + 1}`;
    const routineExercises = exercises.map(ex => ({
      ...ex,
      sets: ex.sets.map(s => ({ ...s, isCompleted: false }))
    }));
    
    try {
      const routinesRef = collection(db, 'users', user.uid, 'routines');
      await addDoc(routinesRef, {
        name,
        exercises: routineExercises,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/routines`);
    }
  };

  const generateWorkoutSummary = async (completedExercises: Exercise[]) => {
    if (!profile) return;
    setIsGeneratingSummary(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const workoutData = completedExercises.map(ex => ({
        name: ex.name,
        sets: ex.sets.filter(s => s.isCompleted).map(s => ({ weight: s.weight, reps: s.reps, rpe: s.rpe }))
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze this workout and provide 3-4 concise, actionable coaching tips for the user. 
          User Profile: Goal: ${profile.goal}, Weight: ${profile.weight}kg
          Workout Data: ${JSON.stringify(workoutData)}
          
          Focus on:
          1. Volume and intensity analysis.
          2. RPE-based recovery suggestions.
          3. Specific exercise cues if RPE was high.
          
          Return ONLY a JSON object with a "tips" array of strings.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["tips"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setWorkoutSummaryTips(data.tips);
    } catch (error) {
      console.error("Workout Summary Error:", error);
      setWorkoutSummaryTips(["Great session! Keep pushing towards your goals.", "Focus on progressive overload in your next session.", "Ensure proper hydration and protein intake for recovery."]);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const finishWorkout = async () => {
    if (!user) return;
    
    const completedExercises = exercises.filter(ex => ex.sets.some(s => s.isCompleted));
    
    try {
      const workoutsRef = collection(db, 'users', user.uid, 'workouts');
      await addDoc(workoutsRef, {
        uid: user.uid,
        date: new Date().toISOString(),
        exercises: completedExercises,
        totalVolume,
        durationSeconds: 0
      });
      
      // Celebration!
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF5733', '#FFFFFF', '#00FF00']
      });

      setIsCompleted(true);
      generateWorkoutSummary(completedExercises);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/workouts`);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'users', user.uid, 'customExercises'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const customExs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        sets: [],
        variations: doc.data().variations || [],
        history: []
      } as Exercise));
      setUserCustomExercises(customExs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/customExercises`);
    });

    return () => unsubscribe();
  }, [user]);

  const saveCustomExercise = async () => {
    if (!user || !customExerciseForm.name) return;

    try {
      const newEx = {
        name: customExerciseForm.name,
        restSeconds: customExerciseForm.restSeconds,
        instructions: customExerciseForm.instructions,
        variations: [],
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'users', user.uid, 'customExercises'), newEx);
      setShowCustomExerciseModal(false);
      setCustomExerciseForm({ name: '', restSeconds: 90, instructions: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'customExercises');
    }
  };

  const addCustomExerciseToWorkout = (ex: Exercise) => {
    const processedEx: Exercise = {
      ...ex,
      id: `${ex.id}-${Date.now()}`,
      sets: [
        { id: `s${Math.random().toString(36).substr(2, 9)}`, weight: 0, reps: 0, rpe: 0, isCompleted: false },
        { id: `s${Math.random().toString(36).substr(2, 9)}`, weight: 0, reps: 0, rpe: 0, isCompleted: false },
        { id: `s${Math.random().toString(36).substr(2, 9)}`, weight: 0, reps: 0, rpe: 0, isCompleted: false },
      ]
    };
    setExercises(prev => [...prev, processedEx]);
    setShowRoutineLibrary(false);
  };
  const loadRoutine = (routine: Routine) => {
    const processedExercises = routine.exercises.map(ex => {
      let sets = [...ex.sets];
      if (sets.length > 0 && sets.length < 3) {
        const firstSet = sets[0];
        while (sets.length < 3) {
          sets.push({
            ...firstSet,
            id: `s${Math.random().toString(36).substr(2, 9)}`,
            isCompleted: false
          });
        }
      }
      return { ...ex, id: `${ex.id}-${Date.now()}`, sets };
    });

    if (libraryMode === 'append') {
      setExercises(prev => [...prev, ...processedExercises]);
    } else {
      setExercises(processedExercises);
    }
    setShowRoutineLibrary(false);
  };

  const generateAIWorkout = async () => {
    if (!profile) return;
    setIsGeneratingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Generate a tailored workout routine for a user with the following profile:
          Age: ${profile.age}
          Sex: ${profile.sex}
          Weight: ${profile.weight}kg
          Height: ${profile.height}cm
          Goal: ${profile.goal}
          Diet Plan: ${profile.dietPlan || 'Standard'}
          
          Provide a list of 4-6 exercises. Each exercise should have:
          - name
          - restSeconds (integer)
          - instructions (detailed step-by-step guide)
          - sets (array of 3 objects with weight, reps, rpe)
          - variations (array of objects with name, formDetails)
          
          Return ONLY a JSON object matching this structure:
          {
            "name": "AI Protocol: [Name]",
            "exercises": [
              {
                "name": "...",
                "restSeconds": 120,
                "instructions": "...",
                "sets": [{"weight": 60, "reps": 10, "rpe": 7}, ...],
                "variations": [{"name": "...", "formDetails": "..."}]
              }
            ]
          }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              exercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    restSeconds: { type: Type.INTEGER },
                    sets: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          weight: { type: Type.NUMBER },
                          reps: { type: Type.NUMBER },
                          rpe: { type: Type.NUMBER }
                        }
                      }
                    },
                    variations: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          formDetails: { type: Type.STRING }
                        }
                      }
                    }
                  },
                  required: ["name", "restSeconds", "sets"]
                }
              }
            },
            required: ["name", "exercises"]
          }
        }
      });

      const data = JSON.parse(response.text);
      const routine: Routine = {
        id: `ai-${Date.now()}`,
        name: data.name,
        exercises: data.exercises.map((ex: any, i: number) => ({
          ...ex,
          id: `ai-ex-${i}`,
          sets: ex.sets.map((s: any, si: number) => ({
            ...s,
            id: `ai-s-${i}-${si}`,
            isCompleted: false
          })),
          history: []
        }))
      };
      loadRoutine(routine);
    } catch (error) {
      console.error("AI Workout Generation Error:", error);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const totalVolume = exercises.reduce((acc, ex) => {
    return acc + ex.sets.filter(s => s.isCompleted).reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0);
  }, 0);

  if (isCompleted) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-12 bg-black min-h-screen relative overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2069&auto=format&fit=crop" 
            alt="Success" 
            className="w-full h-full object-cover opacity-20"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
        </div>

        <div className="relative z-10 space-y-8">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", damping: 12 }}
            className="w-32 h-32 bg-brand-orange rounded-[40px] flex items-center justify-center mx-auto shadow-2xl shadow-brand-orange/30"
          >
            <Trophy className="w-16 h-16 text-white" />
          </motion.div>
          
          <div className="space-y-3">
            <h1 className="text-5xl font-display font-bold text-white tracking-tighter">Protocol Mastered.</h1>
            <p className="text-xl text-white/50 font-medium">You've successfully completed your session.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-md rounded-[32px] p-6 border border-white/10">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Total Volume</p>
              <p className="text-2xl font-display font-bold text-white">{totalVolume} <span className="text-sm text-white/40">kg</span></p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-[32px] p-6 border border-white/10">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Exercises</p>
              <p className="text-2xl font-display font-bold text-white">{exercises.length}</p>
            </div>
          </div>

          {/* AI Coaching Tips */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-brand-orange/10 border border-brand-orange/20 rounded-[32px] p-8 text-left space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles className="w-12 h-12 text-brand-orange" />
            </div>
            
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-xl bg-brand-orange flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-widest">AI Performance Review</h3>
            </div>

            {isGeneratingSummary ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-3 bg-white/10 rounded-full w-3/4" />
                <div className="h-3 bg-white/10 rounded-full w-full" />
                <div className="h-3 bg-white/10 rounded-full w-2/3" />
              </div>
            ) : (
              <ul className="space-y-3">
                {workoutSummaryTips.map((tip, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + (i * 0.1) }}
                    className="text-xs text-white/70 flex items-start gap-3 leading-relaxed"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-orange mt-1.5 flex-shrink-0" />
                    {tip}
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.div>

          <button 
            onClick={onBack}
            className="w-full py-5 bg-white text-black font-display font-bold text-lg rounded-2xl shadow-2xl hover:bg-brand-orange hover:text-white transition-all active:scale-95"
          >
            Finish Session
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-black relative overflow-hidden">
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-white/5">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-bold text-white tracking-tight">Session Logger</h1>
          <button 
            onClick={() => {
              setLibraryMode('replace');
              setShowRoutineLibrary(true);
            }}
            className="text-[10px] font-bold text-brand-orange flex items-center gap-1.5 mx-auto mt-1 bg-brand-orange/10 px-2 py-0.5 rounded-full"
          >
            <Folder className="w-3 h-3" />
            Library
          </button>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button 
            onClick={generateAIWorkout}
            disabled={isGeneratingAI}
            className={`p-2 rounded-xl border transition-all flex items-center gap-2 ${
              isGeneratingAI 
                ? 'bg-brand-orange/20 border-brand-orange/20 text-brand-orange animate-pulse' 
                : 'bg-brand-orange/10 border-brand-orange/20 text-brand-orange hover:bg-brand-orange/20'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">AI Protocol</span>
          </button>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Volume</span>
            <span className="text-sm font-mono font-bold text-brand-orange">{totalVolume}kg</span>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-32 pt-6 space-y-8 scrollbar-hide">
        {exercises.map((ex, exIndex) => (
          <motion.section 
            key={ex.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-brand-surface rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/20 relative group"
          >
            <button 
              onClick={() => {
                const newExercises = exercises.filter((_, i) => i !== exIndex);
                setExercises(newExercises);
              }}
              className="absolute top-4 right-4 z-20 p-2 bg-red-500/10 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {/* Exercise Header with Image */}
            <div 
              className="relative h-44 w-full cursor-pointer"
              onClick={() => setSelectedExercise(ex)}
            >
              <img 
                src={`https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop&sig=${ex.id}`}
                alt={ex.name}
                className="w-full h-full object-cover opacity-60"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-brand-surface/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-display font-bold text-white tracking-tight">{ex.name}</h3>
                    {ex.technique && ex.technique !== 'normal' && (
                      <span className="px-2 py-0.5 rounded-md bg-brand-orange/20 text-brand-orange text-[8px] font-bold uppercase tracking-widest border border-brand-orange/20">
                        {ex.technique}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Timer className="w-3 h-3 text-brand-orange" />
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{ex.restSeconds}s Rest</p>
                  </div>
                </div>
                <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-gray-400 group-hover:text-white transition-all">
                  <Info className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="p-6 pt-2 space-y-6">
              {/* Sets Header */}
              <div className="grid grid-cols-4 gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest px-2">
                <div className="text-center">Weight</div>
                <div className="text-center">Reps</div>
                <div className="text-center">RPE</div>
                <div className="text-center">Status</div>
              </div>

              {/* Sets List */}
              <div className="space-y-3">
                {ex.sets.map((set, setIndex) => (
                  <div 
                    key={set.id} 
                    className={`grid grid-cols-4 gap-4 items-center p-3 rounded-2xl transition-all duration-300 relative group/set ${
                      set.isCompleted ? 'bg-brand-green/10 border border-brand-green/20' : 'bg-black/20 border border-white/5'
                    }`}
                  >
                    {set.type === 'dropset' && (
                      <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-orange rounded-full" />
                    )}
                    <input 
                      type="number" 
                      value={set.weight} 
                      onChange={(e) => {
                        const newExercises = [...exercises];
                        newExercises[exIndex].sets[setIndex].weight = Number(e.target.value);
                        setExercises(newExercises);
                      }}
                      className="bg-transparent text-center text-sm font-bold text-white focus:text-brand-orange outline-none" 
                      placeholder="0"
                    />
                    <input 
                      type="number" 
                      value={set.reps} 
                      onChange={(e) => {
                        const newExercises = [...exercises];
                        newExercises[exIndex].sets[setIndex].reps = Number(e.target.value);
                        setExercises(newExercises);
                      }}
                      className="bg-transparent text-center text-sm font-bold text-white focus:text-brand-orange outline-none" 
                      placeholder="0"
                    />
                    <div className="text-center text-sm text-white font-medium">{set.rpe}</div>
                    <div className="flex justify-center items-center gap-2">
                      <button 
                        onClick={() => toggleSet(exIndex, setIndex)}
                        className={`transition-all active:scale-90 ${
                          set.isCompleted ? 'text-brand-green' : 'text-gray-600'
                        }`}
                      >
                        {set.isCompleted ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
                      </button>
                      {ex.sets.length > 3 && (
                        <button 
                          onClick={() => removeSet(exIndex, setIndex)}
                          className="absolute -right-2 -top-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover/set:opacity-100 transition-opacity shadow-lg"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => addSet(exIndex)}
                  className="w-full py-3 border border-dashed border-white/10 rounded-2xl text-[10px] font-bold text-gray-500 uppercase tracking-widest hover:border-brand-orange hover:text-brand-orange transition-all flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Set
                </button>
              </div>

              {/* Instructions */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-brand-orange/50" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest opacity-50">Instructions</h3>
                </div>
                <textarea 
                  placeholder="Add detailed instructions for this exercise..."
                  value={ex.instructions || ''}
                  onChange={(e) => updateInstructions(exIndex, e.target.value)}
                  className="w-full bg-black/30 border border-white/5 rounded-2xl p-4 text-xs text-gray-400 outline-none focus:border-brand-orange/50 min-h-[80px] resize-none transition-all"
                />
              </div>

              {/* Variations */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest opacity-50">Variations</h3>
                  <button onClick={() => addVariation(exIndex)} className="text-brand-orange p-1">
                    <PlusCircle className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-3">
                  {ex.variations.map((v, vIndex) => (
                    <div key={v.id} className="bg-black/30 rounded-2xl p-4 border border-white/5 space-y-3 group/var">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <input 
                            value={v.name}
                            onChange={(e) => updateVariation(exIndex, vIndex, 'name', e.target.value)}
                            className="bg-transparent text-sm font-bold text-brand-orange outline-none w-full"
                          />
                          <button 
                            onClick={() => setVariationActive(exIndex, vIndex)}
                            className="text-[10px] font-bold text-white/40 hover:text-brand-orange transition-colors uppercase tracking-widest whitespace-nowrap"
                          >
                            Set Active
                          </button>
                        </div>
                        <button onClick={() => removeVariation(exIndex, vIndex)} className="text-red-500/30 hover:text-red-500 transition-colors ml-2">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea 
                        placeholder="Form details (e.g. grip width, tempo)"
                        value={v.formDetails}
                        onChange={(e) => updateVariation(exIndex, vIndex, 'formDetails', e.target.value)}
                        className="w-full bg-black/50 border border-white/5 rounded-xl p-3 text-xs text-gray-400 outline-none focus:border-brand-orange/50 min-h-[60px] resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>
        ))}

        <button 
          onClick={() => {
            setLibraryMode('append');
            setShowRoutineLibrary(true);
          }}
          className="w-full py-8 border-2 border-dashed border-white/5 rounded-[32px] flex flex-col items-center justify-center gap-3 text-gray-500 hover:border-brand-orange hover:text-brand-orange transition-all group"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-brand-orange/10 transition-all">
            <PlusCircle className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest">Add Exercise from Library</span>
        </button>

        <div className="space-y-4 pt-4">
          <button 
            onClick={finishWorkout}
            className="w-full py-5 bg-brand-orange text-white font-display font-bold text-lg rounded-2xl shadow-2xl shadow-brand-orange/20 active:scale-[0.98] transition-all"
          >
            Finish Workout
          </button>
          <button 
            onClick={saveAsRoutine}
            className="w-full py-4 bg-transparent text-gray-500 font-bold text-sm rounded-2xl border border-white/5 hover:text-white hover:border-white/20 transition-all"
          >
            Save as Routine
          </button>
        </div>
      </div>

      {/* Rest Timer Banner */}
      <AnimatePresence>
        {isResting && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-6 right-6 bg-brand-surface/90 backdrop-blur-xl border border-white/10 rounded-[32px] p-5 shadow-2xl z-20 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-orange/10 flex items-center justify-center relative">
                <Timer className="w-7 h-7 text-brand-orange" />
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-brand-orange/10"
                  />
                  <motion.circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={2 * Math.PI * 24}
                    animate={{ 
                      strokeDashoffset: (1 - restTimeRemaining / (totalRestTime || 1)) * (2 * Math.PI * 24) 
                    }}
                    className="text-brand-orange"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Resting</p>
                <p className="text-3xl font-display font-bold text-white tracking-tighter">
                  {Math.floor(restTimeRemaining / 60)}:{(restTimeRemaining % 60).toString().padStart(2, '0')}
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsResting(false)}
              className="px-6 py-3 bg-black/40 text-brand-orange text-xs font-bold rounded-xl border border-white/5 hover:bg-brand-orange hover:text-white transition-all"
            >
              Skip
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exercise Detail Modal */}
      <AnimatePresence>
        {selectedExercise && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col"
          >
            <div className="p-6 pt-12 flex items-center justify-between">
              <h2 className="text-3xl font-display font-bold text-white tracking-tight">{selectedExercise.name}</h2>
              <button onClick={() => setSelectedExercise(null)} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 space-y-10 pb-12 scrollbar-hide">
              {/* Instructions Section */}
              {selectedExercise.instructions && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-brand-orange" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-white">Instructions</h3>
                  </div>
                  <div className="bg-brand-surface rounded-[32px] p-6 border border-white/5">
                    <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">
                      {selectedExercise.instructions}
                    </p>
                  </div>
                </div>
              )}

              {/* Form Details Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                    <Info className="w-5 h-5 text-brand-blue" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-white">Technique & Variations</h3>
                </div>
                {selectedExercise.variations.length > 0 ? (
                  <div className="grid gap-4">
                    {selectedExercise.variations.map(v => (
                      <div key={v.id} className="bg-brand-surface rounded-[32px] p-6 border border-white/5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue/5 rounded-full blur-2xl -mr-8 -mt-8 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <p className="text-sm font-bold text-brand-blue mb-3 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-blue" />
                          {v.name}
                        </p>
                        <p className="text-xs text-gray-400 leading-relaxed">{v.formDetails || 'No specific form details provided.'}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-brand-surface rounded-[32px] p-8 border border-white/5 text-center">
                    <p className="text-xs text-gray-500 italic">No specific variations recorded for this exercise.</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-brand-surface p-6 rounded-[32px] border border-white/5 text-center space-y-3">
                  <Timer className="w-5 h-5 text-brand-orange mx-auto" />
                  <div>
                    <p className="text-xl font-display font-bold text-white">{selectedExercise.restSeconds}s</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Rest</p>
                  </div>
                </div>
                <div className="bg-brand-surface p-6 rounded-[32px] border border-white/5 text-center space-y-3">
                  <Dumbbell className="w-5 h-5 text-brand-orange mx-auto" />
                  <div>
                    <p className="text-xl font-display font-bold text-white">{selectedExercise.sets.length}</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Sets</p>
                  </div>
                </div>
                <div className="bg-brand-surface p-6 rounded-[32px] border border-white/5 text-center space-y-3">
                  <History className="w-5 h-5 text-brand-orange mx-auto" />
                  <div>
                    <p className="text-xl font-display font-bold text-white">{selectedExercise.history.length}</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">History</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-brand-green" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-white">Performance History</h3>
                </div>
                {selectedExercise.history.length > 0 ? (
                  <div className="space-y-4">
                    {selectedExercise.history.map(entry => (
                      <div key={entry.id} className="bg-brand-surface rounded-[32px] p-6 border border-white/5 space-y-5">
                        <div className="flex justify-between items-center">
                          <span className="text-brand-green font-bold text-sm">{entry.date}</span>
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{entry.sets.length} Sets Total</span>
                        </div>
                        <div className="space-y-3">
                          {entry.sets.map((set, i) => (
                            <div key={set.id} className="flex justify-between items-center bg-black/20 p-4 rounded-2xl border border-white/5">
                              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">SET {i + 1}</span>
                              <div className="flex items-center gap-6">
                                <span className="text-sm font-bold text-white">{set.weight}kg x {set.reps}</span>
                                <span className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-2 py-1 rounded-lg">RPE {set.rpe}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-brand-surface rounded-[32px] p-12 border border-white/5 text-center space-y-4">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                      <History className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-xs text-gray-500">No historical data available for this exercise yet. Complete a session to see your progress here.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Routine Library Modal */}
      <AnimatePresence>
        {showRoutineLibrary && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-0 bg-black z-50 flex flex-col"
          >
            <div className="p-6 pt-12 flex items-center justify-between">
              <h2 className="text-3xl font-display font-bold text-white tracking-tight">Routine Library</h2>
              <button onClick={() => setShowRoutineLibrary(false)} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="px-6 mb-8">
              <div className="flex bg-brand-surface p-1.5 rounded-[24px] border border-white/5">
                <button 
                  onClick={() => setLibraryTab('saved')}
                  className={`flex-1 py-3 text-xs font-bold rounded-[18px] transition-all ${
                    libraryTab === 'saved' ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20' : 'text-gray-500'
                  }`}
                >
                  Saved
                </button>
                <button 
                  onClick={() => setLibraryTab('discover')}
                  className={`flex-1 py-3 text-xs font-bold rounded-[18px] transition-all ${
                    libraryTab === 'discover' ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20' : 'text-gray-500'
                  }`}
                >
                  Discover
                </button>
                <button 
                  onClick={() => setLibraryTab('custom')}
                  className={`flex-1 py-3 text-xs font-bold rounded-[18px] transition-all ${
                    libraryTab === 'custom' ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20' : 'text-gray-500'
                  }`}
                >
                  Custom
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-12 scrollbar-hide">
              {libraryTab === 'custom' && (
                <div className="space-y-6">
                  <button 
                    onClick={() => setShowCustomExerciseModal(true)}
                    className="w-full py-6 border-2 border-dashed border-white/10 rounded-[32px] flex flex-col items-center justify-center gap-3 text-gray-500 hover:border-brand-orange hover:text-brand-orange transition-all group"
                  >
                    <PlusCircle className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold uppercase tracking-widest">Create Custom Exercise</span>
                  </button>

                  {userCustomExercises.map(ex => (
                    <div 
                      key={ex.id}
                      className="w-full bg-brand-surface rounded-[32px] p-8 border border-white/5 space-y-4 relative overflow-hidden group"
                    >
                      <div className="flex justify-between items-start relative z-10">
                        <div className="space-y-1">
                          <h3 className="text-xl font-display font-bold text-white">{ex.name}</h3>
                          <p className="text-[10px] text-brand-orange font-bold uppercase tracking-widest">{ex.restSeconds}s Rest</p>
                        </div>
                        <button 
                          onClick={() => addCustomExerciseToWorkout(ex)}
                          className="p-3 bg-brand-orange text-white rounded-2xl shadow-lg shadow-brand-orange/20 hover:scale-110 transition-all active:scale-95"
                        >
                          <PlusCircle className="w-6 h-6" />
                        </button>
                      </div>
                      {ex.instructions && (
                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{ex.instructions}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {libraryTab === 'saved' && (
                savedRoutines.map(routine => (
                  <button 
                    key={routine.id}
                    onClick={() => loadRoutine(routine)}
                    className="w-full text-left bg-brand-surface rounded-[32px] p-8 border border-white/5 space-y-4 hover:bg-brand-surface/80 transition-all active:scale-[0.98]"
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-display font-bold text-white">{routine.name}</h3>
                      <ChevronRight className="w-5 h-5 text-brand-orange" />
                    </div>
                    <p className="text-xs text-brand-orange font-bold uppercase tracking-widest">{routine.exercises.length} Exercises</p>
                    <div className="flex flex-wrap gap-2">
                      {routine.exercises.slice(0, 3).map(ex => (
                        <span key={ex.id} className="px-3 py-1 bg-black/30 rounded-full text-[10px] font-bold text-gray-400 border border-white/5">
                          {ex.name}
                        </span>
                      ))}
                      {routine.exercises.length > 3 && (
                        <span className="text-[10px] font-bold text-gray-500">+{routine.exercises.length - 3} MORE</span>
                      )}
                    </div>
                  </button>
                ))
              )}

              {libraryTab === 'discover' && (
                WORKOUT_LIBRARY.map(routine => (
                  <div 
                    key={routine.id}
                    className="w-full bg-brand-surface rounded-[32px] p-8 border border-white/5 space-y-6 relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl -mr-10 -mt-10" />
                    
                    <div className="flex justify-between items-start relative z-10">
                      <div className="space-y-2">
                        <h3 className="text-xl font-display font-bold text-white">{routine.name}</h3>
                        <p className="text-xs text-gray-500 leading-relaxed max-w-[240px]">{routine.description}</p>
                      </div>
                      <button 
                        onClick={() => loadRoutine(routine as any)}
                        className="p-3 bg-brand-orange text-white rounded-2xl shadow-lg shadow-brand-orange/20 hover:scale-110 transition-all active:scale-95"
                      >
                        <PlusCircle className="w-6 h-6" />
                      </button>
                    </div>

                    <div className="space-y-3 relative z-10">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Pro Tips</p>
                      <ul className="space-y-2">
                        {routine.tips.map((tip, i) => (
                          <li key={i} className="text-[11px] text-gray-400 flex items-start gap-3 leading-relaxed">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-orange mt-1 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 relative z-10">
                      {routine.exercises.map(ex => (
                        <span key={ex.id} className="px-3 py-1 bg-black/30 rounded-full text-[10px] font-bold text-gray-400 border border-white/5">
                          {ex.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Custom Exercise Creation Modal */}
      <AnimatePresence>
        {showCustomExerciseModal && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-6"
          >
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowCustomExerciseModal(false)} />
            <div className="bg-brand-surface w-full max-w-sm rounded-[40px] border border-white/10 p-8 relative z-10 space-y-8">
              <div className="space-y-2">
                <h3 className="text-2xl font-display font-bold text-white tracking-tight">New Exercise</h3>
                <p className="text-xs text-gray-500">Define your custom performance protocol.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Exercise Name</label>
                  <input 
                    value={customExerciseForm.name}
                    onChange={(e) => setCustomExerciseForm({...customExerciseForm, name: e.target.value})}
                    placeholder="e.g. Weighted Pullups"
                    className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Default Rest (Seconds)</label>
                  <input 
                    type="number"
                    value={customExerciseForm.restSeconds}
                    onChange={(e) => setCustomExerciseForm({...customExerciseForm, restSeconds: Number(e.target.value)})}
                    className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Instructions / Form Notes</label>
                  <textarea 
                    value={customExerciseForm.instructions}
                    onChange={(e) => setCustomExerciseForm({...customExerciseForm, instructions: e.target.value})}
                    placeholder="Grip width, tempo, cues..."
                    className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white text-sm outline-none focus:border-brand-orange transition-all min-h-[100px] resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowCustomExerciseModal(false)}
                  className="flex-1 py-4 bg-white/5 text-gray-400 font-bold rounded-2xl hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveCustomExercise}
                  className="flex-1 py-4 bg-brand-orange text-white font-bold rounded-2xl shadow-xl shadow-brand-orange/20 active:scale-95 transition-all"
                >
                  Save
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
