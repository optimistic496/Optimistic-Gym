import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Layout } from './components/Layout';
import { Home } from './components/Home';
import { RoutineEditor } from './components/RoutineEditor';
import { Log } from './components/Log';
import { VoicePanel } from './components/VoicePanel';
import { WorkoutSession } from './components/WorkoutSession';
import { Dumbbell, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Routine } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('start');
  const [activeRoutine, setActiveRoutine] = useState<Routine | null>(null);
  const [isWorkoutInProgress, setIsWorkoutInProgress] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#050B14] text-white">
        <Dumbbell className="w-12 h-12 text-[#FF6321] animate-pulse mb-4" />
        <p className="text-sm font-mono tracking-tighter opacity-50 uppercase">Loading Session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#050B14] text-white p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xs space-y-8"
        >
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-[#FF6321] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(255,99,33,0.3)]">
              <Dumbbell className="w-10 h-10 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">WORKOUT<br /><span className="text-[#FF6321]">SESSION</span></h1>
            <p className="text-gray-400 text-sm leading-relaxed">Your distraction-free, voice-guided strength training companion.</p>
          </div>
          <button 
            onClick={handleLogin}
            className="w-full bg-white text-black font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-200 transition-colors"
          >
            <LogIn className="w-5 h-5" />
            Sign in with Google
          </button>
          <p className="text-[10px] text-gray-600 uppercase tracking-widest font-mono">MVP RELEASE v1.0</p>
        </motion.div>
      </div>
    );
  }

  if (isWorkoutInProgress && activeRoutine) {
    return (
      <WorkoutSession 
        routine={activeRoutine} 
        onComplete={() => {
          setIsWorkoutInProgress(false);
          setActiveTab('log');
        }}
        onCancel={() => setIsWorkoutInProgress(false)}
      />
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="pb-24"
        >
          {activeTab === 'start' && (
            <Home 
              onStartWorkout={(routine) => {
                setActiveRoutine(routine);
                setIsWorkoutInProgress(true);
              }} 
            />
          )}
          {activeTab === 'routines' && <RoutineEditor />}
          {activeTab === 'log' && <Log />}
          {activeTab === 'voice' && <VoicePanel />}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
