import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, User, Bell, Shield, HelpCircle, LogOut, Activity, Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export default function Settings({ onBack, navigate }: { onBack: () => void, navigate: (view: string) => void }) {
  const { theme, setTheme } = useTheme();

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
        <h1 className="text-xl font-display font-bold text-gray-900 dark:text-white">Settings</h1>
      </header>

      <div className="p-6 flex-1 overflow-y-auto space-y-8">
        
        {/* Profile Card */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm dark:shadow-none">
            <img src="https://picsum.photos/seed/kumar/100/100" alt="Profile" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white">Kumar S.</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">k6subramaniam@gmail.com</p>
          </div>
        </div>

        {/* Settings Groups */}
        <div className="space-y-6">
          
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 ml-2">Account</h3>
            <div className="bg-white dark:bg-brand-surface rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm dark:shadow-none">
              <button className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-white">Profile Management</span>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-400 dark:text-gray-600 rotate-180" />
              </button>
              <button 
                onClick={() => navigate('dxa')}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-brand-blue" />
                  <span className="font-medium text-gray-900 dark:text-white">DXA Calibration</span>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-400 dark:text-gray-600 rotate-180" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 ml-2">Preferences</h3>
            <div className="bg-white dark:bg-brand-surface rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm dark:shadow-none">
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {theme === 'dark' ? <Moon className="w-5 h-5 text-gray-500 dark:text-gray-400" /> : <Sun className="w-5 h-5 text-gray-500 dark:text-gray-400" />}
                  <span className="font-medium text-gray-900 dark:text-white">Dark Mode</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-brand-orange' : 'bg-gray-300'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </button>
              <button className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-white">Notifications</span>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-400 dark:text-gray-600 rotate-180" />
              </button>
              <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-white">Privacy & Security</span>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-400 dark:text-gray-600 rotate-180" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 ml-2">Support</h3>
            <div className="bg-white dark:bg-brand-surface rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm dark:shadow-none">
              <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-white">Help Center</span>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-400 dark:text-gray-600 rotate-180" />
              </button>
            </div>
          </div>

        </div>

        <button className="w-full flex items-center justify-center gap-2 p-4 text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-colors">
          <LogOut className="w-5 h-5" />
          Log Out
        </button>

      </div>
    </motion.div>
  );
}
