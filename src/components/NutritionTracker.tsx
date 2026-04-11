import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Plus, Utensils, Flame } from 'lucide-react';

export default function NutritionTracker({ onBack }: { onBack: () => void }) {
  const meals = [
    { id: 1, name: 'Breakfast', food: 'Oatmeal & Whey Protein', cals: 450, p: 45, c: 50, f: 8 },
    { id: 2, name: 'Lunch', food: 'Chicken Breast & Rice', cals: 650, p: 55, c: 80, f: 12 },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="absolute inset-0 z-40 bg-gray-50 dark:bg-brand-dark flex flex-col"
    >
      <header className="px-6 pt-12 pb-4 flex items-center justify-between border-b border-gray-200 dark:border-white/5">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 rounded-full bg-white dark:bg-brand-surface flex items-center justify-center shadow-sm dark:shadow-none">
            <ChevronLeft className="w-5 h-5 text-gray-900 dark:text-white" />
          </button>
          <h1 className="text-xl font-display font-bold text-gray-900 dark:text-white">Nutrition</h1>
        </div>
        <button className="w-10 h-10 rounded-full bg-brand-orange flex items-center justify-center text-white shadow-sm dark:shadow-none">
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        
        {/* Daily Summary */}
        <div className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Calories</h2>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-display font-bold text-gray-900 dark:text-white">1,100</span>
                <span className="text-gray-500">/ 2,400</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-brand-orange/10 flex items-center justify-center">
              <Flame className="w-6 h-6 text-brand-orange" />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-300">Protein (100/180g)</span>
                <span className="text-brand-blue font-medium">80g left</span>
              </div>
              <div className="h-2 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
                <div className="h-full bg-brand-blue w-[55%] rounded-full" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-300">Carbs (130/250g)</span>
                <span className="text-brand-orange font-medium">120g left</span>
              </div>
              <div className="h-2 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
                <div className="h-full bg-brand-orange w-[52%] rounded-full" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-300">Fats (20/65g)</span>
                <span className="text-yellow-500 font-medium">45g left</span>
              </div>
              <div className="h-2 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 w-[30%] rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Meal Log */}
        <div>
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Today's Log</h2>
          <div className="space-y-3">
            {meals.map(meal => (
              <div key={meal.id} className="bg-white dark:bg-brand-surface p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex items-center gap-4 shadow-sm dark:shadow-none">
                <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-black/50 flex items-center justify-center shrink-0">
                  <Utensils className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-gray-900 dark:text-white">{meal.name}</h3>
                    <span className="text-brand-orange font-medium text-sm">{meal.cals} kcal</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{meal.food}</p>
                  <div className="flex gap-3 mt-2 text-xs text-gray-500">
                    <span>P: {meal.p}g</span>
                    <span>C: {meal.c}g</span>
                    <span>F: {meal.f}g</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
