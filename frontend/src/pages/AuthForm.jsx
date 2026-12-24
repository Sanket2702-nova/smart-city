import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function AuthForm({ mode, onSwitch, onLogin, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('citizen');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'login') {
      onLogin(email, password, role);
    } else {
      onRegister(name, email, password, 'citizen', phone);
    }
  };

  const setDemoCredential = (demoEmail, demoRole) => {
    setEmail(demoEmail);
    setPassword('password123');
    setRole(demoRole);
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-16 relative z-10">
      <div className="w-full max-w-md p-8 rounded-2xl glass-dark flex flex-col gap-6 relative shadow-lg">
        <button 
          onClick={() => onSwitch('landing')}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-1">
          <h2 className="text-3xl font-display font-bold text-white capitalize">{mode} Profile</h2>
          <p className="text-sm text-slate-350">Smart City Governance Access Point</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Full Name</label>
                <input 
                  type="text" required value={name} onChange={e => setName(e.target.value)}
                  placeholder="e.g. Rahul Patel" 
                  className="w-full py-2.5 px-4 rounded-xl glass-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Phone Number</label>
                <input 
                  type="text" required value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="e.g. +919876543210" 
                  className="w-full py-2.5 px-4 rounded-xl glass-input text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Email Address</label>
            <input 
              type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="e.g. citizen@gmail.com" 
              className="w-full py-2.5 px-4 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider mb-1.5">Password</label>
            <input 
              type="password" required value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full py-2.5 px-4 rounded-xl glass-input text-sm"
            />
          </div>

          {mode === 'login' && (
            <div>
              <label className="block text-xs font-semibold text-slate-355 uppercase tracking-wider mb-1.5">Portal Role</label>
              <select
                value={role} onChange={e => setRole(e.target.value)}
                className="w-full py-2.5 px-4 rounded-xl glass-input text-sm capitalize"
              >
                <option value="citizen" className="bg-[#141C19] text-white">Citizen User</option>
                <option value="officer" className="bg-[#141C19] text-white">Department Officer</option>
                <option value="admin" className="bg-[#141C19] text-white">Central Administrator</option>
              </select>
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-3 mt-2 rounded-xl bg-orange-600/80 hover:bg-orange-600 font-semibold text-white border border-orange-500/30 hover:scale-[1.01] transition-all shadow-lg shadow-orange-500/15"
          >
            {mode === 'login' ? 'Sign In Portal' : 'Register Citizen Account'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="border-t border-white/5 pt-4 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block text-center">Fast Demo Access Accounts</span>
            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => setDemoCredential('citizen@gmail.com', 'citizen')}
                className="py-1.5 px-2 text-[11px] rounded bg-white/[0.04] hover:bg-white/10 border border-white/5 text-slate-300 font-semibold truncate text-center transition-all shadow-sm"
              >
                Citizen Demo
              </button>
              <button 
                onClick={() => setDemoCredential('officer@smartcity.gov', 'officer')}
                className="py-1.5 px-2 text-[11px] rounded bg-white/[0.04] hover:bg-white/10 border border-white/5 text-slate-300 font-semibold truncate text-center transition-all shadow-sm"
              >
                Officer Demo
              </button>
              <button 
                onClick={() => setDemoCredential('admin@smartcity.gov', 'admin')}
                className="py-1.5 px-2 text-[11px] rounded bg-white/[0.04] hover:bg-white/10 border border-white/5 text-slate-300 font-semibold truncate text-center transition-all shadow-sm"
              >
                Admin Demo
              </button>
            </div>
          </div>
        )}

        <div className="text-center text-sm text-slate-400 pt-2">
          {mode === 'login' ? (
            <>Don't have an account? <button onClick={() => onSwitch('register')} className="text-orange-500 font-semibold hover:underline">Register here</button></>
          ) : (
            <>Already registered? <button onClick={() => onSwitch('login')} className="text-orange-500 font-semibold hover:underline">Log in here</button></>
          )}
        </div>
      </div>
    </div>
  );
}
