import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
  Globe,
  X,
  Save,
  Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { logout, db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function Settings({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, profile } = useAuth();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [editForm, setEditForm] = useState({
    displayName: profile?.displayName || '',
    goal: profile?.goal || '',
    weight: profile?.weight || 0,
    height: profile?.height || 0,
    age: profile?.age || 0,
    sex: profile?.sex || 'male',
    dietPlan: profile?.dietPlan || 'Standard',
    advancedWorkoutFeatures: profile?.advancedWorkoutFeatures || false
  });

  const handleUpdateProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), editForm);
      setIsEditingProfile(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const updatePreference = async (key: string, value: any) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        [`preferences.${key}`]: value
      });
    } catch (error) {
      console.error(`Error updating preference ${key}:`, error);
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
          onClick={() => navigate('/profile')}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden cursor-pointer group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl -mr-10 -mt-10" />
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-6">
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
            <ChevronRight className="w-6 h-6 text-gray-600 group-hover:text-brand-orange transition-colors" />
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
              <button 
                onClick={() => {
                  setEditForm({
                    displayName: profile?.displayName || '',
                    goal: profile?.goal || '',
                    weight: profile?.weight || 0,
                    height: profile?.height || 0,
                    age: profile?.age || 0,
                    sex: profile?.sex || 'male',
                    dietPlan: profile?.dietPlan || 'Standard',
                    advancedWorkoutFeatures: profile?.advancedWorkoutFeatures || false
                  });
                  setIsEditingProfile(true);
                }}
                className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-500" />
                  </div>
                  <span className="font-bold text-white text-sm">Personal Information</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-brand-orange transition-colors" />
              </button>
              <button 
                onClick={() => navigate('/dxa')}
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
                onClick={() => {
                  const newTheme = theme === 'dark' ? 'light' : 'dark';
                  setTheme(newTheme);
                  updatePreference('theme', newTheme);
                }}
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
              <button 
                onClick={() => setShowNotifications(true)}
                className="w-full flex items-center justify-between p-6 border-b border-white/5 hover:bg-white/5 transition-all group"
              >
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

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditingProfile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col"
          >
            <header className="px-6 pt-12 pb-6 flex items-center justify-between border-b border-white/5">
              <h2 className="text-2xl font-display font-bold text-white tracking-tight">Edit Profile</h2>
              <button onClick={() => setIsEditingProfile(false)} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Display Name</label>
                  <input 
                    type="text"
                    value={editForm.displayName}
                    onChange={(e) => setEditForm({...editForm, displayName: e.target.value})}
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Current Goal</label>
                  <input 
                    type="text"
                    value={editForm.goal}
                    onChange={(e) => setEditForm({...editForm, goal: e.target.value})}
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Diet Plan</label>
                  <select 
                    value={editForm.dietPlan}
                    onChange={(e) => setEditForm({...editForm, dietPlan: e.target.value})}
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange appearance-none transition-all"
                  >
                    <option className="bg-brand-dark">None</option>
                    <option className="bg-brand-dark">Standard</option>
                    <option className="bg-brand-dark">Paleo</option>
                    <option className="bg-brand-dark">Keto (Standard)</option>
                    <option className="bg-brand-dark">Keto (Cyclical)</option>
                    <option className="bg-brand-dark">Keto (Targeted)</option>
                    <option className="bg-brand-dark">Carb Cycling</option>
                    <option className="bg-brand-dark">Intermittent Fasting</option>
                    <option className="bg-brand-dark">Vegan</option>
                    <option className="bg-brand-dark">Carnivore</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-4 bg-brand-surface border border-white/5 rounded-2xl">
                  <div>
                    <p className="text-sm font-bold text-white">Advanced Workout Features</p>
                    <p className="text-[10px] text-gray-500">Enable Drop Sets, Trisets, and more.</p>
                  </div>
                  <div 
                    onClick={() => setEditForm({...editForm, advancedWorkoutFeatures: !editForm.advancedWorkoutFeatures})}
                    className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${editForm.advancedWorkoutFeatures ? 'bg-brand-orange' : 'bg-gray-800'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${editForm.advancedWorkoutFeatures ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Sex</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['male', 'female', 'other'].map((s) => (
                      <button
                        key={s}
                        onClick={() => setEditForm({...editForm, sex: s as any})}
                        className={`py-3 rounded-2xl font-bold text-sm border transition-all ${
                          editForm.sex === s 
                            ? 'bg-brand-orange border-brand-orange text-white' 
                            : 'bg-brand-surface border-white/5 text-gray-500'
                        }`}
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Weight (kg)</label>
                    <input 
                      type="number"
                      value={editForm.weight}
                      onChange={(e) => setEditForm({...editForm, weight: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Height (cm)</label>
                    <input 
                      type="number"
                      value={editForm.height}
                      onChange={(e) => setEditForm({...editForm, height: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Age</label>
                    <input 
                      type="number"
                      value={editForm.age}
                      onChange={(e) => setEditForm({...editForm, age: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5">
              <button 
                onClick={handleUpdateProfile}
                disabled={isSaving}
                className="w-full py-5 bg-brand-orange text-white font-display font-bold text-lg rounded-2xl shadow-2xl shadow-brand-orange/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications Modal */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-0 bg-black z-50 flex flex-col"
          >
            <header className="px-6 pt-12 pb-6 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-4">
                <button onClick={() => setShowNotifications(false)} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold text-white tracking-tight">Notifications</h2>
              </div>
            </header>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              <div className="bg-brand-surface rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
                {[
                  { id: 'workout_reminders', title: 'Workout Reminders', desc: 'Get notified when it\'s time to train.' },
                  { id: 'nutrition_alerts', title: 'Nutrition Alerts', desc: 'Stay on track with your meal timing.' },
                  { id: 'progress_updates', title: 'Progress Updates', desc: 'Weekly summaries of your performance.' },
                  { id: 'ai_coach_tips', title: 'AI Coach Tips', desc: 'Real-time advice based on your data.' }
                ].map((item, i) => (
                  <div key={item.id} className={`flex items-center justify-between p-6 ${i !== 3 ? 'border-b border-white/5' : ''}`}>
                    <div className="flex-1 pr-4">
                      <h4 className="font-bold text-white text-sm">{item.title}</h4>
                      <p className="text-[10px] text-gray-500 mt-1">{item.desc}</p>
                    </div>
                    <div 
                      onClick={() => updatePreference(`notifications.${item.id}`, !profile?.preferences?.notifications?.[item.id])}
                      className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${profile?.preferences?.notifications?.[item.id] ? 'bg-brand-orange' : 'bg-gray-800'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${profile?.preferences?.notifications?.[item.id] ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
