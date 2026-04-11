import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Onboarding from './components/Onboarding';
import NutritionTracker from './components/NutritionTracker';
import Progress from './components/Progress';
import Settings from './components/Settings';
import Profile from './components/Profile';
import DXACalibration from './components/DXACalibration';
import Workout from './components/Workout';
import AICoach from './components/AICoach';

type View = 'onboarding' | 'dashboard' | 'nutrition' | 'progress' | 'settings' | 'dxa' | 'workout' | 'coach' | 'profile';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');

  useEffect(() => {
    if (!loading && user && !profile) {
      setCurrentView('onboarding');
    } else if (!loading && user && profile) {
      setCurrentView('dashboard');
    }
  }, [user, profile, loading]);

  const navigate = (view: View) => setCurrentView(view);
  const goBack = () => setCurrentView('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-brand-orange border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-brand-dark flex justify-center">
      {/* Mobile constraint container to simulate the app feel */}
      <div className="w-full max-w-md bg-white dark:bg-black min-h-screen relative overflow-hidden shadow-2xl sm:border-x border-gray-200 dark:border-white/10">
        
        <AnimatePresence mode="wait">
          {currentView === 'onboarding' && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <Onboarding onComplete={() => navigate('dashboard')} />
            </motion.div>
          )}
          
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <Dashboard navigate={(v) => navigate(v as View)} />
            </motion.div>
          )}

          {currentView === 'nutrition' && (
            <motion.div
              key="nutrition"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <NutritionTracker onBack={goBack} />
            </motion.div>
          )}

          {currentView === 'progress' && (
            <motion.div
              key="progress"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <Progress onBack={goBack} />
            </motion.div>
          )}

          {currentView === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <Settings onBack={goBack} navigate={(v) => navigate(v as View)} />
            </motion.div>
          )}

          {currentView === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <Profile onBack={goBack} />
            </motion.div>
          )}

          {currentView === 'dxa' && (
            <motion.div
              key="dxa"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <DXACalibration onBack={() => navigate('settings')} />
            </motion.div>
          )}

          {currentView === 'workout' && (
            <motion.div
              key="workout"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <Workout onBack={goBack} />
            </motion.div>
          )}

          {currentView === 'coach' && (
            <motion.div
              key="coach"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="h-full"
            >
              <AICoach onBack={goBack} />
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
