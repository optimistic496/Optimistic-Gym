import { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, setDoc } from 'firebase/firestore';
import { Routine, Exercise } from '../types';
import { Plus, Trash2, Edit2, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'motion/react';

export function RoutineEditor() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [activeRoutine, setActiveRoutine] = useState<Routine | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newSets, setNewSets] = useState(3);
  const [newReps, setNewReps] = useState(10);
  const [newRest, setNewRest] = useState(60);

  useEffect(() => {
    fetchRoutines();
  }, []);

  useEffect(() => {
    if (activeRoutine) {
      fetchExercises(activeRoutine.id);
    }
  }, [activeRoutine]);

  const fetchRoutines = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const q = collection(db, 'users', user.uid, 'routines');
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Routine));
      setRoutines(data);
      if (data.length > 0 && !activeRoutine) {
        setActiveRoutine(data[0]);
      }
    } catch (e) {
      handleFirestoreError(e, 'list', `users/${user.uid}/routines`);
    } finally {
      setLoading(false);
    }
  };

  const fetchExercises = async (routineId: string) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const q = collection(db, 'users', user.uid, 'routines', routineId, 'exercises');
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Exercise));
      setExercises(data.sort((a, b) => a.order - b.order));
    } catch (e) {
      handleFirestoreError(e, 'list', `exercises`);
    }
  };

  const handleAddRoutine = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const name = prompt("Enter Routine Name:");
    if (!name) return;
    try {
      const docRef = await addDoc(collection(db, 'users', user.uid, 'routines'), {
        name,
        createdAt: new Date().toISOString(),
        isDefault: routines.length === 0
      });
      fetchRoutines();
    } catch (e) {
      handleFirestoreError(e, 'create', 'routines');
    }
  };

  const handleAddExercise = async () => {
    const user = auth.currentUser;
    if (!user || !activeRoutine || !newExerciseName) return;
    try {
      await addDoc(collection(db, 'users', user.uid, 'routines', activeRoutine.id, 'exercises'), {
        name: newExerciseName,
        sets: newSets,
        reps: newReps,
        rest: newRest,
        weight: 0,
        order: exercises.length
      });
      setNewExerciseName('');
      fetchExercises(activeRoutine.id);
    } catch (e) {
      handleFirestoreError(e, 'create', 'exercises');
    }
  };

  const handleDeleteExercise = async (exId: string) => {
    const user = auth.currentUser;
    if (!user || !activeRoutine) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'routines', activeRoutine.id, 'exercises', exId));
      fetchExercises(activeRoutine.id);
    } catch (e) {
      handleFirestoreError(e, 'delete', 'exercise');
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      <div className="flex flex-col">
        <span className="text-[10px] text-[#FF6321] font-bold tracking-[0.2em] uppercase mb-1">Routine Editor</span>
        <div className="flex items-center justify-between">
          <h2 className="text-4xl font-bold tracking-tight">{activeRoutine?.name || 'No Routine'}</h2>
          <button onClick={handleAddRoutine} className="p-2 bg-white/5 rounded-full hover:bg-[#FF6321] transition-colors">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Routine Selector Dropdown */}
      {routines.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {routines.map(r => (
            <button 
              key={r.id}
              onClick={() => setActiveRoutine(r)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${activeRoutine?.id === r.id ? 'bg-[#FF6321] text-white' : 'bg-white/5 text-gray-500'}`}
            >
              {r.name}
            </button>
          ))}
        </div>
      )}

      {/* Add New Exercise Form */}
      <section className="hardware-card border-none bg-gradient-to-br from-[#151E2B] to-[#0D1521] p-6 space-y-6">
        <div className="flex items-center gap-2 text-[#FF6321]">
          <Plus className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Add New Exercise</span>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 font-bold uppercase ml-1">Exercise Name</label>
            <input 
              value={newExerciseName}
              onChange={e => setNewExerciseName(e.target.value)}
              placeholder="e.g. Arnold Press" 
              className="input-field" 
            />
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <Counter label="Sets" value={newSets} onChange={setNewSets} />
            <Counter label="Reps" value={newReps} onChange={setNewReps} />
            <Counter label="Rest (s)" value={newRest} onChange={setNewRest} step={5} />
          </div>

          <button 
            disabled={!newExerciseName}
            onClick={handleAddExercise}
            className="w-full hardware-button mt-4"
          >
            Add to Routine
          </button>
        </div>
      </section>

      {/* Current Exercises List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Current Exercises ({exercises.length})</h3>
          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-700">Drag to Reorder</span>
        </div>
        
        <div className="space-y-3">
          {exercises.map((ex, idx) => (
            <motion.div 
              layout
              key={ex.id}
              className="hardware-card p-4 flex items-center justify-between border-l-4 border-[#FF6321]"
            >
              <div className="space-y-1">
                <h4 className="font-bold text-lg leading-none">{ex.name}</h4>
                <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
                  <span><span className="text-[#FF6321] font-bold">{ex.sets}</span> SETS</span>
                  <span><span className="text-[#FF6321] font-bold">{ex.reps}</span> REPS</span>
                  <span><span className="text-[#FF6321] font-bold">{ex.rest}s</span> REST</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 text-gray-600 hover:text-white transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeleteExercise(ex.id)}
                  className="p-2 text-gray-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Counter({ label, value, onChange, step = 1 }: { label: string, value: number, onChange: (v: number) => void, step?: number }) {
  return (
    <div className="bg-white/5 border border-white/5 rounded-xl p-2 flex flex-col items-center">
      <span className="text-[9px] font-bold uppercase text-gray-600 mb-1">{label}</span>
      <div className="flex items-center justify-between w-full">
        <button onClick={() => onChange(Math.max(1, value - step))} className="p-1 hover:text-[#FF6321] transition-colors"><Minus className="w-4 h-4" /></button>
        <span className="text-xl font-bold font-mono">{value}</span>
        <button onClick={() => onChange(value + step)} className="p-1 hover:text-[#FF6321] transition-colors"><Plus className="w-4 h-4" /></button>
      </div>
    </div>
  );
}
