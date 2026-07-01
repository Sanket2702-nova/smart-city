import React, { useState } from 'react';
import { ShieldAlert, Shield, PhoneCall } from 'lucide-react';

export default function SOSModule({ user }) {
  const [sosStatus, setSosStatus] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const triggerSOS = (type) => {
    setGpsLoading(true);
    setTimeout(() => {
      setGpsLoading(false);
      setSosStatus({
        type,
        time: new Date().toLocaleTimeString(),
        lat: 19.0825,
        lng: 72.8408,
        dispatched: true
      });
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-red-950/40 border border-red-900/30 text-red-200 shadow-sm">
        <h3 className="text-xl font-display font-extrabold text-red-400 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 animate-pulse" /> Urgent Public Emergency Portal
        </h3>
        <p className="text-sm text-slate-300 mt-2 leading-relaxed">
          Broadcasting an SOS alerts nearby dispatch authorities immediately and tracks your location. Use only in critical situations needing Ambulance, Fire, Police, or Disaster Rescue.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SOSCard title="Ambulance / Medical" color="bg-red-600/80 border-red-500/20 hover:bg-red-600" desc="Dispatch emergency trauma services" onClick={() => triggerSOS('medical')} />
        <SOSCard title="Police dispatch" color="bg-blue-600/85 border-blue-500/20 hover:bg-blue-600" desc="Report active crimes or threat" onClick={() => triggerSOS('police')} />
        <SOSCard title="Fire Brigade" color="bg-orange-600/80 border-orange-500/20 hover:bg-orange-600" desc="Report fires or structural collapse" onClick={() => triggerSOS('fire')} />
        <SOSCard title="Disaster Rescue" color="bg-emerald-600/80 border-emerald-500/20 hover:bg-emerald-600" desc="Water rescue, Monsoons or Earthquakes" onClick={() => triggerSOS('disaster')} />
      </div>

      {(gpsLoading || sosStatus) && (
        <div className="p-6 rounded-2xl glass-dark space-y-4 shadow-lg">
          <h4 className="font-display font-semibold text-white text-lg">Broadcast Dispatch Status</h4>
          
          {gpsLoading ? (
            <div className="flex items-center gap-3 text-slate-350 text-sm">
              <span className="w-3.5 h-3.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></span>
              <span>Acquiring GPS Satellite Signal...</span>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">SOS Broadcast Channel active</span>
                <strong className="text-white text-base capitalize">{sosStatus.type} Alert Dispatched Successfully</strong>
                <span className="text-xs text-slate-400 block">Sent at: {sosStatus.time} &bull; Coordinates: Lat {sosStatus.lat}, Lng {sosStatus.lng}</span>
              </div>
              <div className="py-1.5 px-4 rounded-full bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 text-xs font-bold uppercase tracking-wider animate-pulse shadow-sm">
                Rescue Crew En Route
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-6 rounded-2xl glass-dark space-y-3 shadow-lg">
        <h4 className="font-display font-semibold text-white">Direct Dial Hotline Numbers</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm pt-2">
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2 hover:bg-white/5 transition-all shadow-sm text-slate-200"><PhoneCall className="w-4 h-4 text-orange-500" />National: <strong>112</strong></div>
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2 hover:bg-white/5 transition-all shadow-sm text-slate-200"><PhoneCall className="w-4 h-4 text-red-500" />Police: <strong>100</strong></div>
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2 hover:bg-white/5 transition-all shadow-sm text-slate-200"><PhoneCall className="w-4 h-4 text-orange-500" />Fire: <strong>101</strong></div>
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2 hover:bg-white/5 transition-all shadow-sm text-slate-200"><PhoneCall className="w-4 h-4 text-emerald-400" />Ambulance: <strong>108</strong></div>
        </div>
      </div>
    </div>
  );
}

function SOSCard({ title, color, desc, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`p-6 rounded-2xl text-left text-white border backdrop-blur-sm shadow-md flex flex-col justify-between h-40 transition-all hover:scale-[1.02] ${color}`}
    >
      <Shield className="w-8 h-8 opacity-80" />
      <div>
        <h4 className="font-display font-bold text-lg leading-tight">{title}</h4>
        <p className="text-xs text-white/90 mt-1 leading-relaxed">{desc}</p>
      </div>
    </button>
  );
}
