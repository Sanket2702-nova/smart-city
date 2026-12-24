import React, { useState, useRef } from 'react';
import { FileSpreadsheet, Plus, X, Sparkles, MapPin, Camera, Trash2 } from 'lucide-react';
import ComplaintDetailModal from '../components/ComplaintDetailModal';
import LocationPicker from '../components/LocationPicker';

export default function ComplaintsModule({ user, complaints, departments, addComplaint, assignComplaint, resolveComplaint }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('garbage');
  const [priority, setPriority] = useState('medium');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(19.076);
  const [lng, setLng] = useState(72.877);
  const [imageUrl, setImageUrl] = useState('');
  const [stampLocation, setStampLocation] = useState(true);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef(null);

  const [aiSuggestion, setAiSuggestion] = useState(null);
  const typingTimer = useRef(null);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    setPhotoError('');
    setIsProcessingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1024;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        if (stampLocation) {
          const barHeight = Math.max(46, Math.round(height * 0.1));
          ctx.fillStyle = 'rgba(10, 15, 12, 0.72)';
          ctx.fillRect(0, height - barHeight, width, barHeight);

          const fontSize = Math.max(12, Math.round(width * 0.018));
          const locText = address?.trim()
            ? address.trim().slice(0, 72)
            : `Pinned location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          const timeText = new Date().toLocaleString();

          ctx.fillStyle = '#fb923c';
          ctx.font = `bold ${fontSize}px sans-serif`;
          ctx.fillText(`Location: ${locText}`, 14, height - barHeight + fontSize + 8);

          ctx.fillStyle = '#e2e8f0';
          ctx.font = `${Math.max(11, fontSize - 2)}px sans-serif`;
          ctx.fillText(`Captured: ${timeText}`, 14, height - 10);
        }

        const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        setImageUrl(dataUrl);
        setIsProcessingPhoto(false);
      };
      img.onerror = () => {
        setPhotoError('Could not read the selected image.');
        setIsProcessingPhoto(false);
      };
      img.src = reader.result;
    };
    reader.onerror = () => {
      setPhotoError('Could not load the selected file.');
      setIsProcessingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDescChange = (e) => {
    const text = e.target.value;
    setDescription(text);

    clearTimeout(typingTimer.current);
    if (text.length > 10) {
      typingTimer.current = setTimeout(() => {
        const lowercase = text.toLowerCase();
        let cat = 'others';
        let prio = 'medium';
        
        if (lowercase.includes('garbage') || lowercase.includes('trash') || lowercase.includes('odor') || lowercase.includes('bin')) {
          cat = 'garbage';
          prio = 'medium';
        } else if (lowercase.includes('pothole') || lowercase.includes('road') || lowercase.includes('highway')) {
          cat = 'road';
          prio = 'high';
        } else if (lowercase.includes('leak') || lowercase.includes('pipe') || lowercase.includes('water')) {
          cat = 'water';
          prio = 'high';
        } else if (lowercase.includes('light') || lowercase.includes('bulb') || lowercase.includes('dark')) {
          cat = 'light';
          prio = 'medium';
        }

        setAiSuggestion({ category: cat, priority: prio, confidence: 94 });
      }, 800);
    } else {
      setAiSuggestion(null);
    }
  };

  const applyAISuggestion = () => {
    if (aiSuggestion) {
      setCategory(aiSuggestion.category);
      setPriority(aiSuggestion.priority);
      setAiSuggestion(null);
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    addComplaint({
      title,
      description,
      category,
      priority,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500',
      location: { address, latitude: lat, longitude: lng }
    });
    setTitle('');
    setDescription('');
    setAddress('');
    setImageUrl('');
    setShowAddForm(false);
  };

  const exportCSV = () => {
    let csv = 'ID,Title,Category,Priority,Status,Address,CitizenName,CreatedAt\n';
    complaints.forEach(c => {
      csv += `"${c.id}","${c.title.replace(/"/g, '""')}","${c.category}","${c.priority}","${c.status}","${c.location.address.replace(/"/g, '""')}","${c.citizenName}","${c.createdAt}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'smart_city_grievances_audit_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-display font-bold text-white">Grievance Registration Desk</h3>
          <p className="text-sm text-slate-350">View and track citizen reported issues or assign department tasks.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportCSV}
            className="py-2.5 px-4 rounded-xl bg-white/[0.04] backdrop-blur-sm hover:bg-white/10 border border-white/5 hover:scale-[1.01] transition-all text-sm font-semibold flex items-center gap-2 text-slate-250 shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV Sheet
          </button>

          {user.role === 'citizen' && (
            <button
              onClick={() => setShowAddForm(true)}
              className="py-2.5 px-4 rounded-xl bg-orange-600/80 hover:bg-orange-600 border border-orange-500/30 hover:scale-[1.01] transition-all text-sm font-semibold flex items-center gap-2 text-white shadow-lg shadow-orange-550/15"
            >
              <Plus className="w-4 h-4" /> File New Complaint
            </button>
          )}
        </div>
      </div>

      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md">
          <div className="w-full max-w-2xl p-8 rounded-2xl glass-modal flex flex-col gap-5 overflow-y-auto max-h-[90vh] no-scrollbar">
            <div className="flex justify-between items-center">
              <h4 className="font-display font-bold text-xl text-white">File Civic Grievance</h4>
              <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Grievance Title</label>
                <input 
                  type="text" required value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Broken water pipeline leaking on street corner"
                  className="w-full py-2.5 px-4 rounded-xl glass-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Describe the Issue</label>
                <textarea 
                  required value={description} onChange={handleDescChange}
                  rows="3"
                  placeholder="Explain details here. AI triage will recommend categories based on text inputs..."
                  className="w-full py-2.5 px-4 rounded-xl glass-input text-sm"
                />
              </div>

              {aiSuggestion && (
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-900/30 flex items-center justify-between text-sm text-emerald-450 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-450 animate-spin" />
                    <span>AI auto-classification: Category <strong className="capitalize">"{aiSuggestion.category}"</strong> &bull; Priority <strong className="capitalize">"{aiSuggestion.priority}"</strong></span>
                  </div>
                  <button 
                    type="button" 
                    onClick={applyAISuggestion}
                    className="py-1 px-3 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-semibold"
                  >
                    Apply Suggestion
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Category</label>
                  <select 
                    value={category} onChange={e => setCategory(e.target.value)}
                    className="w-full py-2.5 px-4 rounded-xl glass-input text-sm capitalize"
                  >
                    <option value="garbage" className="bg-[#141C19] text-white">Garbage / Waste Disposal</option>
                    <option value="road" className="bg-[#141C19] text-white">Road Damage / Potholes</option>
                    <option value="traffic" className="bg-[#141C19] text-white">Traffic Violations</option>
                    <option value="water" className="bg-[#141C19] text-white">Water Leakage / Supply</option>
                    <option value="light" className="bg-[#141C19] text-white">Street Light Faults</option>
                    <option value="parking" className="bg-[#141C19] text-white">Illegal Parking</option>
                    <option value="toilet" className="bg-[#141C19] text-white">Public Toilet Maintenance</option>
                    <option value="sewage" className="bg-[#141C19] text-white">Sewage Blockage</option>
                    <option value="pollution" className="bg-[#141C19] text-white">Industrial Pollution</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Urgency Priority</label>
                  <select 
                    value={priority} onChange={e => setPriority(e.target.value)}
                    className="w-full py-2.5 px-4 rounded-xl glass-input text-sm capitalize"
                  >
                    <option value="low" className="bg-[#141C19] text-white">Low (Standard SLA)</option>
                    <option value="medium" className="bg-[#141C19] text-white">Medium (Moderate Alert)</option>
                    <option value="high" className="bg-[#141C19] text-white">High (High Risk)</option>
                    <option value="critical" className="bg-[#141C19] text-white">Critical (Immediate Repair)</option>
                  </select>
                </div>
              </div>

              <LocationPicker
                address={address}
                lat={lat}
                lng={lng}
                onChange={({ address: nextAddress, lat: nextLat, lng: nextLng }) => {
                  setAddress(nextAddress);
                  setLat(nextLat);
                  setLng(nextLng);
                }}
              />

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider">
                    Photo Evidence
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={stampLocation}
                      onChange={(e) => setStampLocation(e.target.checked)}
                      className="rounded accent-orange-500"
                    />
                    Stamp location &amp; time
                  </label>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />

                {imageUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/30">
                    <img src={imageUrl} alt="Evidence preview" className="w-full max-h-56 object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/70 hover:bg-red-600/90 text-white transition-colors"
                      title="Remove photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isProcessingPhoto}
                      className="py-3 px-4 rounded-xl bg-white/[0.04] hover:bg-orange-500/15 border border-dashed border-white/20 hover:border-orange-500/50 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                    >
                      <Camera className="w-4 h-4 text-orange-400" />
                      {isProcessingPhoto ? 'Processing...' : 'Upload / Take Photo'}
                    </button>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Or paste image URL (optional)"
                      className="w-full py-2.5 px-4 rounded-xl glass-input text-xs"
                    />
                  </div>
                )}

                {photoError && <p className="text-xs text-amber-300">{photoError}</p>}
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button 
                  type="button" onClick={() => setShowAddForm(false)}
                  className="py-2.5 px-5 rounded-xl bg-white/[0.04] text-slate-200 hover:bg-white/10 border border-white/5 hover:scale-[1.01] transition-all font-semibold shadow-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="py-2.5 px-5 rounded-xl bg-orange-600/80 text-white hover:bg-orange-600 border border-orange-500/30 hover:scale-[1.01] transition-all font-semibold shadow-lg shadow-orange-550/15"
                >
                  File Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {complaints.map(c => (
          <div 
            key={c.id} 
            onClick={() => setSelectedComplaint(c)}
            className="group rounded-2xl glass-dark glass-hover overflow-hidden flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="h-44 w-full bg-[#E5E8E4] overflow-hidden relative">
                <img 
                  src={c.imageUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500'} 
                  alt={c.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  <span className={`py-0.5 px-2 rounded-lg text-[9px] font-bold uppercase tracking-widest text-white ${
                    c.priority === 'critical' || c.priority === 'high' ? 'bg-red-600 shadow-md' : 'bg-white/60 backdrop-blur-sm border border-slate-800/10 text-slate-700'
                  }`}>
                    {c.priority}
                  </span>
                </div>
                
                <div className="absolute bottom-3 right-3">
                  <span className={`py-1 px-3 rounded-lg text-xs font-semibold shadow-md flex items-center gap-1.5 border capitalize ${
                    c.status === 'resolved' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : c.status === 'assigned' 
                      ? 'bg-orange-50 text-orange-850 border-orange-200' 
                      : 'bg-white/60 backdrop-blur-sm text-slate-700 border-slate-800/10'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      c.status === 'resolved' ? 'bg-emerald-500' : c.status === 'assigned' ? 'bg-orange-500' : 'bg-slate-450'
                    }`}></span>
                    {c.status}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-2">
                <span className="text-[10px] text-orange-655 font-bold uppercase tracking-wider">{c.category} department</span>
                <h4 className="font-display font-bold text-slate-800 text-base leading-snug line-clamp-1">{c.title}</h4>
                <p className="text-slate-650 text-xs line-clamp-2 leading-relaxed">{c.description}</p>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800/10 bg-transparent flex justify-between items-center text-xs text-slate-600">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{c.location.address.split(',')[0]}</span>
              <span>{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      {selectedComplaint && (
        <ComplaintDetailModal 
          user={user} 
          complaint={selectedComplaint} 
          departments={departments}
          assignComplaint={assignComplaint}
          resolveComplaint={resolveComplaint}
          onClose={() => setSelectedComplaint(null)} 
        />
      )}
    </div>
  );
}
