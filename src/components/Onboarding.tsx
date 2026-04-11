import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Check, AlertTriangle, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    age: '',
    sex: 'male',
    height: '',
    weight: '',
    goal: 'Hypertrophy',
    dietPlan: 'Standard',
    dxaBodyFat: ''
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  const handleComplete = async () => {
    if (!user) return;

    try {
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        age: Number(formData.age),
        sex: formData.sex,
        height: Number(formData.height),
        weight: Number(formData.weight),
        goal: formData.goal,
        dietPlan: formData.dietPlan,
        advancedWorkoutFeatures: true,
        dxaBodyFat: formData.dxaBodyFat ? Number(formData.dxaBodyFat) : null,
        isMetric: true,
        highContrast: false,
        notificationsEnabled: true,
        workoutReminders: true,
        scanReminders: true,
        appleHealthSync: false,
        coachingVoice: true,
        createdAt: new Date().toISOString()
      });
      onComplete();
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col overflow-hidden">
      {/* Background Visuals */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop" 
          alt="Background" 
          className="w-full h-full object-cover opacity-40 scale-110 blur-[2px]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      </div>

      <div className="flex-1 relative z-10 overflow-y-auto px-6 pt-16 pb-8 flex flex-col">
        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-2">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className={`h-1 w-6 rounded-full transition-all duration-500 ${step >= i ? 'bg-brand-orange w-10' : 'bg-white/20'}`} />
            ))}
          </div>
          <button onClick={() => navigate('/')} className="text-sm text-white/50 font-medium hover:text-white transition-colors">Skip</button>
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="step0"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col justify-center"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-20 h-20 bg-brand-orange rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-brand-orange/20"
              >
                <Sparkles className="w-10 h-10 text-white" />
              </motion.div>
              <h1 className="text-5xl font-display font-bold mb-4 text-white leading-tight tracking-tighter">
                Master Your <br />
                <span className="text-brand-orange">Protocol.</span>
              </h1>
              <p className="text-xl text-white/60 leading-relaxed max-w-[280px]">
                Precision training and nutrition calibrated to your unique physiology.
              </p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <h1 className="text-3xl font-display font-bold mb-2 text-white">Build your profile</h1>
              <p className="text-white/50 mb-8">This helps us calibrate your baseline metrics.</p>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1.5 block">Age</label>
                    <input 
                      type="number" 
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-brand-orange transition-all backdrop-blur-md" 
                      placeholder="32" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1.5 block">Sex</label>
                    <select 
                      value={formData.sex}
                      onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-brand-orange appearance-none backdrop-blur-md"
                    >
                      <option className="bg-brand-dark" value="male">Male</option>
                      <option className="bg-brand-dark" value="female">Female</option>
                      <option className="bg-brand-dark" value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1.5 block">Height (cm)</label>
                    <input 
                      type="number" 
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-brand-orange backdrop-blur-md" 
                      placeholder="178" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1.5 block">Weight (kg)</label>
                    <input 
                      type="number" 
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-brand-orange backdrop-blur-md" 
                      placeholder="82" 
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1.5 block">Primary Goal</label>
                  <select 
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-brand-orange appearance-none backdrop-blur-md"
                  >
                    <option className="bg-brand-dark">Hypertrophy</option>
                    <option className="bg-brand-dark">Fat Loss</option>
                    <option className="bg-brand-dark">Recomposition</option>
                    <option className="bg-brand-dark">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1.5 block">Diet Plan</label>
                  <select 
                    value={formData.dietPlan}
                    onChange={(e) => setFormData({ ...formData, dietPlan: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-brand-orange appearance-none backdrop-blur-md"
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
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <div className="w-16 h-16 bg-brand-orange/20 rounded-2xl flex items-center justify-center mb-6">
                <AlertTriangle className="w-8 h-8 text-brand-orange" />
              </div>
              <h1 className="text-3xl font-display font-bold mb-4 text-white">Wellness Disclaimer</h1>
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4 text-sm text-white/70 leading-relaxed backdrop-blur-md">
                <p><strong className="text-white">Fitness Protocol AI is not a medical device.</strong></p>
                <p>The body composition estimates, nutritional advice, and training programs provided by this application are for informational and educational purposes only.</p>
                <p>Always consult with a qualified healthcare professional before making significant changes to your diet or exercise routine.</p>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <h1 className="text-3xl font-display font-bold mb-2 text-white">Baseline Calibration</h1>
              <p className="text-white/50 mb-8">Have you had a DXA scan recently? Import it to calibrate our AI models.</p>
              
              <div className="bg-white/5 border border-white/10 rounded-3xl p-8 mb-6 backdrop-blur-md">
                <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-4 block">Recent DXA Body Fat %</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    value={formData.dxaBodyFat}
                    onChange={(e) => setFormData({ ...formData, dxaBodyFat: e.target.value })}
                    className="flex-1 bg-transparent border-b-2 border-white/10 focus:border-brand-orange py-2 text-4xl font-display text-white outline-none transition-all" 
                    placeholder="15.2" 
                  />
                  <span className="text-2xl font-display text-white/30">%</span>
                </div>
                <p className="text-xs text-white/30 mt-6 italic">Leave blank if you don't have a recent scan.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-6 relative z-10 pb-12">
        <button 
          onClick={step === 3 ? handleComplete : nextStep}
          className="w-full bg-brand-orange text-white font-display font-bold text-lg py-5 rounded-2xl flex items-center justify-center gap-2 hover:bg-brand-orange/90 transition-all shadow-xl shadow-brand-orange/20 active:scale-[0.98]"
        >
          {step === 3 ? 'Complete Setup' : 'Continue'}
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
