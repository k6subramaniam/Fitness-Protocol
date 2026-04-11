import React from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  Dumbbell, 
  Utensils, 
  ScanLine, 
  MessageSquare,
  ChevronRight,
  TrendingDown,
  Info,
  Clock,
  Calendar
} from 'lucide-react';

export default function Dashboard({ navigate }: { navigate: (view: string) => void }) {
  const recentWorkouts = [
    { id: 1, type: 'Hypertrophy: Push', duration: '45m', date: 'Today' },
    { id: 2, type: 'Zone 2 Cardio', duration: '30m', date: 'Yesterday' },
    { id: 3, type: 'Hypertrophy: Legs', duration: '55m', date: '2 days ago' },
  ];

  return (
    <div className="flex-1 overflow-y-auto h-full scrollbar-hide px-6 pb-32 pt-12">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-gray-900 dark:text-white">Fitness Protocol</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Good morning, Kumar</p>
        </div>
        <button onClick={() => navigate('settings')} className="w-10 h-10 rounded-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 flex items-center justify-center overflow-hidden shadow-sm dark:shadow-none">
          <img src="https://picsum.photos/seed/kumar/100/100" alt="Profile" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-80" />
        </button>
      </header>

      <div className="space-y-6">
        {/* Readiness HUD */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 relative overflow-hidden shadow-sm dark:shadow-none"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/10 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-green" />
              Readiness HUD
            </h2>
            <Info className="w-4 h-4 text-gray-400 dark:text-gray-500" />
          </div>
          
          <div className="flex items-end gap-4">
            <div className="text-6xl font-display font-bold text-gray-900 dark:text-white tracking-tighter">84</div>
            <div className="pb-2">
              <div className="text-brand-green font-medium text-sm">Optimal</div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">HRV: 62ms • Sleep: 7h 42m</div>
            </div>
          </div>
          
          <div className="mt-6 h-2 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '84%' }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-brand-green/50 to-brand-green rounded-full"
            />
          </div>
        </motion.section>

        {/* Today's Workout */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-sm dark:shadow-none"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-brand-orange" />
              Today's Workout
            </h2>
            <button className="text-brand-orange text-sm font-medium">Start</button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white">Hypertrophy: Push</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">5 exercises • 45 mins</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-brand-orange/10 flex items-center justify-center">
              <ChevronRight className="w-6 h-6 text-brand-orange" />
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-2 gap-4">
          {/* Macro Summary */}
          <motion.section 
            onClick={() => navigate('nutrition')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-brand-surface rounded-3xl p-5 border border-gray-200 dark:border-white/5 cursor-pointer hover:bg-gray-50 dark:hover:bg-brand-surface/80 transition-colors shadow-sm dark:shadow-none"
          >
            <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-3">
              <Utensils className="w-3.5 h-3.5 text-brand-blue" />
              Macros
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-300">Protein</span>
                  <span className="font-medium text-gray-900 dark:text-white">120/180g</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-blue w-[66%] rounded-full" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-300">Carbs</span>
                  <span className="font-medium text-gray-900 dark:text-white">150/250g</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-orange w-[60%] rounded-full" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-300">Fats</span>
                  <span className="font-medium text-gray-900 dark:text-white">45/65g</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-500 w-[70%] rounded-full" />
                </div>
              </div>
            </div>
          </motion.section>

          {/* Last Scan Summary */}
          <motion.section 
            onClick={() => navigate('progress')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-brand-surface rounded-3xl p-5 border border-gray-200 dark:border-white/5 flex flex-col justify-between relative overflow-hidden cursor-pointer hover:bg-gray-50 dark:hover:bg-brand-surface/80 transition-colors shadow-sm dark:shadow-none"
          >
            <div className="absolute -bottom-4 -right-4 opacity-10">
              <ScanLine className="w-24 h-24 text-gray-900 dark:text-white" />
            </div>
            <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-2">
              <ScanLine className="w-3.5 h-3.5 text-purple-400" />
              Last Scan
            </h2>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-display font-bold text-gray-900 dark:text-white">14.2</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">% BF</span>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                CI: ±1.2% <span className="inline-block w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600 mx-1" /> Grade A
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-brand-green font-medium bg-brand-green/10 w-fit px-2 py-1 rounded-md">
              <TrendingDown className="w-3 h-3" />
              -0.4% this month
            </div>
          </motion.section>
        </div>

        {/* Workout History */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-sm dark:shadow-none"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              Workout History
            </h2>
            <button className="text-brand-orange text-sm font-medium">View All</button>
          </div>
          
          <div className="space-y-4">
            {recentWorkouts.map((workout) => (
              <div key={workout.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-black/30 rounded-2xl border border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-orange/10 flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-brand-orange" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-900 dark:text-white">{workout.type}</p>
                    <p className="text-xs text-gray-500">{workout.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                  <Clock className="w-3.5 h-3.5" />
                  {workout.duration}
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
