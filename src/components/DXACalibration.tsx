import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export default function DXACalibration({ onBack }: { onBack: () => void }) {
  const { user } = useAuth();
  const [dxaValue, setDxaValue] = useState('');
  const [status, setStatus] = useState<'idle' | 'warning' | 'success'>('idle');
  const [isSaving, setIsSaving] = useState(false);
  const appEstimate = 14.2;

  const handleImport = () => {
    const val = parseFloat(dxaValue);
    if (isNaN(val)) return;

    if (Math.abs(val - appEstimate) > 10) {
      setStatus('warning');
    } else {
      saveCalibration(val);
    }
  };

  const saveCalibration = async (val: number) => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        dxaBodyFat: val,
        lastDxaScan: new Date().toISOString()
      });
      setStatus('success');
    } catch (error) {
      console.error("Error saving DXA calibration:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmCalibration = () => {
    const val = parseFloat(dxaValue);
    if (!isNaN(val)) {
      saveCalibration(val);
    }
  };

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
        <h1 className="text-xl font-display font-bold text-gray-900 dark:text-white">DXA Calibration</h1>
      </header>

      <div className="p-6 flex-1 overflow-y-auto">
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
          Enter your recent DXA scan results to calibrate the AI model. This creates a personalized offset for future smartphone scans.
        </p>

        <div className="bg-white dark:bg-brand-surface rounded-3xl p-6 border border-gray-200 dark:border-white/5 mb-6 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm text-gray-500 dark:text-gray-400">Current App Estimate</span>
            <span className="text-xl font-display font-bold text-brand-blue">{appEstimate}%</span>
          </div>

          <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-2 block">DXA Body Fat %</label>
          <div className="flex items-center gap-4 mb-6">
            <input 
              type="number" 
              value={dxaValue}
              onChange={(e) => {
                setDxaValue(e.target.value);
                setStatus('idle');
              }}
              className="flex-1 bg-gray-50 dark:bg-black border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-brand-orange text-xl font-display" 
              placeholder="e.g. 15.2" 
            />
            <span className="text-xl font-display text-gray-400 dark:text-gray-500">%</span>
          </div>

          {status === 'idle' && (
            <button 
              onClick={handleImport}
              disabled={!dxaValue || isSaving}
              className="w-full bg-gray-900 text-white dark:bg-white dark:text-black font-semibold py-3 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSaving ? 'Saving...' : 'Calibrate Model'}
            </button>
          )}

          {status === 'warning' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-4">
              <div className="flex gap-3 text-red-600 dark:text-red-400 mb-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <p className="text-sm">The entered DXA value ({dxaValue}%) differs from our estimate ({appEstimate}%) by more than 10 percentage points. Please verify this is correct.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStatus('idle')} className="flex-1 bg-white dark:bg-brand-surface text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 text-sm font-medium py-2 rounded-lg">Cancel</button>
                <button onClick={confirmCalibration} className="flex-1 bg-red-500 text-white text-sm font-medium py-2 rounded-lg">Confirm Anyway</button>
              </div>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-brand-green/10 border border-brand-green/20 rounded-xl p-4 flex items-center gap-3 text-brand-green">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium">Model successfully calibrated. Offset applied to future scans.</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
