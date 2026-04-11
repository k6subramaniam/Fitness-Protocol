import React from 'react';
import { motion } from 'motion/react';
import { 
  Info, 
  Trash2, 
  PlusCircle, 
  CheckCircle2, 
  Circle, 
  X,
  Brain,
  Timer
} from 'lucide-react';

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe: number;
  isCompleted: boolean;
  type?: 'warmup' | 'working' | 'dropset' | 'failure';
}

export interface ExerciseVariation {
  id: string;
  name: string;
  formDetails: string;
}

export interface ExerciseHistoryEntry {
  id: string;
  date: string;
  sets: WorkoutSet[];
}

export interface Exercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
  restSeconds: number;
  variations: ExerciseVariation[];
  history: ExerciseHistoryEntry[];
  technique?: string;
  instructions?: string;
}

export interface Routine {
  id: string;
  name: string;
  description?: string;
  tips?: string[];
  exercises: Exercise[];
}

interface ExerciseCardProps {
  ex: Exercise;
  exIndex: number;
  onRemove: (index: number) => void;
  onShowDetails: (ex: Exercise) => void;
  onToggleSet: (exIndex: number, setIndex: number) => void;
  onAddSet: (exIndex: number) => void;
  onRemoveSet: (exIndex: number, setIndex: number) => void;
  onUpdateSet: (exIndex: number, setIndex: number, field: 'weight' | 'reps', value: number) => void;
  onUpdateInstructions: (exIndex: number, value: string) => void;
  onAddVariation: (exIndex: number) => void;
  onRemoveVariation: (exIndex: number, vIndex: number) => void;
  onUpdateVariation: (exIndex: number, vIndex: number, field: 'name' | 'formDetails', value: string) => void;
  onSetVariationActive: (exIndex: number, vIndex: number) => void;
}

