import { Info, Volume2, Mic, Settings2, Sparkles, Wand2 } from 'lucide-react';

export function VoicePanel() {
  return (
    <div className="space-y-8 animate-in slide-in-from-bottom duration-300">
      <div className="flex flex-col">
        <span className="text-[10px] text-[#FF6321] font-bold tracking-[0.2em] uppercase mb-1">Feature Settings</span>
        <h2 className="text-4xl font-bold tracking-tight">Voice Engine</h2>
      </div>

      <section className="hardware-card p-6 space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF6321]/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FF6321] rounded-2xl flex items-center justify-center shadow-lg shadow-[#FF6321]/20">
            <Mic className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold">Text-to-Speech Active</h3>
            <p className="text-xs text-gray-500">System is ready to guide your session.</p>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Automatic Announcements</span>
            <div className="w-10 h-5 bg-[#FF6321] rounded-full relative">
              <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Rest Countdown Voice</span>
            <div className="w-10 h-5 bg-[#FF6321] rounded-full relative">
              <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-2">How it works</h3>
        <div className="space-y-3">
          <div className="hardware-card p-4 flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
               <Sparkles className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              The engine automatically announces your current exercise, set number, and target reps so you can keep your phone at a distance.
            </p>
          </div>
          <div className="hardware-card p-4 flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
               <Wand2 className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              When you tap <span className="text-white font-bold">DONE</span>, the voice triggers a rest countdown. It will alert you when rest is over and identify the next set.
            </p>
          </div>
        </div>
      </section>

      <div className="p-6 bg-[#FF6321]/5 rounded-2xl border border-[#FF6321]/10 flex flex-col items-center gap-2 text-center">
        <Info className="w-5 h-5 text-[#FF6321]" />
        <p className="text-[10px] text-[#FF6321] font-bold uppercase tracking-widest">Tip</p>
        <p className="text-xs text-gray-400">Ensure your device volume is turned up for the best experience. The engine uses your browser's native synthesis.</p>
      </div>
    </div>
  );
}
