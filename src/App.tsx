import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Dashboard from './components/Dashboard';
import Onboarding from './components/Onboarding';
import NutritionTracker from './components/NutritionTracker';
import Progress from './components/Progress';
import Settings from './components/Settings';
import DXACalibration from './components/DXACalibration';

type View = 'onboarding' | 'dashboard' | 'nutrition' | 'progress' | 'settings' | 'dxa';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('onboarding');

  const navigate = (view: View) => setCurrentView(view);
  const goBack = () => setCurrentView('dashboard');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-brand-dark flex justify-center">
      {/* Mobile constraint container to simulate the app feel */}
      <div className="w-full max-w-md bg-white dark:bg-black min-h-screen relative overflow-hidden shadow-2xl sm:border-x border-gray-200 dark:border-white/10">
        
        <AnimatePresence mode="wait">
          {currentView === 'onboarding' && (
            <Onboarding key="onboarding" onComplete={() => navigate('dashboard')} />
          )}
          
          {currentView === 'dashboard' && (
            <Dashboard key="dashboard" navigate={(v) => navigate(v as View)} />
          )}

          {currentView === 'nutrition' && (
            <NutritionTracker key="nutrition" onBack={goBack} />
          )}

          {currentView === 'progress' && (
            <Progress key="progress" onBack={goBack} />
          )}

          {currentView === 'settings' && (
            <Settings key="settings" onBack={goBack} navigate={(v) => navigate(v as View)} />
          )}

          {currentView === 'dxa' && (
            <DXACalibration key="dxa" onBack={() => navigate('settings')} />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
