import React from 'react';
import { Sparkles, MessageSquare, TrendingUp, MapPin, ShieldAlert } from 'lucide-react';

export default function LandingPage({ onEnter }) {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 max-w-5xl mx-auto text-center gap-8 relative z-10">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 py-1 px-4 rounded-full bg-orange-500/15 backdrop-blur-sm border border-orange-500/30 text-orange-450 text-sm font-semibold animate-pulse">
          <Sparkles className="w-4 h-4" /> Final Year Academic Project Submission
        </div>
        <h1 className="text-5xl md:text-6xl font-display font-extrabold tracking-tight text-white leading-tight">
          AI-Powered <span className="bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-500 bg-clip-text text-transparent">Urban Management</span> System
        </h1>
        <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
          Smart City Dashboard bridges citizens and municipal cells. Integrates predictive category routing, interactive charts analytics, spatial issue grids, and SOS services.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full mt-4">
        <LandingCard 
          icon={<MessageSquare className="w-7 h-7 text-emerald-450" />}
          title="AI Complaint Classifier"
          desc="NLP auto-triage determines issue categories and urgency priorities automatically."
        />
        <LandingCard 
          icon={<TrendingUp className="w-7 h-7 text-orange-500" />}
          title="Interactive Analytics"
          desc="Recharts graphics present municipal resolution efficiency and department benchmarks."
        />
        <LandingCard 
          icon={<MapPin className="w-7 h-7 text-emerald-400" />}
          title="Geospatial Map Pins"
          desc="GPS tracking visualizes issue coordinates clusters and departmental service hubs."
        />
        <LandingCard 
          icon={<ShieldAlert className="w-7 h-7 text-red-400" />}
          title="Emergency SOS Hub"
          desc="Immediate crisis trigger notifies Ambulance, Fire, or Police centers instantly."
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mt-6">
        <button
          onClick={() => onEnter('login')}
          className="py-3.5 px-8 rounded-xl bg-orange-600/80 hover:bg-orange-600 text-white font-semibold text-lg border border-orange-500/30 shadow-lg shadow-orange-500/15 hover:scale-[1.02] transition-all duration-200"
        >
          Sign In Dashboard
        </button>
        <button
          onClick={() => onEnter('register')}
          className="py-3.5 px-8 rounded-xl bg-white/[0.04] backdrop-blur-sm hover:bg-white/10 text-slate-200 border border-white/5 hover:scale-[1.02] transition-all duration-200 shadow-sm"
        >
          Create Citizen Account
        </button>
      </div>
      
      <div className="text-slate-300 text-sm mt-4 bg-white/[0.02] backdrop-blur-md py-2 px-6 rounded-lg border border-white/5 shadow-sm">
        Prepared By: <strong className="text-white">Sanket Gala</strong> &nbsp;|&nbsp; Course: <strong className="text-white">M.Sc. IT</strong> &nbsp;|&nbsp; College Project Submission
      </div>
    </div>
  );
}

function LandingCard({ icon, title, desc }) {
  return (
    <div className="p-6 rounded-2xl glass-dark glass-hover text-left flex flex-col gap-3">
      <div className="p-3 bg-[#141C19]/50 border border-white/5 rounded-xl w-fit">{icon}</div>
      <h3 className="font-display font-semibold text-white text-lg">{title}</h3>
      <p className="text-sm text-slate-350 leading-relaxed">{desc}</p>
    </div>
  );
}
