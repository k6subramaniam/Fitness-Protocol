import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Plus, 
  Utensils, 
  Flame,
  Search,
  Camera,
  ChevronRight,
  Info,
  Clock,
  Target,
  X,
  Save
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy, doc, updateDoc } from 'firebase/firestore';
import { GoogleGenAI, Type } from "@google/genai";
import { Sparkles } from 'lucide-react';

export default function NutritionTracker({ onBack }: { onBack: () => void }) {
  const { user, profile } = useAuth();
  const [meals, setMeals] = useState<any[]>([]);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [isSavingGoals, setIsSavingGoals] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const [macroGoals, setMacroGoals] = useState({
    cals: profile?.preferences?.nutritionGoals?.cals || 2400,
    p: profile?.preferences?.nutritionGoals?.p || 180,
    c: profile?.preferences?.nutritionGoals?.c || 250,
    f: profile?.preferences?.nutritionGoals?.f || 65
  });

  const [selectedDietPlan, setSelectedDietPlan] = useState(profile?.dietPlan || 'Standard');

  const dietPlans = [
    "None",
    "Standard", 
    "Paleo", 
    "Keto (Standard)", 
    "Keto (Cyclical)", 
    "Keto (Targeted)", 
    "Carb Cycling", 
    "Intermittent Fasting", 
    "Vegan", 
    "Carnivore"
  ];

  const dietMetadata: Record<string, { desc: string, tags: string[], color: string }> = {
    "Standard": { desc: "Balanced 40/30/30 split. Ideal for general performance and sustainability.", tags: ["Balanced", "Flexible"], color: "blue" },
    "Paleo": { desc: "Focus on whole, unprocessed foods. High protein and fiber.", tags: ["Whole Foods", "Anti-Inflammatory"], color: "green" },
    "Keto (Standard)": { desc: "Very low carb, high fat. Shifts body to burning ketones for fuel.", tags: ["Fat Loss", "Mental Clarity"], color: "purple" },
    "Keto (Cyclical)": { desc: "5 days Keto, 2 days high carb. Best for high-intensity athletes.", tags: ["Performance", "Advanced"], color: "indigo" },
    "Keto (Targeted)": { desc: "Keto with small carb doses around workouts.", tags: ["Athletic", "Specific"], color: "pink" },
    "Carb Cycling": { desc: "Alternating high and low carb days to optimize metabolism.", tags: ["Metabolic", "Shredding"], color: "orange" },
    "Intermittent Fasting": { desc: "Timed eating windows (e.g. 16:8) to improve insulin sensitivity.", tags: ["Longevity", "Simplicity"], color: "yellow" },
    "Vegan": { desc: "Plant-based protocol. Requires careful macro balancing.", tags: ["Plant-Based", "Ethical"], color: "emerald" },
    "Carnivore": { desc: "Zero carb, animal-based protocol. Extreme elimination diet.", tags: ["Elimination", "High Protein"], color: "red" },
    "None": { desc: "No specific dietary protocol followed.", tags: ["Unrestricted"], color: "gray" }
  };

  const colorMap: Record<string, string> = {
    blue: 'text-blue-500 bg-blue-500/10',
    green: 'text-green-500 bg-green-500/10',
    purple: 'text-purple-500 bg-purple-500/10',
    indigo: 'text-indigo-500 bg-indigo-500/10',
    pink: 'text-pink-500 bg-pink-500/10',
    orange: 'text-orange-500 bg-orange-500/10',
    yellow: 'text-yellow-500 bg-yellow-500/10',
    emerald: 'text-emerald-500 bg-emerald-500/10',
    red: 'text-red-500 bg-red-500/10',
    gray: 'text-gray-500 bg-gray-500/10'
  };

  const [aiRecommendedDiet, setAiRecommendedDiet] = useState<string | null>(null);
  const [weeklyAverages, setWeeklyAverages] = useState({ cals: 0, p: 0, c: 0, f: 0 });

  useEffect(() => {
    if (meals.length === 0) return;

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const last7DaysMeals = meals.filter(m => {
      const mealDate = new Date(m.createdAt);
      return mealDate >= sevenDaysAgo;
    });

    if (last7DaysMeals.length === 0) {
      setWeeklyAverages({ cals: 0, p: 0, c: 0, f: 0 });
      return;
    }

    // Group meals by day to get daily totals first, then average those totals
    const dailyTotals: Record<string, { cals: number, p: number, c: number, f: number }> = {};
    
    last7DaysMeals.forEach(m => {
      const dateKey = new Date(m.createdAt).toLocaleDateString();
      if (!dailyTotals[dateKey]) {
        dailyTotals[dateKey] = { cals: 0, p: 0, c: 0, f: 0 };
      }
      dailyTotals[dateKey].cals += m.cals || 0;
      dailyTotals[dateKey].p += m.p || 0;
      dailyTotals[dateKey].c += m.c || 0;
      dailyTotals[dateKey].f += m.f || 0;
    });

    const daysCount = Object.keys(dailyTotals).length;
    const totals = Object.values(dailyTotals).reduce((acc, day) => ({
      cals: acc.cals + day.cals,
      p: acc.p + day.p,
      c: acc.c + day.c,
      f: acc.f + day.f
    }), { cals: 0, p: 0, c: 0, f: 0 });

    setWeeklyAverages({
      cals: Math.round(totals.cals / daysCount),
      p: Math.round(totals.p / daysCount),
      c: Math.round(totals.c / daysCount),
      f: Math.round(totals.f / daysCount)
    });
  }, [meals]);

  useEffect(() => {
    if (profile?.preferences?.nutritionGoals) {
      setMacroGoals(profile.preferences.nutritionGoals);
    }
    if (profile?.dietPlan) {
      setSelectedDietPlan(profile.dietPlan);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;

    const mealsRef = collection(db, 'users', user.uid, 'meals');
    const q = query(mealsRef, orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mealsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMeals(mealsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, mealsRef.path);
    });

    return () => unsubscribe();
  }, [user]);

  const totalCals = meals.reduce((acc, m) => acc + (m.cals || 0), 0);
  const totalP = meals.reduce((acc, m) => acc + (m.p || 0), 0);
  const totalC = meals.reduce((acc, m) => acc + (m.c || 0), 0);
  const totalF = meals.reduce((acc, m) => acc + (m.f || 0), 0);

  const targetCals = macroGoals.cals;
  const targetP = macroGoals.p;
  const targetC = macroGoals.c;
  const targetF = macroGoals.f;

  const handleUpdateGoals = async () => {
    if (!user) return;
    setIsSavingGoals(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        'preferences.nutritionGoals': macroGoals,
        'dietPlan': selectedDietPlan
      });
      setShowGoalsModal(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsSavingGoals(false);
    }
  };

  const generateAINutrition = async () => {
    if (!profile) return;
    setIsGeneratingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Generate a tailored nutrition plan for a user with the following profile:
          Age: ${profile.age}
          Sex: ${profile.sex}
          Weight: ${profile.weight}kg
          Height: ${profile.height}cm
          Goal: ${profile.goal}
          
          Provide:
          - Recommended Diet Plan (one of: Standard, Paleo, Keto (Standard), Keto (Cyclical), Keto (Targeted), Carb Cycling, Intermittent Fasting, Vegan, Carnivore)
          - Daily Calories (kcal)
          - Protein (g)
          - Carbs (g)
          - Fat (g)
          
          Return ONLY a JSON object matching this structure:
          {
            "dietPlan": "...",
            "cals": 2500,
            "p": 180,
            "c": 250,
            "f": 70
          }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dietPlan: { type: Type.STRING },
              cals: { type: Type.INTEGER },
              p: { type: Type.INTEGER },
              c: { type: Type.INTEGER },
              f: { type: Type.INTEGER }
            },
            required: ["dietPlan", "cals", "p", "c", "f"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setAiRecommendedDiet(data.dietPlan);
      setMacroGoals({
        cals: data.cals,
        p: data.p,
        c: data.c,
        f: data.f
      });
      setSelectedDietPlan(data.dietPlan);
      
      // Save to Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        'preferences.nutritionGoals': {
          cals: data.cals,
          p: data.p,
          c: data.c,
          f: data.f
        },
        'dietPlan': data.dietPlan
      });
      
    } catch (error) {
      console.error("AI Nutrition Generation Error:", error);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleAddMeal = async () => {
    if (!user) return;
    
    // Mock adding a meal for now, but it would normally be a form
    const mealsRef = collection(db, 'users', user.uid, 'meals');
    try {
      await addDoc(mealsRef, {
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
      handleFirestoreError(error, OperationType.CREATE, mealsRef.path);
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
          <button 
            onClick={generateAINutrition}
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
          <button 
            onClick={() => setShowGoalsModal(true)}
            className="p-2 text-gray-400 hover:text-brand-orange transition-colors"
          >
            <Target className="w-5 h-5" />
          </button>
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
        
        {/* Weekly Summary Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-brand-surface rounded-[32px] p-6 border border-white/5 relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-brand-blue" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Weekly Average</h3>
                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest">Last 7 Days</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-lg font-display font-bold text-white">{weeklyAverages.cals}</p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Cals</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-display font-bold text-brand-blue">{weeklyAverages.p}g</p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Protein</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-display font-bold text-brand-orange">{weeklyAverages.c}g</p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Carbs</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-display font-bold text-yellow-500">{weeklyAverages.f}g</p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Fats</p>
            </div>
          </div>
        </motion.section>

        {/* Daily Summary Card */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => setShowGoalsModal(true)}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden cursor-pointer group"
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
            <div className="w-14 h-14 rounded-2xl bg-brand-orange/10 flex items-center justify-center group-hover:bg-brand-orange/20 transition-colors">
              <Target className="w-6 h-6 text-brand-orange" />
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

        {/* Protocol Insights */}
        {selectedDietPlan !== 'None' && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-brand-surface rounded-[32px] p-6 border border-white/5 relative overflow-hidden"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[dietMetadata[selectedDietPlan]?.color || 'gray']}`}>
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{selectedDietPlan} Protocol</h3>
                <p className="text-[10px] text-gray-500 font-medium">Active Strategy</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              {dietMetadata[selectedDietPlan]?.desc}
            </p>
            <div className="flex gap-2">
              {dietMetadata[selectedDietPlan]?.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-white/5 rounded-lg text-[8px] font-bold text-gray-500 uppercase tracking-widest border border-white/5">
                  {tag}
                </span>
              ))}
            </div>
          </motion.section>
        )}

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

      {/* Macro Goals Modal */}
      <AnimatePresence>
        {showGoalsModal && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col"
          >
            <header className="px-6 pt-12 pb-6 flex items-center justify-between border-b border-white/5">
              <h2 className="text-2xl font-display font-bold text-white tracking-tight">Set Macro Goals</h2>
              <button onClick={() => setShowGoalsModal(false)} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              <div className="bg-brand-orange/10 border border-brand-orange/20 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">AI Protocol Optimization</h3>
                    <p className="text-[10px] text-brand-orange font-bold uppercase tracking-widest">Personalized Strategy</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Let Protocol AI analyze your profile and goals to generate the optimal macronutrient split and dietary protocol for your current phase.
                </p>
                <button 
                  onClick={generateAINutrition}
                  disabled={isGeneratingAI}
                  className="w-full py-3 bg-brand-orange text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-orange/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isGeneratingAI ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate AI Protocol
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Diet Plan</label>
                  <div className="grid grid-cols-2 gap-2">
                    {dietPlans.map(plan => (
                      <button
                        key={plan}
                        onClick={() => setSelectedDietPlan(plan)}
                        className={`p-3 rounded-xl text-[10px] font-bold border transition-all relative overflow-hidden ${
                          selectedDietPlan === plan 
                            ? 'bg-brand-orange border-brand-orange text-white' 
                            : 'bg-brand-surface border-white/5 text-gray-400 hover:border-white/20'
                        }`}
                      >
                        {plan}
                        {aiRecommendedDiet === plan && (
                          <div className="absolute top-0 right-0 bg-brand-green text-white text-[6px] px-1.5 py-0.5 rounded-bl-lg font-black uppercase tracking-tighter">
                            AI Choice
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedDietPlan !== 'None' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 bg-white/5 rounded-2xl border border-white/5"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-3 h-3 text-brand-orange" />
                      <span className="text-[10px] font-bold text-white uppercase tracking-widest">Protocol Insight</span>
                    </div>
                    <p className="text-[10px] text-gray-400 leading-relaxed">
                      {dietMetadata[selectedDietPlan]?.desc}
                    </p>
                  </motion.div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Daily Calories (kcal)</label>
                  <input 
                    type="number"
                    value={macroGoals.cals}
                    onChange={(e) => setMacroGoals({...macroGoals, cals: Number(e.target.value)})}
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Protein (g)</label>
                    <input 
                      type="number"
                      value={macroGoals.p}
                      onChange={(e) => setMacroGoals({...macroGoals, p: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Carbs (g)</label>
                    <input 
                      type="number"
                      value={macroGoals.c}
                      onChange={(e) => setMacroGoals({...macroGoals, c: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Fats (g)</label>
                    <input 
                      type="number"
                      value={macroGoals.f}
                      onChange={(e) => setMacroGoals({...macroGoals, f: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5">
              <button 
                onClick={handleUpdateGoals}
                disabled={isSavingGoals}
                className="w-full py-5 bg-brand-orange text-white font-display font-bold text-lg rounded-2xl shadow-2xl shadow-brand-orange/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSavingGoals ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Macro Goals
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
