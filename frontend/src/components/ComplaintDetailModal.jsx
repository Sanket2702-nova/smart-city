import React, { useState } from 'react';
import { X, MapPin, CheckCircle2 } from 'lucide-react';

export default function ComplaintDetailModal({ user, complaint, departments, assignComplaint, resolveComplaint, onClose }) {
  const [selectedDept, setSelectedDept] = useState(complaint.departmentName || 'garbage');
  const [officerName, setOfficerName] = useState(complaint.officerName || 'Ramesh Kumar');
  const [priority, setPriority] = useState(complaint.priority || 'medium');
  const [showAssign, setShowAssign] = useState(false);

  const [notes, setNotes] = useState('');
  const [compImage, setCompImage] = useState('');
  const [showResolve, setShowResolve] = useState(false);

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    assignComplaint(complaint.id, selectedDept, officerName, priority);
    setShowAssign(false);
    onClose();
  };

  const handleResolveSubmit = (e) => {
    e.preventDefault();
    resolveComplaint(complaint.id, notes, compImage);
    setShowResolve(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md">
      <div className="w-full max-w-3xl p-8 rounded-2xl glass-modal flex flex-col gap-6 overflow-y-auto max-h-[90vh] no-scrollbar">
        <div className="flex justify-between items-start gap-4">
          <div>
            <span className="text-[10px] text-orange-450 font-bold uppercase tracking-wider capitalize">{complaint.category} Grievance Details</span>
            <h3 className="text-2xl font-display font-extrabold text-white mt-1">{complaint.title}</h3>
            <div className="flex gap-2.5 items-center mt-2 flex-wrap">
              <span className="py-0.5 px-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest text-slate-200 bg-white/[0.04] border border-white/5">
                Priority: {complaint.priority}
              </span>
              <span className="py-0.5 px-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest text-slate-200 bg-white/[0.04] border border-white/5">
                Status: {complaint.status}
              </span>
              <span className="text-xs text-slate-400 font-medium">Filed by {complaint.citizenName} on {new Date(complaint.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded bg-white/[0.04] border border-white/5 hover:bg-white/10 text-slate-200 transition-all hover:scale-105 shadow-sm">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-4">
            <div className="w-full h-56 rounded-xl overflow-hidden border border-white/5 bg-[#141C19]">
              <img src={complaint.imageUrl} alt={complaint.title} className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-1">Grievance Description</span>
              <p className="text-sm text-slate-200 leading-relaxed bg-white/[0.02] p-4 rounded-xl border border-white/5 shadow-sm">{complaint.description}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col gap-1.5 text-sm shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-orange-450" />GPS Location Coordinates</span>
                <strong className="text-white">{complaint.location.address}</strong>
                <span className="text-xs text-slate-400">Lat: {complaint.location.latitude} &bull; Lng: {complaint.location.longitude}</span>
              </div>

              {complaint.departmentName && (
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-1 text-sm shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Assigned Cell & Officer</span>
                  <div className="flex justify-between items-center text-white font-semibold">
                    <span className="capitalize">{complaint.departmentName} Department</span>
                    <span className="text-xs text-slate-400">Officer: {complaint.officerName}</span>
                  </div>
                </div>
              )}

              {complaint.status === 'resolved' && complaint.resolutionDetails && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-900/30 space-y-3 shadow-sm">
                  <span className="text-[10px] font-bold text-emerald-450 uppercase tracking-wide flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" />Resolution Proof</span>
                  <p className="text-xs text-emerald-300 italic">"{complaint.resolutionDetails.completionNotes}"</p>
                  {complaint.resolutionDetails.completionImageUrl && (
                    <div className="h-28 rounded-lg overflow-hidden border border-emerald-900/20 bg-[#141C19]">
                      <img src={complaint.resolutionDetails.completionImageUrl} className="w-full h-full object-cover" alt="Resolution" />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
              {user.role === 'admin' && complaint.status !== 'resolved' && (
                <>
                  <button 
                    onClick={() => setShowAssign(!showAssign)}
                    className="w-full py-2.5 px-4 rounded-xl bg-orange-600/80 hover:bg-orange-600 border border-orange-500/30 hover:scale-[1.01] transition-all font-semibold text-white text-sm shadow-md"
                  >
                    Assign Department / Dispatch Officer
                  </button>

                  {showAssign && (
                    <form onSubmit={handleAssignSubmit} className="p-4 rounded-xl bg-[#141C19]/50 border border-white/5 mt-2 space-y-3 text-sm shadow-inner">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Department</label>
                        <select 
                          value={selectedDept} onChange={e => setSelectedDept(e.target.value)}
                          className="w-full py-1.5 px-3 rounded glass-input text-xs capitalize"
                        >
                          {departments.map(d => (
                            <option key={d.id} value={d.name} className="bg-[#141C19] text-white">{d.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Officer Name</label>
                        <input 
                          type="text" required value={officerName} onChange={e => setOfficerName(e.target.value)}
                          className="w-full py-1.5 px-3 rounded glass-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Set Priority</label>
                        <select 
                          value={priority} onChange={e => setPriority(e.target.value)}
                          className="w-full py-1.5 px-3 rounded glass-input text-xs"
                        >
                          <option value="low" className="bg-[#141C19] text-white">Low</option>
                          <option value="medium" className="bg-[#141C19] text-white">Medium</option>
                          <option value="high" className="bg-[#141C19] text-white">High</option>
                          <option value="critical" className="bg-[#141C19] text-white">Critical</option>
                        </select>
                      </div>
                      <button type="submit" className="w-full py-2 rounded bg-orange-600/80 hover:bg-orange-600 border border-orange-500/30 hover:scale-[1.01] transition-all text-white text-xs font-semibold shadow-sm">
                        Confirm Assign Dispatch
                      </button>
                    </form>
                  )}
                </>
              )}

              {user.role === 'officer' && complaint.status === 'assigned' && (
                <>
                  <button 
                    onClick={() => setShowResolve(!showResolve)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-650/80 hover:bg-emerald-650 border border-emerald-500/30 hover:scale-[1.01] transition-all text-white font-semibold text-sm shadow-md"
                  >
                    Mark Resolved / Upload Proof
                  </button>

                  {showResolve && (
                    <form onSubmit={handleResolveSubmit} className="p-4 rounded-xl bg-[#141C19]/50 border border-white/5 mt-2 space-y-3 text-sm shadow-inner">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Resolution Actions Notes</label>
                        <textarea 
                          required value={notes} onChange={e => setNotes(e.target.value)}
                          rows="2" placeholder="Describe how the issue was fixed..."
                          className="w-full py-1.5 px-3 rounded glass-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Proof Image URL</label>
                        <input 
                          type="text" value={compImage} onChange={e => setCompImage(e.target.value)}
                          placeholder="e.g. Image showing cleanup"
                          className="w-full py-1.5 px-3 rounded glass-input text-xs"
                        />
                      </div>
                      <button type="submit" className="w-full py-2 rounded bg-emerald-650/85 hover:bg-emerald-650 border border-emerald-500/30 hover:scale-[1.01] transition-all text-white text-xs font-semibold shadow-sm">
                        Submit Resolution Evidence
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
