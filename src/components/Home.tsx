import { useEffect, useState } from 'react';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { Routine, UserProfile } from '../types';
import { Play, Coffee, Flame, Clock, Weight, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeProps {
  onStartWorkout: (routine: Routine) => void;
}

export function Home({ onStartWorkout }: HomeProps) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        // Fetch routines
        const q = query(collection(db, 'users', user.uid, 'routines'));
        const querySnapshot = await getDocs(q);
        const routinesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Routine));
        setRoutines(routinesData);

        // Fetch profile
        const profileDoc = await getDoc(doc(db, 'users', user.uid));
        if (profileDoc.exists()) {
          setProfile(profileDoc.data() as UserProfile);
        }
      } catch (error) {
        handleFirestoreError(error, 'get', `users/${user.uid}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return (
    <div className="flex justify-center p-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6321]"></div>
    </div>
  );

  const defaultRoutine = routines.find(r => r.isDefault) || routines[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Active Program Hero */}
      <section className="space-y-4">
        <div className="flex flex-col">
          <span className="text-[10px] text-[#FF6321] font-bold tracking-[0.2em] uppercase mb-1">Current Program</span>
          <h2 className="text-4xl font-bold tracking-tight">{defaultRoutine?.name || 'No Routine Selected'}</h2>
        </div>
        
        <div className="relative group">
          <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-white/5 border border-white/10">
            <img 
              src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=800&auto=format&fit=crop" 
              alt="Dumbbells" 
              className="w-full h-full object-cover mix-blend-overlay opacity-60 transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute top-4 right-4 flex gap-2">
            <span className="px-3 py-1 bg-[#151E2B]/80 backdrop-blur-sm border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-tighter">45 MIN</span>
            <span className="px-3 py-1 bg-[#151E2B]/80 backdrop-blur-sm border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-tighter">STRENGTH</span>
          </div>
        </div>

        {defaultRoutine ? (
          <button 
            onClick={() => onStartWorkout(defaultRoutine)}
            className="w-full hardware-button group"
          >
            <Play className="w-5 h-5 mr-3 fill-current transition-transform group-hover:translate-x-1" />
            Start Today's Session
          </button>
        ) : (
          <div className="p-4 bg-white/5 rounded-xl border border-dashed border-white/20 text-center">
            <p className="text-gray-500 text-sm italic">Create a routine in the Routines tab to get started.</p>
          </div>
        )}
      </section>

      {/* Stats Cards */}
      <section className="grid grid-cols-2 gap-4">
        <div className="hardware-card p-5 space-y-2 col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Last Session: Yesterday</span>
            <ChevronRight className="w-4 h-4 text-gray-700" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-bold tracking-tighter">12.4</span>
            <span className="text-gray-500 font-bold uppercase text-[10px] tracking-widest">Tons Lifted</span>
          </div>
        </div>

        <div className="hardware-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Duration</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold">52</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Min</span>
          </div>
        </div>

        <div className="hardware-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-gray-600">
            <Flame className="w-4 h-4 text-[#FF6321]" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Streak</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold">{profile?.currentStreak || '0'}</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Days</span>
          </div>
        </div>
      </section>

      {/* Donation */}
      <section className="py-8 border-t border-white/5 text-center">
        <p className="text-xs text-gray-500 leading-relaxed mb-6">Support the development of professional<br />training tools.</p>
        <button className="inline-flex items-center gap-3 px-8 py-4 border-2 border-white/10 rounded-2xl hover:bg-white/5 transition-all active:scale-95 group">
          <Coffee className="w-5 h-5 text-[#FF6321] group-hover:animate-bounce" />
          <span className="font-bold tracking-tight">Buy Me a Coffee</span>
        </button>
      </section>
    </div>
  );
}
