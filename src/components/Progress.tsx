import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  Calendar as CalendarIcon, 
  TrendingDown, 
  ScanLine,
  Activity,
  Target,
  ArrowUpRight,
  Info
} from 'lucide-react';
import { 
  ComposedChart, 
  Line, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export default function Progress({ onBack }: { onBack: () => void }) {
  const { user, profile } = useAuth();
  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const workoutsRef = collection(db, 'users', user.uid, 'workouts');
    const q = query(workoutsRef, orderBy('date', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const workouts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setWorkoutHistory(workouts);

      // Transform for chart
      const transformed = workouts.map((w: any) => ({
        date: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        volume: w.totalVolume,
        exercises: w.exercises.length
      }));
      setChartData(transformed);
    });

    return () => unsubscribe();
  }, [user]);

  // Mock adherence data for the last 28 days
  const adherence = Array.from({ length: 28 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (27 - i));
    const dateStr = date.toISOString().split('T')[0];
    const completed = workoutHistory.some(w => w.date.startsWith(dateStr));
    return { day: i + 1, completed };
  });

  const totalVolume = workoutHistory.reduce((acc, w) => acc + (w.totalVolume || 0), 0);
  const avgVolume = workoutHistory.length > 0 ? totalVolume / workoutHistory.length : 0;
  const adherenceRate = Math.round((adherence.filter(d => d.completed).length / 28) * 100);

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
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Analytics</h1>
        </div>
        <button className="p-2 text-gray-400 hover:text-white transition-colors">
          <Info className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32 scrollbar-hide">
        
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-brand-surface rounded-[32px] p-6 border border-white/5 shadow-2xl"
          >
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Current BF%</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold text-white">{profile?.dxaBodyFat || '--'}</span>
              <span className="text-xs text-gray-500">%</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-brand-green font-bold bg-brand-green/10 w-fit px-2 py-0.5 rounded-full">
              <TrendingDown className="w-3 h-3" />
              Baseline
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-brand-surface rounded-[32px] p-6 border border-white/5 shadow-2xl"
          >
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Avg Volume</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold text-white">{Math.round(avgVolume)}</span>
              <span className="text-xs text-gray-500">kg</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-brand-blue font-bold bg-brand-blue/10 w-fit px-2 py-0.5 rounded-full">
              <ArrowUpRight className="w-3 h-3" />
              Optimal
            </div>
          </motion.div>
        </div>

        {/* Volume Trends Chart */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <Activity className="w-3 h-3 text-brand-blue" />
                Volume Trend
              </h2>
              <p className="text-[10px] text-gray-500 mt-1 font-medium">Total workload per session</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-brand-blue" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">Volume</span>
            </div>
          </div>

          <div className="h-64 w-full -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#666', fontWeight: 'bold' }}
                />
                <YAxis 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#666', fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #ffffff10', borderRadius: '24px', padding: '12px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                  labelStyle={{ color: '#666', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="volume" stroke="none" fill="#0A84FF" fillOpacity={0.1} />
                <Line 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="#0A84FF" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#0A84FF', strokeWidth: 3, stroke: '#121212' }} 
                  activeDot={{ r: 8, fill: '#fff', stroke: '#0A84FF', strokeWidth: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Scan Comparison */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <ScanLine className="w-3 h-3 text-purple-400" />
              Visual Progress
            </h2>
            <button className="text-brand-orange text-[10px] font-bold uppercase tracking-widest bg-brand-orange/10 px-3 py-1.5 rounded-full">Compare</button>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="w-full aspect-[3/4] bg-black/40 rounded-[24px] border border-white/5 overflow-hidden relative group">
                <img 
                  src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=400&auto=format&fit=crop" 
                  alt="Jan 1" 
                  className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-center pb-4">
                  <span className="text-xs font-bold text-white uppercase tracking-widest">Jan 1 • 16.5%</span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="w-full aspect-[3/4] bg-black/40 rounded-[24px] border border-white/5 overflow-hidden relative group">
                <img 
                  src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=400&auto=format&fit=crop" 
                  alt="Mar 1" 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-green/40 via-transparent to-transparent flex items-end justify-center pb-4">
                  <span className="text-xs font-bold text-brand-green uppercase tracking-widest">Mar 1 • 14.2%</span>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 28-Day Adherence Calendar */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl"
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Target className="w-3 h-3 text-brand-orange" />
              Protocol Adherence
            </h2>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-display font-bold text-white">{adherenceRate}</span>
              <span className="text-xs text-gray-500">%</span>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-3">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <div key={i} className="text-center text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-2">{d}</div>
            ))}
            {adherence.map((day, i) => (
              <motion.div 
                key={i} 
                whileHover={{ scale: 1.1 }}
                className={`aspect-square rounded-xl flex items-center justify-center text-[10px] font-bold transition-all
                  ${day.completed 
                    ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20' 
                    : 'bg-black/40 text-gray-700 border border-white/5'}
                `}
              >
                {day.day}
              </motion.div>
            ))}
          </div>
        </motion.section>

      </div>
    </motion.div>
  );
}
