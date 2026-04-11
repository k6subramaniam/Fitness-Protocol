import React from 'react';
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

export default function Progress({ onBack }: { onBack: () => void }) {
  // Mock data for Body Fat % with Confidence Intervals
  const data = [
    { date: 'Jan 1', bf: 16.5, ci: [15.1, 17.9] },
    { date: 'Jan 15', bf: 16.0, ci: [14.8, 17.2] },
    { date: 'Feb 1', bf: 15.4, ci: [14.2, 16.6] },
    { date: 'Feb 15', bf: 14.8, ci: [13.7, 15.9] },
    { date: 'Mar 1', bf: 14.2, ci: [13.0, 15.4] },
  ];

  // Mock adherence data for the last 28 days
  const adherence = Array.from({ length: 28 }).map((_, i) => ({
    day: i + 1,
    completed: Math.random() > 0.3 // 70% adherence
  }));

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
              <span className="text-3xl font-display font-bold text-white">14.2</span>
              <span className="text-xs text-gray-500">%</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-brand-green font-bold bg-brand-green/10 w-fit px-2 py-0.5 rounded-full">
              <TrendingDown className="w-3 h-3" />
              -2.3% Total
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-brand-surface rounded-[32px] p-6 border border-white/5 shadow-2xl"
          >
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">LBM Growth</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold text-white">+2.4</span>
              <span className="text-xs text-gray-500">kg</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-brand-blue font-bold bg-brand-blue/10 w-fit px-2 py-0.5 rounded-full">
              <ArrowUpRight className="w-3 h-3" />
              Optimal
            </div>
          </motion.div>
        </div>

        {/* BF% Trends Chart */}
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
                Composition Trend
              </h2>
              <p className="text-[10px] text-gray-500 mt-1 font-medium">90% Confidence Interval (DXA)</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-brand-blue" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">BF%</span>
            </div>
          </div>

          <div className="h-64 w-full -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  domain={['dataMin - 1', 'dataMax + 1']} 
                  tick={{ fill: '#666', fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #ffffff10', borderRadius: '24px', padding: '12px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                  labelStyle={{ color: '#666', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="ci" stroke="none" fill="#0A84FF" fillOpacity={0.1} />
                <Line 
                  type="monotone" 
                  dataKey="bf" 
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
              <span className="text-2xl font-display font-bold text-white">70</span>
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
