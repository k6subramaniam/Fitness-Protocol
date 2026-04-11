import React, { useState, useEffect } from 'react';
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
  Calendar,
  Sparkles,
  Target,
  User,
  Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [recentWorkouts, setRecentWorkouts] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const workoutsRef = collection(db, 'users', user.uid, 'workouts');
    const q = query(workoutsRef, orderBy('date', 'desc'), limit(3));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const workouts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentWorkouts(workouts);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, workoutsRef.path);
    });

    return () => unsubscribe();
  }, [user]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  return (
    <div className="flex-1 overflow-y-auto h-full scrollbar-hide pb-32">
      {/* Hero Section */}
      <div className="relative h-[360px] mb-8 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop" 
          alt="Hero" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-brand-dark via-transparent to-black/40" />
        
        <div className="absolute top-12 left-6 right-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Protocol.</h1>
            <p className="text-white/70 text-sm font-medium">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button 
            onClick={() => navigate('/profile')}
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center overflow-hidden"
          >
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-5 h-5 text-white" />
            )}
          </button>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="px-2 py-0.5 bg-brand-orange text-white text-[10px] font-bold rounded uppercase tracking-widest">Live</div>
            <p className="text-white text-xs font-medium">{profile?.goal || 'Elite Protocol Member'}</p>
          </div>
          <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '65%' }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-brand-orange"
            />
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6">
        {/* Readiness HUD */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-brand-surface rounded-[32px] p-8 border border-gray-200 dark:border-white/5 shadow-xl shadow-black/5 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <Activity className="w-3 h-3 text-brand-green" />
              Readiness Score
            </h2>
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-brand-surface bg-gray-200 dark:bg-white/10" />
              ))}
            </div>
          </div>
          
          <div className="flex items-end gap-6">
            <div className="text-7xl font-display font-bold text-gray-900 dark:text-white tracking-tighter leading-none">84</div>
            <div className="pb-1 flex-1">
              <div className="flex justify-between items-center mb-1">
                <div className="text-brand-green font-bold text-sm flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-brand-green" />
                  Optimal
                </div>
                <button 
                  onClick={() => navigate('/coach')}
                  className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-brand-orange/20 transition-all"
                >
                  <Sparkles className="w-3 h-3" />
                  Consult AI
                </button>
              </div>
              <div className="text-gray-500 dark:text-gray-400 text-xs font-medium">HRV: 62ms • Sleep: 7h 42m</div>
            </div>
          </div>
        </motion.section>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-4">
          <motion.button 
            whileHover={{ y: -4 }}
            onClick={() => navigate('/workout')}
            className="bg-brand-orange rounded-[32px] p-6 text-left shadow-lg shadow-brand-orange/20 relative overflow-hidden group"
          >
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
              <Zap className="w-24 h-24 text-white" />
            </div>
            <Dumbbell className="w-6 h-6 text-white mb-4" />
            <h3 className="text-white font-bold text-lg leading-tight">Start<br />Workout</h3>
          </motion.button>

          <motion.button 
            whileHover={{ y: -4 }}
            onClick={() => navigate('/nutrition')}
            className="bg-white dark:bg-brand-surface rounded-[32px] p-6 text-left border border-gray-200 dark:border-white/5 shadow-xl shadow-black/5 relative overflow-hidden group"
          >
            <div className="absolute -right-4 -bottom-4 opacity-5 dark:opacity-10 group-hover:scale-110 transition-transform">
              <Utensils className="w-24 h-24 text-gray-900 dark:text-white" />
            </div>
            <Utensils className="w-6 h-6 text-brand-orange mb-4" />
            <h3 className="text-gray-900 dark:text-white font-bold text-lg leading-tight">Log<br />Nutrition</h3>
          </motion.button>
        </div>

        {/* Stats Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Body Composition</h2>
            <button onClick={() => navigate('/progress')} className="text-brand-orange text-xs font-bold">View Trends</button>
          </div>

          <div className="bg-white dark:bg-brand-surface rounded-[32px] p-6 border border-gray-200 dark:border-white/5 shadow-xl shadow-black/5">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                  <ScanLine className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">Latest DXA Scan</h3>
                  <p className="text-[10px] text-gray-500 font-medium">
                    {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'No scan data'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-display font-bold text-gray-900 dark:text-white">
                  {profile?.dxaBodyFat ? `${profile.dxaBodyFat}%` : '--%'}
                </div>
                <div className="text-[10px] text-brand-green font-bold">Baseline Calibrated</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100 dark:border-white/5">
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Weight</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{profile?.weight || '--'}kg</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Height</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{profile?.height || '--'}cm</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Age</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{profile?.age || '--'}y</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Upcoming Session */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-black rounded-[32px] p-8 relative overflow-hidden group"
        >
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2069&auto=format&fit=crop" 
              alt="Workout" 
              className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-brand-orange" />
              <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Today's Session</span>
            </div>
            <h3 className="text-2xl font-display font-bold text-white mb-2">Pull A: Hypertrophy</h3>
            <p className="text-sm text-white/60 mb-6 max-w-[200px]">Focus on vertical pulling and bicep peak development.</p>
            <button 
              onClick={() => navigate('/workout')}
              className="px-6 py-3 bg-white text-black text-xs font-bold rounded-xl hover:bg-brand-orange hover:text-white transition-all shadow-lg shadow-white/5"
            >
              View Details
            </button>
          </div>
        </motion.section>
      </div>

      {/* Floating AI Coach Button */}
      <motion.button
        onClick={() => navigate('/coach')}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-28 right-6 w-14 h-14 bg-brand-orange rounded-full shadow-2xl shadow-brand-orange/40 flex items-center justify-center z-30"
      >
        <MessageSquare className="w-6 h-6 text-white" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-brand-green rounded-full border-2 border-white dark:border-black" />
      </motion.button>
    </div>
  );
}
