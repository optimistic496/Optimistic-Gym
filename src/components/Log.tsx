import { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { collection, query, getDocs, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { WorkoutLog, UserProfile } from '../types';
import { Flame, Trophy, Calendar, ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';

export function Log() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;
      try {
        // Fetch logs
        const qLogs = query(
          collection(db, 'users', user.uid, 'logs'),
          orderBy('date', 'desc'),
          limit(100)
        );
        const snapLogs = await getDocs(qLogs);
        const logsData = snapLogs.docs.map(d => ({ id: d.id, ...d.data() } as WorkoutLog));
        setLogs(logsData);

        // Fetch profile
        const profDoc = await getDoc(doc(db, 'users', user.uid));
        if (profDoc.exists()) {
          setProfile(profDoc.data() as UserProfile);
        }

      } catch (e) {
        handleFirestoreError(e, 'list', 'logs_and_profile');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  if (loading) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col">
        <span className="text-[10px] text-[#FF6321] font-bold tracking-[0.2em] uppercase mb-1">Current Progress</span>
        <h2 className="text-4xl font-bold tracking-tight">{profile?.currentStreak || '0'} Day Streak!</h2>
      </div>

      {/* Streak Dots */}
      <div className="flex gap-2 justify-center py-2">
        {[...Array(7)].map((_, i) => (
          <div 
            key={i} 
            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${i < (profile?.currentStreak || 0) ? 'bg-[#FF6321] border-[#FF6321]' : 'border-white/5 bg-white/5'}`}
          >
            {i < (profile?.currentStreak || 0) && <Flame className="w-5 h-5 text-white fill-current" />}
          </div>
        ))}
      </div>

      {/* Calendar View */}
      <section className="hardware-card p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold tracking-tight uppercase">{format(currentMonth, 'MMMM yyyy')}</h3>
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
              className="p-1 hover:text-[#FF6321]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
              className="p-1 hover:text-[#FF6321]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <span key={i} className="text-[10px] font-bold text-gray-700 text-center uppercase">{d}</span>
          ))}
          {days.map((day, i) => {
            const hasLog = logs.some(l => isSameDay(parseISO(l.date), day));
            return (
              <div 
                key={i}
                className={`aspect-square flex flex-col items-center justify-center rounded-lg border relative ${hasLog ? 'bg-[#FF6321] border-[#FF6321] text-white' : 'border-white/5 bg-white/2 hover:bg-white/5 text-gray-500'}`}
              >
                <span className="text-xs font-bold">{format(day, 'd')}</span>
                {hasLog && <div className="w-1 h-1 bg-white rounded-full mt-0.5" />}
              </div>
            );
          })}
        </div>
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="hardware-card p-5 space-y-1">
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Longest Streak</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">{profile?.longestStreak || '0'}</span>
            <span className="text-[10px] text-gray-600 font-bold uppercase">Days</span>
          </div>
        </div>
        <div className="hardware-card p-5 space-y-1 text-right">
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Consistency</span>
          <div className="flex items-baseline justify-end gap-1">
            <span className="text-2xl font-bold text-[#FF6321]">86%</span>
          </div>
        </div>
      </div>

      <div className="hardware-card p-6 flex items-center justify-between group cursor-pointer hover:bg-white/5 transition-colors">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Total Completed 2026</span>
          <span className="text-3xl font-bold tracking-tighter block">{profile?.totalWorkouts || '0'} Workouts</span>
        </div>
        <div className="w-12 h-12 bg-[#FF6321]/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
          <Trophy className="w-6 h-6 text-[#FF6321]" />
        </div>
      </div>
    </div>
  );
}
