import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Calendar as CalendarIcon, TrendingDown, ScanLine } from 'lucide-react';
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
      className="absolute inset-0 z-40 bg-gray-50 dark:bg-brand-dark flex flex-col"
    >
      <header className="px-6 pt-12 pb-4 flex items-center gap-4 border-b border-gray-200 dark:border-white/5">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-white dark:bg-brand-surface flex items-center justify-center shadow-sm dark:shadow-none">
          <ChevronLeft className="w-5 h-5 text-gray-900 dark:text-white" />
        </button>
        <h1 className="text-xl font-display font-bold text-gray-900 dark:text-white">Progress</h1>
      </header>

      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        
        {/* BF% Trends Chart */}
        <div className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-brand-green" />
                Body Fat Trends
              </h2>
              <p className="text-xs text-gray-500 mt-1">With 90% Confidence Intervals</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-display font-bold text-gray-900 dark:text-white">14.2%</div>
              <div className="text-xs text-brand-green">-2.3% total</div>
            </div>
          </div>

          <div className="h-64 w-full -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="ci" stroke="none" fill="#0A84FF" fillOpacity={0.15} />
                <Line type="monotone" dataKey="bf" stroke="#0A84FF" strokeWidth={3} dot={{ r: 4, fill: '#0A84FF', strokeWidth: 2, stroke: '#121212' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scan Comparison */}
        <div className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-purple-400" />
              Scan Comparison
            </h2>
            <button className="text-brand-orange text-sm font-medium">Compare</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-black/50 rounded-2xl p-4 border border-gray-100 dark:border-white/5 text-center">
              <div className="text-xs text-gray-500 mb-2">Jan 1</div>
              <div className="w-full aspect-[3/4] bg-gray-200 dark:bg-white/5 rounded-xl mb-3 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-center pb-2">
                  <span className="text-sm font-medium text-white">16.5%</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-black/50 rounded-2xl p-4 border border-gray-100 dark:border-white/5 text-center">
              <div className="text-xs text-gray-500 mb-2">Mar 1 (Latest)</div>
              <div className="w-full aspect-[3/4] bg-gray-200 dark:bg-white/5 rounded-xl mb-3 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-center pb-2">
                  <span className="text-sm font-medium text-brand-green">14.2%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 28-Day Adherence Calendar */}
        <div className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-brand-orange" />
              28-Day Adherence
            </h2>
            <span className="text-sm font-medium text-gray-900 dark:text-white">70%</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <div key={i} className="text-center text-xs text-gray-500 font-medium mb-1">{d}</div>
            ))}
            {adherence.map((day, i) => (
              <div 
                key={i} 
                className={`aspect-square rounded-md flex items-center justify-center text-xs
                  ${day.completed ? 'bg-brand-orange text-white' : 'bg-gray-100 dark:bg-black/50 text-gray-500 dark:text-gray-600 border border-gray-200 dark:border-white/5'}
                `}
              >
                {day.day}
              </div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