export const ExerciseCard = ({
  ex,
  exIndex,
  onRemove,
  onShowDetails,
  onToggleSet,
  onAddSet,
  onRemoveSet,
  onUpdateSet,
  onUpdateInstructions,
  onAddVariation,
  onRemoveVariation,
  onUpdateVariation,
  onSetVariationActive
}: ExerciseCardProps) => {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-brand-surface rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/20 relative group"
    >
      <button 
        onClick={() => onRemove(exIndex)}
        className="absolute top-4 right-4 z-20 p-2 bg-red-500/10 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 className="w-4 h-4" />
      </button>
      
      {/* Exercise Header with Image */}
      <div 
        className="relative h-44 w-full cursor-pointer"
        onClick={() => onShowDetails(ex)}
      >
        <img 
          src={`https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop&sig=${ex.id}`}
          alt={ex.name}
          className="w-full h-full object-cover opacity-60"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-brand-surface/40 to-transparent" />
        <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-display font-bold text-white tracking-tight">{ex.name}</h3>
              {ex.technique && ex.technique !== 'normal' && (
                <span className="px-2 py-0.5 rounded-md bg-brand-orange/20 text-brand-orange text-[8px] font-bold uppercase tracking-widest border border-brand-orange/20">
                  {ex.technique}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Timer className="w-3 h-3 text-brand-orange" />
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{ex.restSeconds}s Rest</p>
            </div>
          </div>
          <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-gray-400 group-hover:text-white transition-all">
            <Info className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="p-6 pt-2 space-y-6">
        {/* Sets Header */}
        <div className="grid grid-cols-4 gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest px-2">
          <div className="text-center">Weight</div>
          <div className="text-center">Reps</div>
          <div className="text-center">RPE</div>
          <div className="text-center">Status</div>
        </div>

        {/* Sets List */}
        <div className="space-y-3">
          {ex.sets.map((set, setIndex) => (
            <div 
              key={set.id} 
              className={`grid grid-cols-4 gap-4 items-center p-3 rounded-2xl transition-all duration-300 relative group/set ${
                set.isCompleted ? 'bg-brand-green/10 border border-brand-green/20' : 'bg-black/20 border border-white/5'
              }`}
            >
              {set.type === 'dropset' && (
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-orange rounded-full" />
              )}
              <input 
                type="number" 
                value={set.weight} 
                onChange={(e) => onUpdateSet(exIndex, setIndex, 'weight', Number(e.target.value))}
                className="bg-transparent text-center text-sm font-bold text-white focus:text-brand-orange outline-none" 
                placeholder="0"
              />
              <input 
                type="number" 
                value={set.reps} 
                onChange={(e) => onUpdateSet(exIndex, setIndex, 'reps', Number(e.target.value))}
                className="bg-transparent text-center text-sm font-bold text-white focus:text-brand-orange outline-none" 
                placeholder="0"
              />
              <div className="text-center text-sm text-white font-medium">{set.rpe}</div>
              <div className="flex justify-center items-center gap-2">
                <button 
                  onClick={() => onToggleSet(exIndex, setIndex)}
                  className={`transition-all active:scale-90 ${
                    set.isCompleted ? 'text-brand-green' : 'text-gray-600'
                  }`}
                >
                  {set.isCompleted ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
                </button>
                {ex.sets.length > 3 && (
                  <button 
                    onClick={() => onRemoveSet(exIndex, setIndex)}
                    className="absolute -right-2 -top-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover/set:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
          <button 
            onClick={() => onAddSet(exIndex)}
            className="w-full py-3 border border-dashed border-white/10 rounded-2xl text-[10px] font-bold text-gray-500 uppercase tracking-widest hover:border-brand-orange hover:text-brand-orange transition-all flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Add Set
          </button>
        </div>

        {/* Instructions */}
        <div className="space-y-3 pt-4 border-t border-white/5">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-brand-orange/50" />
            <h3 className="text-xs font-bold text-white uppercase tracking-widest opacity-50">Instructions</h3>
          </div>
          <textarea 
            placeholder="Add detailed instructions for this exercise..."
            value={ex.instructions || ''}
            onChange={(e) => onUpdateInstructions(exIndex, e.target.value)}
            className="w-full bg-black/30 border border-white/5 rounded-2xl p-4 text-xs text-gray-400 outline-none focus:border-brand-orange/50 min-h-[80px] resize-none transition-all"
          />
        </div>

        {/* Variations */}
        <div className="space-y-4 pt-4 border-t border-white/5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest opacity-50">Variations</h3>
            <button onClick={() => onAddVariation(exIndex)} className="text-brand-orange p-1">
              <PlusCircle className="w-5 h-5" />
            </button>
          </div>
          
          <div className="space-y-3">
            {ex.variations.map((v, vIndex) => (
              <div key={v.id} className="bg-black/30 rounded-2xl p-4 border border-white/5 space-y-3 group/var">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <input 
                      value={v.name}
                      onChange={(e) => onUpdateVariation(exIndex, vIndex, 'name', e.target.value)}
                      className="bg-transparent text-sm font-bold text-brand-orange outline-none w-full"
                    />
                    <button 
                      onClick={() => onSetVariationActive(exIndex, vIndex)}
                      className="text-[10px] font-bold text-white/40 hover:text-brand-orange transition-colors uppercase tracking-widest whitespace-nowrap"
                    >
                      Set Active
                    </button>
                  </div>
                  <button onClick={() => onRemoveVariation(exIndex, vIndex)} className="text-red-500/30 hover:text-red-500 transition-colors ml-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea 
                  placeholder="Form details (e.g. grip width, tempo)"
                  value={v.formDetails}
                  onChange={(e) => onUpdateVariation(exIndex, vIndex, 'formDetails', e.target.value)}
                  className="w-full bg-black/50 border border-white/5 rounded-xl p-3 text-xs text-gray-400 outline-none focus:border-brand-orange/50 min-h-[60px] resize-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
