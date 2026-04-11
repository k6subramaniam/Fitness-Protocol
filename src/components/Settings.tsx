import React from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  User, 
  Bell, 
  Shield, 
  HelpCircle, 
  LogOut, 
  Activity, 
  Moon, 
  Sun,
  ChevronRight,
  CreditCard,
  Smartphone,
  Globe
} from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { logout, db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function Settings({ onBack, navigate }: { onBack: () => void, navigate: (view: string) => void }) {
  const { theme, setTheme } = useTheme();
  const { user, profile } = useAuth();

  const handleUpdateProfile = async (data: any) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), data);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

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
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Settings</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32 scrollbar-hide">
        
        {/* Profile Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl -mr-10 -mt-10" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 rounded-full border-4 border-white/5 overflow-hidden shadow-2xl">
              <img 
                src={profile?.photoURL || "https://picsum.photos/seed/kumar/200/200"} 
                alt="Profile" 
                referrerPolicy="no-referrer" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div>
              <h2 className="text-2xl font-display font-bold text-white tracking-tight">
                {profile?.displayName || user?.displayName || 'Protocol Member'}
              </h2>
              <p className="text-sm text-gray-500 font-medium">{profile?.goal || 'Elite Protocol Member'}</p>
              <div className="mt-2 px-3 py-1 bg-brand-orange/10 text-brand-orange text-[10px] font-bold rounded-full uppercase tracking-widest w-fit">
                Pro Plan
              </div>
            </div>
          </div>
        </motion.div>

        {/* Settings Groups */}
        <div className="space-y-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.2em] mb-4 ml-4">Account & Security</h3>
            <div className="bg-brand-surface rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
              <button className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-500" />
                  </div>
                  <span className="font-bold text-white text-sm">Personal Information</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
              <button 
                onClick={() => navigate('dxa')}
                className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-purple-500" />
                  </div>
                  <span className="font-bold text-white text-sm">DXA Calibration</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
              <button className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-brand-green" />
                  </div>
                  <span className="font-bold text-white text-sm">Privacy & Security</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.2em] mb-4 ml-4">App Preferences</h3>
            <div className="bg-brand-surface rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                    {theme === 'dark' ? <Moon className="w-5 h-5 text-yellow-500" /> : <Sun className="w-5 h-5 text-yellow-500" />}
                  </div>
                  <span className="font-bold text-white text-sm">Dark Appearance</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-brand-orange' : 'bg-gray-800'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </button>
              <button className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                    <Bell className="w-5 h-5 text-brand-orange" />
                  </div>
                  <span className="font-bold text-white text-sm">Notifications</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
              <button className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-brand-blue" />
                  </div>
                  <span className="font-bold text-white text-sm">Language & Region</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.2em] mb-4 ml-4">Support & Legal</h3>
            <div className="bg-brand-surface rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
              <button className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-500/10 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-gray-400" />
                  </div>
                  <span className="font-bold text-white text-sm">Help Center</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
              <button className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-500/10 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-gray-400" />
                  </div>
                  <span className="font-bold text-white text-sm">Subscription</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
            </div>
          </motion.div>

        </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 p-6 text-red-500 font-bold text-sm bg-red-500/5 hover:bg-red-500/10 rounded-[32px] transition-all border border-red-500/10"
          >
            <LogOut className="w-5 h-5" />
            Log Out of Protocol
          </motion.button>

        <div className="text-center space-y-1">
          <p className="text-[10px] font-bold text-gray-700 uppercase tracking-[0.3em]">Protocol v2.4.0</p>
          <p className="text-[10px] text-gray-800 font-medium">Made with precision for elite performance.</p>
        </div>

      </div>
    </motion.div>
  );
}
