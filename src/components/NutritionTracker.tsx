import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  Plus, 
  Utensils, 
  Flame,
  Search,
  Camera,
  ChevronRight,
  Info,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';

export default function NutritionTracker({ onBack }: { onBack: () => void }) {
  const { user, profile } = useAuth();
  const [meals, setMeals] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const mealsRef = collection(db, 'users', user.uid, 'meals');
    const q = query(mealsRef, orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mealsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMeals(mealsData);
    });

    return () => unsubscribe();
  }, [user]);

  const totalCals = meals.reduce((acc, m) => acc + (m.cals || 0), 0);
  const totalP = meals.reduce((acc, m) => acc + (m.p || 0), 0);
  const totalC = meals.reduce((acc, m) => acc + (m.c || 0), 0);
  const totalF = meals.reduce((acc, m) => acc + (m.f || 0), 0);

  const targetCals = 2400;
  const targetP = 180;
  const targetC = 250;
  const targetF = 65;

  const handleAddMeal = async () => {
    if (!user) return;
    
    // Mock adding a meal for now, but it would normally be a form
    try {
      await addDoc(collection(db, 'users', user.uid, 'meals'), {
        name: 'New Meal',
        food: 'Custom Entry',
        cals: 500,
        p: 30,
        c: 60,
        f: 15,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error adding meal:", error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="absolute inset-0 z-40 bg-black flex flex-col"
    >
      <header className="px-6 pt-12 pb-6 flex items-center justify-between sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-white/5">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Nutrition</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <button 
            onClick={handleAddMeal}
            className="w-10 h-10 rounded-2xl bg-brand-orange flex items-center justify-center text-white shadow-lg shadow-brand-orange/20"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32 scrollbar-hide">
        
        {/* Daily Summary Card */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
                <Flame className="w-3 h-3 text-brand-orange" />
                Daily Energy
              </h2>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-display font-bold text-white tracking-tighter">
                  {totalCals.toLocaleString()}
                </span>
                <span className="text-sm text-gray-500 font-bold uppercase tracking-widest">/ {targetCals} kcal</span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-brand-orange/10 flex items-center justify-center">
              <Camera className="w-6 h-6 text-brand-orange" />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2">
                <span className="text-gray-500">Protein</span>
                <span className="text-brand-blue">{totalP}g / {targetP}g</span>
              </div>
              <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((totalP / targetP) * 100, 100)}%` }}
                  className="h-full bg-brand-blue rounded-full"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2">
                <span className="text-gray-500">Carbs</span>
                <span className="text-brand-orange">{totalC}g / {targetC}g</span>
              </div>
              <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((totalC / targetC) * 100, 100)}%` }}
                  className="h-full bg-brand-orange rounded-full"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2">
                <span className="text-gray-500">Fats</span>
                <span className="text-yellow-500">{totalF}g / {targetF}g</span>
              </div>
              <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((totalF / targetF) * 100, 100)}%` }}
                  className="h-full bg-yellow-500 rounded-full"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Meal Log */}
        <div className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Today's Log</h2>
            <button className="text-brand-orange text-xs font-bold">View History</button>
          </div>

          <div className="space-y-4">
            {meals.map((meal, index) => (
              <motion.div 
                key={meal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-brand-surface rounded-[32px] overflow-hidden border border-white/5 shadow-2xl group"
              >
                <div className="relative h-32 w-full">
                  <img 
                    src={meal.image} 
                    alt={meal.name} 
                    className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-brand-surface/40 to-transparent" />
                  <div className="absolute top-4 right-4">
                    <div className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-brand-orange" />
                      {meal.time}
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-6">
                    <h3 className="text-xl font-display font-bold text-white tracking-tight">{meal.name}</h3>
                    <p className="text-xs text-gray-400 font-medium">{meal.food}</p>
                  </div>
                </div>

                <div className="p-6 flex items-center justify-between">
                  <div className="flex gap-6">
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">P</p>
                      <p className="text-sm font-bold text-white">{meal.p}g</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">C</p>
                      <p className="text-sm font-bold text-white">{meal.c}g</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">F</p>
                      <p className="text-sm font-bold text-white">{meal.f}g</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-display font-bold text-brand-orange">{meal.cals}</p>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Calories</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Quick Add Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 rounded-[32px] p-8 border border-white/5 border-dashed text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto">
            <Utensils className="w-8 h-8 text-gray-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Missing a meal?</h3>
            <p className="text-sm text-gray-500 mt-1">Quickly log your snacks or water intake.</p>
          </div>
          <button className="px-8 py-3 bg-white/10 text-white text-xs font-bold rounded-2xl hover:bg-white/20 transition-all">
            Quick Log
          </button>
        </motion.div>

      </div>
    </motion.div>
  );
}
