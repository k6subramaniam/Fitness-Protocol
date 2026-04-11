import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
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

function AppRoutes() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && user && !profile && location.pathname !== '/onboarding') {
      navigate('/onboarding');
    } else if (!loading && user && profile && location.pathname === '/onboarding') {
      navigate('/');
    }
  }, [user, profile, loading, location.pathname, navigate]);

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
      <div className="w-full max-w-md bg-white dark:bg-black min-h-screen relative overflow-hidden shadow-2xl sm:border-x border-gray-200 dark:border-white/10">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <Dashboard />
              </motion.div>
            } />
            <Route path="/onboarding" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <Onboarding onComplete={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="/nutrition" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                <NutritionTracker onBack={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="/progress" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                <Progress onBack={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="/settings" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                <Settings onBack={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="/profile" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                <Profile onBack={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="/dxa" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                <DXACalibration onBack={() => navigate('/settings')} />
              </motion.div>
            } />
            <Route path="/workout" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                <Workout onBack={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="/coach" element={
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="h-full">
                <AICoach onBack={() => navigate('/')} />
              </motion.div>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
