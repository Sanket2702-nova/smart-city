import React from 'react';
import { Menu } from 'lucide-react';

export default function Header({ activeTab, isSidebarOpen, setIsSidebarOpen }) {
  return (
    <header className="h-16 bg-slate-900/35 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 z-10 shadow-md">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 rounded-lg bg-white/[0.04] border border-white/5 hover:bg-white/10 text-slate-350 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-display font-semibold text-white capitalize">
          {activeTab === 'ai-chatbot' ? 'AI Triage & Copilot' : `${activeTab} Management`}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-1.5 py-1 px-3 rounded-full bg-white/[0.04] border border-white/5 text-xs shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping"></span>
          <span className="text-slate-300 font-semibold">City API Gate Online</span>
        </div>
        <div className="text-sm text-slate-400">
          M.Sc. IT Project Framework
        </div>
      </div>
    </header>
  );
}
