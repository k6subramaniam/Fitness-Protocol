import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Check, AlertTriangle } from 'lucide-react';

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: '',
    sex: '',
    height: '',
    weight: '',
    goals: '',
    injuries: ''
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  return (
    <div className="absolute inset-0 z-50 bg-gray-50 dark:bg-brand-dark flex flex-col">
      <div className="flex-1 overflow-y-auto px-6 pt-16 pb-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-1.5 w-8 rounded-full ${step >= i ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-white/20'}`} />
            ))}
          </div>
          <button onClick={onComplete} className="text-sm text-gray-500 dark:text-gray-400 font-medium">Skip</button>
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h1 className="text-3xl font-display font-bold mb-2 text-gray-900 dark:text-white">Build your profile</h1>
            <p className="text-gray-500 dark:text-gray-400 mb-8">This helps us calibrate your baseline metrics.</p>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-1 block">Age</label>
                  <input type="number" className="w-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange shadow-sm dark:shadow-none" placeholder="e.g. 32" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-1 block">Sex</label>
                  <select className="w-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange appearance-none shadow-sm dark:shadow-none">
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-1 block">Height (cm)</label>
                  <input type="number" className="w-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange shadow-sm dark:shadow-none" placeholder="178" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-1 block">Weight (kg)</label>
                  <input type="number" className="w-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange shadow-sm dark:shadow-none" placeholder="82" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-1 block">Primary Goal</label>
                <select className="w-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange appearance-none shadow-sm dark:shadow-none">
                  <option>Hypertrophy</option>
                  <option>Fat Loss</option>
                  <option>Recomposition</option>
                  <option>Maintenance</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-1 block">Injury History (Optional)</label>
                <textarea className="w-full bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange h-24 resize-none shadow-sm dark:shadow-none" placeholder="e.g. Lower back pain, shoulder impingement..." />
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mb-6">
              <AlertTriangle className="w-8 h-8 text-brand-orange" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-4 text-gray-900 dark:text-white">Wellness Disclaimer</h1>
            <div className="bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-2xl p-6 space-y-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed shadow-sm dark:shadow-none">
              <p><strong>Fitness Protocol AI is not a medical device.</strong></p>
              <p>The body composition estimates, nutritional advice, and training programs provided by this application are for informational and educational purposes only.</p>
              <p>They are not intended to diagnose, treat, cure, or prevent any disease or medical condition.</p>
              <p>Always consult with a qualified healthcare professional before making significant changes to your diet or exercise routine, especially if you have pre-existing health conditions.</p>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h1 className="text-3xl font-display font-bold mb-2 text-gray-900 dark:text-white">Baseline Calibration</h1>
            <p className="text-gray-500 dark:text-gray-400 mb-8">Have you had a DXA scan recently? Import it to calibrate our AI models to your specific physiology.</p>
            
            <div className="bg-white dark:bg-brand-surface border border-gray-200 dark:border-white/10 rounded-2xl p-6 mb-6 shadow-sm dark:shadow-none">
              <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-2 block">Recent DXA Body Fat %</label>
              <div className="flex items-center gap-4">
                <input type="number" className="flex-1 bg-gray-50 dark:bg-black border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange text-xl font-display" placeholder="e.g. 15.2" />
                <span className="text-xl font-display text-gray-400 dark:text-gray-500">%</span>
              </div>
              <p className="text-xs text-gray-500 mt-3">Leave blank if you don't have a recent scan. You can always add this later in Settings.</p>
            </div>
          </motion.div>
        )}
      </div>

      <div className="p-6 bg-gray-50 dark:bg-brand-dark border-t border-gray-200 dark:border-white/5">
        <button 
          onClick={step === 3 ? onComplete : nextStep}
          className="w-full bg-brand-orange text-white font-display font-bold text-lg py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-brand-orange/90 transition-colors shadow-md dark:shadow-none"
        >
          {step === 3 ? 'Complete Setup' : 'Continue'}
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
