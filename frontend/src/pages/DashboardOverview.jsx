import React, { useEffect, useState } from 'react';
import { FileText, Clock, UserCheck, CheckCircle2, CloudSun, Wind } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const DEFAULT_COORDS = { latitude: 19.076, longitude: 72.8777, city: 'Mumbai' };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const title = label || payload[0].name;
    return (
      <div className="p-3.5 rounded-xl glass border border-white/10 shadow-2xl flex flex-col gap-1 text-xs">
        <p className="font-semibold text-white uppercase tracking-wider">{title}</p>
        <p className="text-orange-400 font-bold text-sm">Grievances: <span className="text-white">{payload[0].value}</span></p>
      </div>
    );
  }
  return null;
};

export default function DashboardOverview({ user, complaints, departments }) {
  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'pending').length;
  const assigned = complaints.filter(c => c.status === 'assigned').length;
  const resolved = complaints.filter(c => c.status === 'resolved').length;

  const categoryStats = complaints.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});

  const barData = Object.keys(categoryStats).map(cat => ({
    category: cat.toUpperCase(),
    Count: categoryStats[cat]
  }));

  const pieData = [
    { name: 'Pending', value: pending, color: '#64748B' },
    { name: 'Assigned', value: assigned, color: '#F59E0B' },
    { name: 'Resolved', value: resolved, color: '#10B981' }
  ].filter(i => i.value > 0);

  const [weatherFeed, setWeatherFeed] = useState({
    city: DEFAULT_COORDS.city,
    temp: '--°C',
    condition: 'Loading...',
    aqi: null,
    aqiText: 'Loading...',
  });

  useEffect(() => {
    let cancelled = false;

    const fetchEnvironmentData = async (latitude, longitude, fallbackCity) => {
      try {
        const res = await fetch(`/api/environment?lat=${latitude}&lng=${longitude}`);
        const data = await res.json();
        if (cancelled || !res.ok) return;

        setWeatherFeed({
          city: data.city || fallbackCity || 'Local',
          temp: data.temp ?? 'N/A',
          condition: data.condition ?? 'Unavailable',
          aqi: data.aqi ?? null,
          aqiText: data.aqiText ?? 'Unavailable',
        });
      } catch {
        if (!cancelled) {
          setWeatherFeed({
            city: fallbackCity || 'Local',
            temp: 'N/A',
            condition: 'Offline',
            aqi: null,
            aqiText: 'Unavailable',
          });
        }
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchEnvironmentData(pos.coords.latitude, pos.coords.longitude, 'Your Location'),
        () => fetchEnvironmentData(DEFAULT_COORDS.latitude, DEFAULT_COORDS.longitude, DEFAULT_COORDS.city),
        { timeout: 6000 }
      );
    } else {
      fetchEnvironmentData(DEFAULT_COORDS.latitude, DEFAULT_COORDS.longitude, DEFAULT_COORDS.city);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">      <div className="p-6 rounded-2xl glass-dark flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h3 className="text-2xl font-display font-bold text-white">Welcome back, {user.name}!</h3>
          <p className="text-slate-350 text-sm mt-1">Here is a summary of active city grievances and municipal maintenance records.</p>
        </div>
        
        <div className="flex gap-4 items-center">
          <div className="py-2 px-4 rounded-xl bg-white/[0.03] border border-white/5 text-slate-200 flex items-center gap-3 shadow-md">
            <CloudSun className="w-5 h-5 text-amber-500" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wide">{weatherFeed.city} Weather</span>
              <strong className="text-sm text-slate-200">{weatherFeed.temp} - {weatherFeed.condition}</strong>
            </div>
          </div>
          <div className="py-2 px-4 rounded-xl bg-white/[0.03] border border-white/5 text-slate-200 flex items-center gap-3 shadow-md">
            <Wind className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wide">Air Quality Index</span>
              <strong className="text-sm text-slate-200">
                {weatherFeed.aqi !== null ? `${weatherFeed.aqi} AQI (${weatherFeed.aqiText})` : weatherFeed.aqiText}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Complaints" value={total} color="border-blue-500 text-blue-400" icon={<FileText className="w-5 h-5" />} />
        <KPICard title="Pending Verification" value={pending} color="border-slate-500 text-slate-400" icon={<Clock className="w-5 h-5" />} />
        <KPICard title="Assigned & Active" value={assigned} color="border-amber-500 text-amber-400" icon={<UserCheck className="w-5 h-5" />} />
        <KPICard title="Issues Resolved" value={resolved} color="border-emerald-500 text-emerald-450" icon={<CheckCircle2 className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl glass-dark lg:col-span-2 flex flex-col gap-4">
          <h4 className="font-display font-semibold text-white text-lg">Grievances by Department Category</h4>
          <div className="h-64 w-full">
            {barData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <defs>
                     <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="0%" stopColor="#FB923C" stopOpacity={0.9}/>
                       <stop offset="100%" stopColor="#EA580C" stopOpacity={0.25}/>
                     </linearGradient>
                     <filter id="barGlow" x="-20%" y="-20%" width="140%" height="140%">
                       <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#EA580C" floodOpacity="0.45" />
                     </filter>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
                   <XAxis dataKey="category" stroke="#cbd5e1" fontSize={10} axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1' }} />
                   <YAxis stroke="#cbd5e1" fontSize={10} axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1' }} />
                   <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.03)', radius: 6 }} />
                   <Bar dataKey="Count" fill="url(#barGradient)" filter="url(#barGlow)" radius={[6, 6, 0, 0]} barSize={26} />
                 </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-450 text-sm">No issues registered for charting.</div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-dark flex flex-col gap-4">
          <h4 className="font-display font-semibold text-white text-lg">Resolution Status Share</h4>
          <div className="h-48 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-450 text-sm">No active statuses.</div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-200 mt-2">
            <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 mr-1.5"></span>Pending</div>
            <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5"></span>Assigned</div>
            <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 mr-1.5"></span>Resolved</div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl glass-dark">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display font-semibold text-white text-lg">Recent Grievances Queue</h4>
          <span className="text-xs text-slate-400 font-semibold">Total {complaints.length} tickets</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-slate-400 font-semibold text-xs">
                <th className="pb-3">Title / Grievance</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Priority</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {complaints.slice(0, 5).map(c => (
                <tr key={c.id} className="text-slate-300 hover:bg-white/5 transition-colors">
                  <td className="py-3.5 pr-4 font-semibold text-slate-200 truncate max-w-xs">{c.title}</td>
                  <td className="py-3.5 capitalize text-slate-400 text-xs">{c.category}</td>
                  <td className="py-3.5">
                    <span className={`inline-block py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      c.priority === 'critical' || c.priority === 'high' ? 'bg-red-950/40 text-red-400 border border-red-900/30' : 'bg-white/[0.04] border border-white/5 text-slate-350'
                    }`}>
                      {c.priority}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span className={`inline-flex items-center gap-1.5 text-xs ${
                      c.status === 'resolved' ? 'text-emerald-450 font-semibold' : c.status === 'assigned' ? 'text-orange-450 font-semibold' : 'text-slate-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        c.status === 'resolved' ? 'bg-emerald-500' : c.status === 'assigned' ? 'bg-orange-500' : 'bg-slate-500'
                      }`}></span>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right text-slate-400 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, color, icon }) {
  return (
    <div className={`p-6 rounded-2xl glass-dark glass-hover border-l-4 ${color} flex items-center justify-between shadow-sm`}>
      <div>
        <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider mb-1">{title}</span>
        <strong className="text-3xl font-display font-bold text-white">{value}</strong>
      </div>
      <div className="p-3 bg-[#141C19]/50 border border-white/5 rounded-xl text-slate-300">{icon}</div>
    </div>
  );
}
