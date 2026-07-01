import React, { useState } from 'react';
import { MapPin, HelpCircle } from 'lucide-react';

export default function MapModule({ complaints }) {
  const [selectedPin, setSelectedPin] = useState(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
      <div className="lg:col-span-2 p-6 rounded-2xl glass-dark flex flex-col gap-4 shadow-lg">
        <h4 className="font-display font-semibold text-white">Spatial Grievances GPS Mapping</h4>
        
        <div className="h-96 w-full rounded-xl bg-white/[0.02] border border-white/5 overflow-hidden relative shadow-inner flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:24px_24px] opacity-35"></div>
          <div className="absolute inset-x-12 inset-y-16 border-2 border-dashed border-orange-500/30 rounded-full"></div>
          <div className="absolute inset-x-28 inset-y-32 border border-dashed border-emerald-650/15 rounded-full"></div>

          {complaints.map(c => {
            const topPercent = Math.max(10, Math.min(90, 100 - ((c.location.latitude - 19.0) / 0.25) * 100));
            const leftPercent = Math.max(10, Math.min(90, ((c.location.longitude - 72.8) / 0.15) * 100));

            return (
              <button
                key={c.id}
                onClick={() => setSelectedPin(c)}
                style={{ top: `${topPercent}%`, left: `${leftPercent}%` }}
                className={`absolute w-4.5 h-4.5 rounded-full flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-125 border ${
                  c.status === 'resolved' 
                    ? 'bg-emerald-500 border-emerald-300 shadow-md shadow-emerald-500/35' 
                    : c.status === 'assigned' 
                    ? 'bg-amber-500 border-amber-300 shadow-md shadow-amber-500/35 animate-pulse' 
                    : 'bg-red-500 border-red-300 shadow-md shadow-red-500/35 animate-ping'
                }`}
                title={c.title}
              >
                <MapPin className="w-2.5 h-2.5 text-slate-950 font-bold" />
              </button>
            );
          })}

          <div className="absolute bottom-3 left-3 py-1.5 px-3 rounded-lg bg-slate-900/60 border border-white/5 text-[10px] text-slate-350 space-y-1 shadow-md">
            <div><span className="inline-block w-2.5 h-2.5 bg-red-500 rounded-full mr-1.5 align-middle"></span>Pending Verify</div>
            <div><span className="inline-block w-2.5 h-2.5 bg-amber-500 rounded-full mr-1.5 align-middle"></span>Assigned Cell</div>
            <div><span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full mr-1.5 align-middle"></span>Resolved Action</div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl glass-dark flex flex-col gap-4 shadow-lg">
        <h4 className="font-display font-semibold text-white">Spatial Coordinates Info</h4>
        
        {selectedPin ? (
          <div className="space-y-4">
            <span className="text-[10px] text-orange-450 font-bold uppercase tracking-wider capitalize">{selectedPin.category} issue</span>
            <h5 className="font-display font-bold text-white text-base leading-tight">{selectedPin.title}</h5>
            
            <div className="h-32 w-full rounded-lg overflow-hidden border border-white/5 bg-[#141C19]">
              <img src={selectedPin.imageUrl} className="w-full h-full object-cover" alt="issue pin" />
            </div>

            <div className="space-y-1 text-sm">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Address location</span>
              <p className="text-slate-200 font-semibold">{selectedPin.location.address}</p>
              <span className="text-xs text-slate-450">Coordinates: {selectedPin.location.latitude}, {selectedPin.location.longitude}</span>
            </div>

            <div className="pt-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Status</span>
              <span className={`inline-block py-1 px-3 rounded-lg text-xs font-semibold uppercase border ${
                selectedPin.status === 'resolved' 
                  ? 'bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 shadow-sm' 
                  : 'bg-white/[0.04] border border-white/5 text-slate-350 shadow-sm'
              }`}>
                {selectedPin.status}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-6 text-slate-450">
            <HelpCircle className="w-8 h-8 text-slate-500 mb-2" />
            <p className="text-sm">Click on any map node coordinate to inspect details.</p>
          </div>
        )}
      </div>
    </div>
  );
}
