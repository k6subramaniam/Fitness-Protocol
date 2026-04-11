import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  User, 
  Calendar, 
  Ruler, 
  Weight, 
  Venus, 
  Mars, 
  Plus, 
  History, 
  ScanLine, 
  Trash2, 
  ChevronRight,
  X,
  Save,
  Activity,
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';

interface Scan {
  id: string;
  date: string;
  bodyFat: number;
  fatMass: number;
  leanMass: number;
  weight: number;
  qcGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  notes?: string;
}

export default function Profile({ onBack }: { onBack: () => void }) {
  const { user, profile } = useAuth();
  const [scans, setScans] = useState<Scan[]>([]);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [showAddScan, setShowAddScan] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [infoForm, setInfoForm] = useState({
    age: profile?.age || 0,
    sex: profile?.sex || 'male',
    height: profile?.height || 0,
    weight: profile?.weight || 0
  });

  const [scanForm, setScanForm] = useState({
    date: new Date().toISOString().split('T')[0],
    bodyFat: 0,
    fatMass: 0,
    leanMass: 0,
    weight: profile?.weight || 0,
    qcGrade: 'A' as 'A' | 'B' | 'C' | 'D' | 'F',
    notes: ''
  });

  useEffect(() => {
    if (!user) return;

    const scansRef = collection(db, 'users', user.uid, 'scans');
    const q = query(scansRef, orderBy('date', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const scansData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Scan));
      setScans(scansData);
    });

    return () => unsubscribe();
  }, [user]);

  const handleUpdateInfo = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), infoForm);
      setIsEditingInfo(false);
    } catch (error) {
      console.error("Error updating profile info:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddScan = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'users', user.uid, 'scans'), {
        ...scanForm,
        createdAt: new Date().toISOString()
      });
      setShowAddScan(false);
      // Reset form
      setScanForm({
        date: new Date().toISOString().split('T')[0],
        bodyFat: 0,
        fatMass: 0,
        leanMass: 0,
        weight: profile?.weight || 0,
        qcGrade: 'A',
        notes: ''
      });
    } catch (error) {
      console.error("Error adding scan:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    if (!user) return;
    if (!confirm('Are you sure you want to delete this scan?')) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'scans', scanId));
    } catch (error) {
      console.error("Error deleting scan:", error);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-brand-green bg-brand-green/10';
      case 'B': return 'text-blue-500 bg-blue-500/10';
      case 'C': return 'text-yellow-500 bg-yellow-500/10';
      case 'D': return 'text-orange-500 bg-orange-500/10';
      case 'F': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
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
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">User Profile</h1>
        </div>
        <button 
          onClick={() => setIsEditingInfo(true)}
          className="p-2 text-brand-orange hover:text-white transition-colors"
        >
          <User className="w-6 h-6" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32 scrollbar-hide">
        
        {/* Basic Info Summary */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-surface rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="flex items-center gap-6 mb-8 relative z-10">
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
              <p className="text-sm text-gray-500 font-medium">{profile?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 relative z-10">
            <div className="bg-black/20 rounded-3xl p-4 border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Age</p>
                <p className="text-sm font-bold text-white">{profile?.age || '--'} years</p>
              </div>
            </div>
            <div className="bg-black/20 rounded-3xl p-4 border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                {profile?.sex === 'female' ? <Venus className="w-5 h-5 text-purple-500" /> : <Mars className="w-5 h-5 text-purple-500" />}
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Sex</p>
                <p className="text-sm font-bold text-white capitalize">{profile?.sex || '--'}</p>
              </div>
            </div>
            <div className="bg-black/20 rounded-3xl p-4 border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center">
                <Ruler className="w-5 h-5 text-brand-green" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Height</p>
                <p className="text-sm font-bold text-white">{profile?.height || '--'} cm</p>
              </div>
            </div>
            <div className="bg-black/20 rounded-3xl p-4 border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <Weight className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Weight</p>
                <p className="text-sm font-bold text-white">{profile?.weight || '--'} kg</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Scan History Section */}
        <div className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-brand-orange" />
              <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Scan History</h2>
            </div>
            <button 
              onClick={() => setShowAddScan(true)}
              className="w-10 h-10 rounded-2xl bg-brand-orange flex items-center justify-center text-white shadow-lg shadow-brand-orange/20"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {scans.length === 0 ? (
              <div className="bg-brand-surface rounded-[32px] p-12 border border-white/5 border-dashed text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto">
                  <ScanLine className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-500 text-sm">No scan history found. Add your first scan to track progress.</p>
              </div>
            ) : (
              scans.map((scan, index) => (
                <motion.div 
                  key={scan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-brand-surface rounded-[32px] p-6 border border-white/5 shadow-2xl relative overflow-hidden group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-brand-orange/10 flex items-center justify-center">
                        <ScanLine className="w-6 h-6 text-brand-orange" />
                      </div>
                      <div>
                        <h3 className="text-lg font-display font-bold text-white tracking-tight">
                          {new Date(scan.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </h3>
                        <div className={`mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest w-fit ${getGradeColor(scan.qcGrade)}`}>
                          QC Grade: {scan.qcGrade}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteScan(scan.id)}
                      className="p-2 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-black/20 rounded-2xl p-4 border border-white/5 text-center">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Body Fat</p>
                      <p className="text-xl font-display font-bold text-brand-orange">{scan.bodyFat}%</p>
                    </div>
                    <div className="bg-black/20 rounded-2xl p-4 border border-white/5 text-center">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Fat Mass</p>
                      <p className="text-xl font-display font-bold text-white">{scan.fatMass}kg</p>
                    </div>
                    <div className="bg-black/20 rounded-2xl p-4 border border-white/5 text-center">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Lean Mass</p>
                      <p className="text-xl font-display font-bold text-brand-green">{scan.leanMass}kg</p>
                    </div>
                  </div>

                  {scan.notes && (
                    <div className="mt-4 p-4 bg-black/40 rounded-2xl border border-white/5">
                      <p className="text-xs text-gray-400 italic">"{scan.notes}"</p>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Edit Info Modal */}
      <AnimatePresence>
        {isEditingInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col"
          >
            <header className="px-6 pt-12 pb-6 flex items-center justify-between border-b border-white/5">
              <h2 className="text-2xl font-display font-bold text-white tracking-tight">Edit Profile</h2>
              <button onClick={() => setIsEditingInfo(false)} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Sex</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['male', 'female', 'other'].map((s) => (
                      <button
                        key={s}
                        onClick={() => setInfoForm({...infoForm, sex: s as any})}
                        className={`py-3 rounded-2xl font-bold text-sm border transition-all ${
                          infoForm.sex === s 
                            ? 'bg-brand-orange border-brand-orange text-white' 
                            : 'bg-brand-surface border-white/5 text-gray-500'
                        }`}
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Age</label>
                  <input 
                    type="number"
                    value={infoForm.age}
                    onChange={(e) => setInfoForm({...infoForm, age: Number(e.target.value)})}
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Weight (kg)</label>
                    <input 
                      type="number"
                      value={infoForm.weight}
                      onChange={(e) => setInfoForm({...infoForm, weight: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Height (cm)</label>
                    <input 
                      type="number"
                      value={infoForm.height}
                      onChange={(e) => setInfoForm({...infoForm, height: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5">
              <button 
                onClick={handleUpdateInfo}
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

      {/* Add Scan Modal */}
      <AnimatePresence>
        {showAddScan && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col"
          >
            <header className="px-6 pt-12 pb-6 flex items-center justify-between border-b border-white/5">
              <h2 className="text-2xl font-display font-bold text-white tracking-tight">New Composition Scan</h2>
              <button onClick={() => setShowAddScan(false)} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Scan Date</label>
                  <input 
                    type="date"
                    value={scanForm.date}
                    onChange={(e) => setScanForm({...scanForm, date: e.target.value})}
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Body Fat %</label>
                    <input 
                      type="number"
                      step="0.1"
                      value={scanForm.bodyFat}
                      onChange={(e) => setScanForm({...scanForm, bodyFat: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Weight (kg)</label>
                    <input 
                      type="number"
                      step="0.1"
                      value={scanForm.weight}
                      onChange={(e) => setScanForm({...scanForm, weight: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Fat Mass (kg)</label>
                    <input 
                      type="number"
                      step="0.1"
                      value={scanForm.fatMass}
                      onChange={(e) => setScanForm({...scanForm, fatMass: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Lean Mass (kg)</label>
                    <input 
                      type="number"
                      step="0.1"
                      value={scanForm.leanMass}
                      onChange={(e) => setScanForm({...scanForm, leanMass: Number(e.target.value)})}
                      className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-brand-orange transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">QC Grade</label>
                  <div className="grid grid-cols-5 gap-2">
                    {['A', 'B', 'C', 'D', 'F'].map((g) => (
                      <button
                        key={g}
                        onClick={() => setScanForm({...scanForm, qcGrade: g as any})}
                        className={`py-3 rounded-xl font-bold text-sm border transition-all ${
                          scanForm.qcGrade === g 
                            ? getGradeColor(g) + ' border-current' 
                            : 'bg-brand-surface border-white/5 text-gray-500'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Notes</label>
                  <textarea 
                    value={scanForm.notes}
                    onChange={(e) => setScanForm({...scanForm, notes: e.target.value})}
                    placeholder="e.g. DXA Scan at Elite Labs, felt hydrated"
                    className="w-full bg-brand-surface border border-white/5 rounded-2xl p-4 text-white font-medium outline-none focus:border-brand-orange transition-all min-h-[100px] resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5">
              <button 
                onClick={handleAddScan}
                disabled={isSaving}
                className="w-full py-5 bg-brand-orange text-white font-display font-bold text-lg rounded-2xl shadow-2xl shadow-brand-orange/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Log Scan Results
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
