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
  Activity
} from 'lucide-react';

import { WORKOUT_LIBRARY, Routine as LibraryRoutine } from '../data/workoutLibrary';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, orderBy, onSnapshot, doc, setDoc } from 'firebase/firestore';

interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe: number;
  isCompleted: boolean;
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
  const [libraryTab, setLibraryTab] = useState<'saved' | 'discover'>('saved');
  const [isResting, setIsResting] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  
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

  const toggleSet = (exIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    const set = newExercises[exIndex].sets[setIndex];
    const wasCompleted = set.isCompleted;
    set.isCompleted = !wasCompleted;
    
    if (!wasCompleted) {
      setRestTimeRemaining(newExercises[exIndex].restSeconds);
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

  const saveAsRoutine = async () => {
    if (!user) return;
    const name = `Custom Routine ${savedRoutines.length + 1}`;
    const routineExercises = exercises.map(ex => ({
      ...ex,
      sets: ex.sets.map(s => ({ ...s, isCompleted: false }))
    }));
    
    try {
      await addDoc(collection(db, 'users', user.uid, 'routines'), {
        name,
        exercises: routineExercises,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error saving routine:", error);
    }
  };

  const finishWorkout = async () => {
    if (!user) return;
    
    try {
      await addDoc(collection(db, 'users', user.uid, 'workouts'), {
        uid: user.uid,
        date: new Date().toISOString(),
        exercises: exercises.filter(ex => ex.sets.some(s => s.isCompleted)),
        totalVolume,
        durationSeconds: 0 // Could track this if needed
      });
      setIsCompleted(true);
    } catch (error) {
      console.error("Error finishing workout:", error);
    }
  };

  const loadRoutine = (routine: Routine) => {
    setExercises(routine.exercises);
    setShowRoutineLibrary(false);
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
            onClick={() => setShowRoutineLibrary(true)}
            className="text-[10px] font-bold text-brand-orange flex items-center gap-1.5 mx-auto mt-1 bg-brand-orange/10 px-2 py-0.5 rounded-full"
          >
            <Folder className="w-3 h-3" />
            Library
          </button>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Volume</span>
          <span className="text-sm font-mono font-bold text-brand-orange">{totalVolume}kg</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-32 pt-6 space-y-8 scrollbar-hide">
        {exercises.map((ex, exIndex) => (
          <motion.section 
            key={ex.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-brand-surface rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/20"
          >
            {/* Exercise Header with Image */}
            <div className="relative h-44 w-full">
              <img 
                src={`https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop&sig=${ex.id}`}
                alt={ex.name}
                className="w-full h-full object-cover opacity-60"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-brand-surface/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
                <div>
                  <h3 className="text-xl font-display font-bold text-white tracking-tight">{ex.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Timer className="w-3 h-3 text-brand-orange" />
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{ex.restSeconds}s Rest</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedExercise(ex)}
                  className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-gray-400 hover:text-white transition-all active:scale-95"
                >
                  <Info className="w-5 h-5" />
                </button>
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
                    className={`grid grid-cols-4 gap-4 items-center p-3 rounded-2xl transition-all duration-300 ${
                      set.isCompleted ? 'bg-brand-green/10 border border-brand-green/20' : 'bg-black/20 border border-white/5'
                    }`}
                  >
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
                    <button 
                      onClick={() => toggleSet(exIndex, setIndex)}
                      className={`flex justify-center transition-all active:scale-90 ${
                        set.isCompleted ? 'text-brand-green' : 'text-gray-600'
                      }`}
                    >
                      {set.isCompleted ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
                    </button>
                  </div>
                ))}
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
                    <div key={v.id} className="bg-black/30 rounded-2xl p-4 border border-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <input 
                          value={v.name}
                          onChange={(e) => updateVariation(exIndex, vIndex, 'name', e.target.value)}
                          className="bg-transparent text-sm font-bold text-brand-orange outline-none w-full"
                        />
                        <button onClick={() => removeVariation(exIndex, vIndex)} className="text-red-500/30 hover:text-red-500 transition-colors">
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
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="absolute inset-0 border-2 border-brand-orange/20 rounded-2xl border-t-brand-orange"
                />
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
            
            <div className="flex-1 overflow-y-auto px-6 space-y-8 pb-12 scrollbar-hide">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-brand-surface p-5 rounded-[32px] border border-white/5 text-center space-y-2">
                  <Timer className="w-5 h-5 text-brand-orange mx-auto" />
                  <p className="text-xl font-display font-bold text-white">{selectedExercise.restSeconds}s</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Rest</p>
                </div>
                <div className="bg-brand-surface p-5 rounded-[32px] border border-white/5 text-center space-y-2">
                  <Dumbbell className="w-5 h-5 text-brand-orange mx-auto" />
                  <p className="text-xl font-display font-bold text-white">{selectedExercise.sets.length}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Sets</p>
                </div>
                <div className="bg-brand-surface p-5 rounded-[32px] border border-white/5 text-center space-y-2">
                  <History className="w-5 h-5 text-brand-orange mx-auto" />
                  <p className="text-xl font-display font-bold text-white">{selectedExercise.history.length}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">History</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-brand-orange" />
                  <h3 className="text-xl font-display font-bold text-white">Performance History</h3>
                </div>
                {selectedExercise.history.map(entry => (
                  <div key={entry.id} className="bg-brand-surface rounded-[32px] p-6 border border-white/5 space-y-5">
                    <div className="flex justify-between items-center">
                      <span className="text-brand-orange font-bold text-sm">{entry.date}</span>
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{entry.sets.length} Sets Total</span>
                    </div>
                    <div className="space-y-3">
                      {entry.sets.map((set, i) => (
                        <div key={set.id} className="flex justify-between items-center bg-black/20 p-3 rounded-2xl border border-white/5">
                          <span className="text-xs font-bold text-gray-500">SET {i + 1}</span>
                          <div className="flex items-center gap-6">
                            <span className="text-sm font-bold text-white">{set.weight}kg x {set.reps}</span>
                            <span className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-2 py-0.5 rounded-md">RPE {set.rpe}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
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
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-12 scrollbar-hide">
              {libraryTab === 'saved' ? (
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
              ) : (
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
    </div>
  );
}
