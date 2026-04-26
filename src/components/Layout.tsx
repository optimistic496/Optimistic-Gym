import React from 'react';
import { cn } from '../lib/utils';
import { Home as HomeIcon, Dumbbell, History, Settings2, ShieldQuestion, User as UserIcon, LogOut } from 'lucide-react';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'start', label: 'START', icon: HomeIcon },
    { id: 'routines', label: 'ROUTINES', icon: Dumbbell },
    { id: 'log', label: 'LOG', icon: History },
    { id: 'voice', label: 'VOICE', icon: Settings2 },
  ];

  return (
    <div className="min-h-screen max-w-md mx-auto relative overflow-hidden flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 pt-8 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#FF6321] rounded flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight uppercase">Workout Session</h1>
        </div>
        <div className="relative">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <Settings2 className="w-6 h-6" />
          </button>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-0 mt-2 w-48 bg-[#151E2B] border border-white/10 rounded-xl shadow-2xl p-2 z-30"
            >
              <button 
                onClick={() => auth.signOut()}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-sm text-red-400"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
              <div className="border-t border-white/5 my-2" />
              <div className="p-3">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">MVP v1.0.0</p>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#0D1521] border-t border-white/5 px-4 pb-8 pt-4 z-20">
        <div className="flex justify-between items-center">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all duration-300 relative px-4",
                activeTab === item.id ? "text-[#FF6321]" : "text-gray-500 hover:text-gray-300"
              )}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="tab-highlight"
                  className="absolute -top-4 left-0 right-0 h-1 bg-[#FF6321] rounded-full"
                />
              )}
              <item.icon className={cn("w-6 h-6", activeTab === item.id && "animate-pulse-subtle")} />
              <span className="text-[10px] font-bold tracking-widest leading-none">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
      
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-[#FF6321]/5 to-transparent pointer-events-none -z-10" />
    </div>
  );
}
