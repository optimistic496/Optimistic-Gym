import { useState, useEffect, useRef } from 'react';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, increment, getDoc, setDoc } from 'firebase/firestore';
import { Routine, Exercise } from '../types';
import { Check, X, Timer, ChevronRight, Mic, Volume2, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

interface WorkoutSessionProps {
  routine: Routine;
  onComplete: () => void;
  onCancel: () => void;
}

export function WorkoutSession({ routine, onComplete, onCancel }: WorkoutSessionProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [weight, setWeight] = useState(0);
  const [reps, setReps] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [totalVolume, setTotalVolume] = useState(0);
  const startTime = useRef(Date.now());

  const currentExercise = exercises[currentIndex];

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const q = collection(db, 'users', user.uid, 'routines', routine.id, 'exercises');
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Exercise));
      const sorted = data.sort((a, b) => a.order - b.order);
      setExercises(sorted);
      if (sorted.length > 0) {
        setWeight(sorted[0].weight || 0);
        setReps(sorted[0].reps || 0);
        speak(`Starting session. First exercise: ${sorted[0].name}. ${sorted[0].sets} sets of ${sorted[0].reps} reps.`);
      }
    } catch (e) {
      handleFirestoreError(e, 'get', 'exercises');
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = window.speechSynthesis.getVoices().find(v => v.lang.startsWith('en')) || null;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    let timer: any;
    if (isResting && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isResting && timeLeft === 0) {
      setIsResting(false);
      speak(`Rest finished. Get ready for ${currentExercise.name} Set ${currentSet}.`);
    }
    return () => clearInterval(timer);
  }, [isResting, timeLeft]);

  const handleSetDone = () => {
    const addedVolume = weight * reps;
    setTotalVolume(prev => prev + addedVolume);

    if (currentSet < currentExercise.sets) {
      // Start rest
      setTimeLeft(currentExercise.rest);
      setIsResting(true);
      setCurrentSet(prev => prev + 1);
      speak(`Set ${currentSet} complete. Rest for ${currentExercise.rest} seconds.`);
    } else {
      // Finished all sets of this exercise
      if (currentIndex < exercises.length - 1) {
        // Move to next exercise
        const nextEx = exercises[currentIndex + 1];
        setTimeLeft(currentExercise.rest); // Rest after last set
        setIsResting(true);
        setCurrentIndex(prev => prev + 1);
        setCurrentSet(1);
        setWeight(nextEx.weight || 0);
        setReps(nextEx.reps || 0);
        speak(`All sets of ${currentExercise.name} complete. Next up: ${nextEx.name}.`);
      } else {
        // Workout complete!
        finishWorkout();
      }
    }
  };

  const finishWorkout = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const duration = Math.round((Date.now() - startTime.current) / 60000);
    const volumeInTons = totalVolume / 1000;

    try {
      // Add log
      await addDoc(collection(db, 'users', user.uid, 'logs'), {
        date: new Date().toISOString(),
        routineName: routine.name,
        duration: duration,
        volume: volumeInTons
      });

      // Update profile
      const profRef = doc(db, 'users', user.uid);
      const profSnap = await getDoc(profRef);
      if (profSnap.exists()) {
        const data = profSnap.data();
        const lastDate = data.lastWorkoutDate;
        const today = format(new Date(), 'yyyy-MM-dd');
        let newStreak = (data.currentStreak || 0) + 1;
        
        // Simple streak logic: check if last workout was yesterday
        if (lastDate) {
          const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
          if (lastDate !== yesterday && lastDate !== today) {
            newStreak = 1;
          } else if (lastDate === today) {
            newStreak = data.currentStreak || 1;
          }
        }

        await updateDoc(profRef, {
          totalWorkouts: increment(1),
          lastWorkoutDate: today,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, data.longestStreak || 0)
        });
      } else {
        await setDoc(profRef, {
          uid: user.uid,
          displayName: user.displayName || 'User',
          totalWorkouts: 1,
          lastWorkoutDate: format(new Date(), 'yyyy-MM-dd'),
          currentStreak: 1,
          longestStreak: 1
        });
      }

      speak(`Workout finished! You lifted ${volumeInTons.toFixed(1)} tons in ${duration} minutes. Great job!`);
      onComplete();
    } catch (e) {
      handleFirestoreError(e, 'create', 'workout_complete');
    }
  };

  if (loading || !currentExercise) return null;

  return (
    <div className="min-h-screen bg-[#050B14] flex flex-col pt-12">
      {/* Voice Active Bar */}
      <div className="px-6 mb-8">
        <div className="bg-white/5 border border-white/10 rounded-full py-3 flex items-center justify-center gap-3 animate-pulse">
          <Volume2 className="w-5 h-5 text-[#FF6321]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#FF6321]">Voice Guidance Active</span>
        </div>
      </div>

      <main className="flex-1 px-6 space-y-8 flex flex-col">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mb-1">Current Exercise</span>
          <h2 className="text-5xl font-bold tracking-tight text-[#FF6321]">{currentExercise.name}</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="hardware-card border-l-4 border-l-[#FF6321] p-6 space-y-2">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Set</span>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold">{currentSet}</span>
              <span className="text-2xl text-gray-700 font-bold">/{currentExercise.sets}</span>
            </div>
          </div>
          <div className="hardware-card border-l-4 border-l-white/20 p-6 space-y-2">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Weight (kg)</span>
            <div className="flex items-center justify-between">
              <span className="text-5xl font-bold">{weight}</span>
              <div className="flex flex-col gap-1">
                <button onClick={() => setWeight(prev => prev + 1)} className="p-1 bg-white/5 rounded hover:bg-white/10"><Plus className="w-4 h-4" /></button>
                <button onClick={() => setWeight(prev => Math.max(0, prev - 1))} className="p-1 bg-white/5 rounded hover:bg-white/10"><Minus className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        </div>

        <div className="hardware-card flex flex-col items-center justify-center py-10 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF6321]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-4">Reps Performed</span>
          <div className="flex items-center gap-12 z-10">
            <button 
              onClick={() => setReps(prev => Math.max(0, prev - 1))}
              className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <Minus className="w-8 h-8" />
            </button>
            <span className="text-7xl font-bold font-mono tracking-tighter">{reps}</span>
            <button 
              onClick={() => setReps(prev => prev + 1)}
              className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <Plus className="w-8 h-8" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-end pb-12 gap-6">
          <AnimatePresence mode="wait">
            {isResting ? (
              <motion.div 
                key="resting"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="bg-[#151E2B] border border-[#FF6321]/30 rounded-2xl p-6 flex flex-col items-center gap-4"
              >
                <div className="flex items-center gap-3">
                  <Timer className="w-6 h-6 text-[#FF6321] animate-spin" />
                  <span className="text-lg font-bold tracking-widest uppercase">Resting...</span>
                </div>
                <span className="text-6xl font-mono font-bold tracking-tighter">
                  {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                </span>
                <button 
                  onClick={() => setIsResting(false)}
                  className="px-6 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/10"
                >
                  Skip Rest
                </button>
              </motion.div>
            ) : (
              <motion.button 
                key="done"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                onClick={handleSetDone}
                className="w-full py-8 bg-[#FF6321] text-white rounded-3xl font-bold text-2xl uppercase tracking-tighter flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,99,33,0.3)] active:scale-95 transition-all"
              >
                <Check className="w-8 h-8" strokeWidth={3} />
                DONE
              </motion.button>
            )}
          </AnimatePresence>

          <button 
            onClick={() => {
              if (confirm("Cancel session? Progress will be lost.")) onCancel();
            }}
            className="text-gray-500 font-bold uppercase tracking-widest text-[10px] hover:text-white transition-colors"
          >
            Cancel Session
          </button>
        </div>
      </main>

      {/* Pro Tip Floating Card */}
      {currentExercise.proTip && !isResting && (
        <div className="px-6 pb-6">
          <div className="hardware-card border-none bg-gradient-to-r from-[#151E2B] to-[#1a2b3b] p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6321]/5 blur-3xl -z-10" />
            <span className="text-[9px] text-[#FF6321] font-bold uppercase tracking-[0.2em] block mb-1">Pro Tip</span>
            <p className="text-xs text-gray-300 leading-relaxed italic">"{currentExercise.proTip}"</p>
          </div>
        </div>
      )}
    </div>
  );
}
