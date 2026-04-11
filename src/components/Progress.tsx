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
  Info,
  Sparkles,
  Brain,
  Zap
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
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { GoogleGenAI, Type } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { Plus, History as HistoryIcon, LineChart, Loader2 } from 'lucide-react';

export default function Progress({ onBack }: { onBack: () => void }) {
  const { user, profile } = useAuth();
  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  
  const [vo2MaxHistory, setVo2MaxHistory] = useState<any[]>([]);
  const [newVo2Score, setNewVo2Score] = useState('');
  const [isSavingVo2, setIsSavingVo2] = useState(false);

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
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, workoutsRef.path);
    });

    // Fetch VO2 Max history
    const vo2Ref = collection(db, 'users', user.uid, 'vo2Max');
    const vo2Q = query(vo2Ref, orderBy('date', 'asc'));
    const unsubscribeVo2 = onSnapshot(vo2Q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dateLabel: new Date(doc.data().date?.toDate?.() || doc.data().date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }));
      setVo2MaxHistory(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, vo2Ref.path);
    });

    return () => {
      unsubscribe();
      unsubscribeVo2();
    };
  }, [user]);

  const saveVo2Max = async () => {
    if (!user || !newVo2Score || isSavingVo2) return;
    setIsSavingVo2(true);
    try {
      const vo2Ref = collection(db, 'users', user.uid, 'vo2Max');
      await addDoc(vo2Ref, {
        score: Number(newVo2Score),
        date: serverTimestamp(),
        notes: 'Manual entry'
      });
      setNewVo2Score('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/vo2Max`);
    } finally {
      setIsSavingVo2(false);
    }
  };

  const generateAIAnalysis = async () => {
    if (!user || workoutHistory.length === 0) return;
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      // Extract data for key lifts across the entire history if possible, or at least the last 10 sessions
      const keyLifts = ['deadlift', 'squat', 'bench press', 'overhead press'];
      const liftTrends: Record<string, any[]> = {};
      
      workoutHistory.slice(-10).forEach(w => {
        w.exercises.forEach((ex: any) => {
          const name = ex.name.toLowerCase();
          const matchedLift = keyLifts.find(kl => name.includes(kl));
          
          if (matchedLift) {
            if (!liftTrends[matchedLift]) liftTrends[matchedLift] = [];
            
            const sessionVolume = ex.sets.reduce((acc: number, s: any) => acc + (s.weight * s.reps), 0);
            const avgRpe = ex.sets.reduce((acc: number, s: any) => acc + (s.rpe || 0), 0) / ex.sets.length;
            
            liftTrends[matchedLift].push({
              date: w.date,
              volume: sessionVolume,
              rpe: avgRpe
            });
          }
        });
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze the user's workout history with a focus on key compound lifts.
          User Goal: ${profile?.goal}
          Key Lift Trends (Last 10 sessions): ${JSON.stringify(liftTrends)}
          Overall Session Volume (Last 5): ${JSON.stringify(workoutHistory.slice(-5).map(w => ({ date: w.date, totalVolume: w.totalVolume })))}
          
          Provide a structured report with these sections:
          1. **Key Lift Analysis**: Specifically identify trends in volume and RPE for Deadlifts, Squats, or other major lifts found in the data. Mention if they are progressing or if RPE is climbing too high relative to volume.
          2. **Recovery & Fatigue**: Advice based on the relationship between volume and RPE.
          3. **Next Session Strategy**: Actionable suggestions for the next time these key lifts are performed.
          
          Keep the total response under 200 words and use a professional, data-driven coaching tone.`,
      });

      setAiAnalysis(response.text);
    } catch (error) {
      console.error("AI Analysis Error:", error);
      setAiAnalysis("Unable to generate analysis at this time. Keep tracking your sessions to see trends.");
    } finally {
      setIsAnalyzing(false);
    }
  };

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

        {/* VO2 Max Tracking */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <LineChart className="w-3 h-3 text-brand-green" />
                VO2 Max Trend
              </h2>
              <p className="text-[10px] text-gray-500 mt-1 font-medium">Cardiovascular fitness score</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-brand-green" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">Score</span>
            </div>
          </div>

          <div className="h-48 w-full -ml-4 mb-8">
            {vo2MaxHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={vo2MaxHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                  <XAxis 
                    dataKey="dateLabel" 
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
                    domain={['dataMin - 5', 'dataMax + 5']}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #ffffff10', borderRadius: '24px', padding: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#666', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="none" fill="#34C759" fillOpacity={0.1} />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#34C759" 
                    strokeWidth={4} 
                    dot={{ r: 6, fill: '#34C759', strokeWidth: 3, stroke: '#121212' }} 
                    activeDot={{ r: 8, fill: '#fff', stroke: '#34C759', strokeWidth: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                  <HistoryIcon className="w-6 h-6 text-gray-600" />
                </div>
                <p className="text-xs text-gray-500">No VO2 Max data yet. Start logging to see trends.</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <div className="flex-1 relative">
              <input 
                type="number" 
                step="0.1"
                value={newVo2Score}
                onChange={(e) => setNewVo2Score(e.target.value)}
                placeholder="Enter score (e.g. 45.5)"
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-5 text-sm text-white focus:border-brand-green outline-none transition-all placeholder:text-gray-700"
              />
            </div>
            <button 
              onClick={saveVo2Max}
              disabled={!newVo2Score || isSavingVo2}
              className="px-6 bg-brand-green text-black font-bold text-xs rounded-2xl shadow-lg shadow-brand-green/20 hover:scale-105 transition-all active:scale-95 disabled:opacity-30 flex items-center gap-2"
            >
              {isSavingVo2 ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Log
            </button>
          </div>
        </motion.section>

        {/* AI Performance Analysis */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <Brain className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Performance Analysis</h3>
                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest">AI Protocol Review</p>
              </div>
            </div>
            <button 
              onClick={generateAIAnalysis}
              disabled={isAnalyzing || workoutHistory.length === 0}
              className={`p-2 rounded-xl border transition-all ${
                isAnalyzing 
                  ? 'bg-brand-orange/20 border-brand-orange/20 text-brand-orange animate-pulse' 
                  : 'bg-brand-orange/10 border-brand-orange/20 text-brand-orange hover:bg-brand-orange/20'
              } disabled:opacity-30`}
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>

          {aiAnalysis ? (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="prose prose-invert prose-xs max-w-none text-gray-400 leading-relaxed">
                  <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 p-3 bg-brand-green/10 rounded-xl border border-brand-green/20 flex items-center gap-2">
                  <Zap className="w-3 h-3 text-brand-green" />
                  <span className="text-[8px] font-bold text-brand-green uppercase tracking-widest">Recovery Ready</span>
                </div>
                <div className="flex-1 p-3 bg-brand-blue/10 rounded-xl border border-brand-blue/20 flex items-center gap-2">
                  <Activity className="w-3 h-3 text-brand-blue" />
                  <span className="text-[8px] font-bold text-brand-blue uppercase tracking-widest">Volume Optimized</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-gray-500 mb-4">Analyze your last 5 sessions for personalized insights.</p>
              <button 
                onClick={generateAIAnalysis}
                disabled={isAnalyzing || workoutHistory.length === 0}
                className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold rounded-xl border border-white/10 transition-all uppercase tracking-widest"
              >
                {isAnalyzing ? "Analyzing Trends..." : "Run Analysis"}
              </button>
            </div>
          )}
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
