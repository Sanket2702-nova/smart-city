import React, { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Clock,
  UserCheck,
  CheckCircle2,
  CloudSun,
  Wind,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  Flame,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  LabelList,
} from 'recharts';

const DEFAULT_COORDS = { latitude: 19.076, longitude: 72.8777, city: 'Mumbai' };

const CATEGORY_PALETTE = [
  { id: 'cat0', start: '#FB923C', end: '#EA580C', glow: '#F97316' },
  { id: 'cat1', start: '#34D399', end: '#059669', glow: '#10B981' },
  { id: 'cat2', start: '#60A5FA', end: '#2563EB', glow: '#3B82F6' },
  { id: 'cat3', start: '#FBBF24', end: '#D97706', glow: '#F59E0B' },
  { id: 'cat4', start: '#A78BFA', end: '#7C3AED', glow: '#8B5CF6' },
  { id: 'cat5', start: '#F472B6', end: '#DB2777', glow: '#EC4899' },
];

const PRIORITY_STYLES = {
  critical: { label: 'Critical', bar: 'from-rose-500 to-red-600', text: 'text-rose-400', dot: 'bg-rose-500' },
  high: { label: 'High', bar: 'from-orange-400 to-orange-600', text: 'text-orange-400', dot: 'bg-orange-500' },
  medium: { label: 'Medium', bar: 'from-amber-300 to-amber-500', text: 'text-amber-400', dot: 'bg-amber-400' },
  low: { label: 'Low', bar: 'from-emerald-400 to-emerald-600', text: 'text-emerald-400', dot: 'bg-emerald-400' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const title = label || payload[0].name;
  return (
    <div className="p-3.5 rounded-xl bg-[#0F1714]/95 backdrop-blur-xl border border-white/15 shadow-2xl min-w-[160px] text-xs space-y-2">
      <p className="font-display font-semibold text-white uppercase tracking-wider border-b border-white/10 pb-1.5">
        {title}
      </p>
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.swatch || '#FB923C' }}
              />
              {entry.name}
            </span>
            <span className="font-bold text-white tabular-nums">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function DashboardOverview({ user, complaints }) {
  const [barView, setBarView] = useState('stacked');
  const [activePieIndex, setActivePieIndex] = useState(null);

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'pending').length;
  const assigned = complaints.filter(c => c.status === 'assigned').length;
  const resolved = complaints.filter(c => c.status === 'resolved').length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const barData = useMemo(() => {
    const grouped = complaints.reduce((acc, c) => {
      const key = (c.category || 'other').toUpperCase();
      if (!acc[key]) {
        acc[key] = { category: key, Count: 0, Pending: 0, Assigned: 0, Resolved: 0 };
      }
      acc[key].Count += 1;
      if (c.status === 'resolved') acc[key].Resolved += 1;
      else if (c.status === 'assigned') acc[key].Assigned += 1;
      else acc[key].Pending += 1;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => b.Count - a.Count);
  }, [complaints]);

  const pieData = useMemo(
    () => [
      { name: 'Resolved', value: resolved, color: 'url(#pieResolved)', swatch: '#10B981', text: 'text-emerald-400', dot: 'bg-emerald-400' },
      { name: 'Assigned', value: assigned, color: 'url(#pieAssigned)', swatch: '#F59E0B', text: 'text-amber-400', dot: 'bg-amber-400' },
      { name: 'Pending', value: pending, color: 'url(#piePending)', swatch: '#64748B', text: 'text-slate-300', dot: 'bg-slate-400' },
    ],
    [pending, assigned, resolved]
  );

  const activePieSlices = pieData.filter(i => i.value > 0);
  const focusedSlice = activePieIndex !== null ? activePieSlices[activePieIndex] : null;

  const trendData = useMemo(() => {
    const byDay = {};
    complaints.forEach(c => {
      if (!c.createdAt) return;
      const d = new Date(c.createdAt);
      if (Number.isNaN(d.getTime())) return;
      const iso = d.toISOString().slice(0, 10);
      if (!byDay[iso]) {
        byDay[iso] = {
          iso,
          date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          Reported: 0,
          Resolved: 0,
        };
      }
      byDay[iso].Reported += 1;
      if (c.status === 'resolved') byDay[iso].Resolved += 1;
    });
    const sorted = Object.values(byDay).sort((a, b) => a.iso.localeCompare(b.iso));
    if (sorted.length === 1) {
      return [
        { date: 'Prev', Reported: 0, Resolved: 0 },
        sorted[0],
      ];
    }
    return sorted;
  }, [complaints]);

  const priorityData = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    complaints.forEach(c => {
      const p = (c.priority || 'low').toLowerCase();
      if (counts[p] !== undefined) counts[p] += 1;
    });
    return Object.entries(counts).map(([key, count]) => ({
      key,
      ...PRIORITY_STYLES[key],
      count,
      pct: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
  }, [complaints, total]);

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
        <div className="p-6 rounded-2xl glass-dark lg:col-span-2 flex flex-col gap-4 border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-orange-500/15 border border-orange-500/25 text-orange-400">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-display font-semibold text-white text-lg leading-tight">
                  Grievances by Department Category
                </h4>
                <p className="text-xs text-slate-400">
                  {barView === 'stacked' ? 'Status breakdown per department' : 'Total ticket volume per category'}
                </p>
              </div>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-black/30 border border-white/10 text-xs font-semibold">
              <button
                onClick={() => setBarView('stacked')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  barView === 'stacked'
                    ? 'bg-orange-500/90 text-white shadow-lg shadow-orange-500/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Stacked
              </button>
              <button
                onClick={() => setBarView('volume')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  barView === 'volume'
                    ? 'bg-orange-500/90 text-white shadow-lg shadow-orange-500/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Volume
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 18, right: 12, left: -18, bottom: 2 }} barCategoryGap="24%">
                  <defs>
                    {CATEGORY_PALETTE.map((c) => (
                      <linearGradient key={c.id} id={c.id} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={c.start} stopOpacity={1} />
                        <stop offset="100%" stopColor={c.end} stopOpacity={0.35} />
                      </linearGradient>
                    ))}
                    <linearGradient id="stackPending" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#94A3B8" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#475569" stopOpacity={0.65} />
                    </linearGradient>
                    <linearGradient id="stackAssigned" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FBBF24" stopOpacity={0.98} />
                      <stop offset="100%" stopColor="#EA580C" stopOpacity={0.7} />
                    </linearGradient>
                    <linearGradient id="stackResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34D399" stopOpacity={0.98} />
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.7} />
                    </linearGradient>
                    <filter id="barGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#F97316" floodOpacity="0.32" />
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
                  <XAxis
                    dataKey="category"
                    stroke="#94a3b8"
                    fontSize={11}
                    fontWeight={600}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#cbd5e1' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8' }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.04)', radius: 10 }} />

                  {barView === 'stacked' ? (
                    <>
                      <Bar dataKey="Pending" stackId="a" fill="url(#stackPending)" maxBarSize={42} radius={[0, 0, 6, 6]} />
                      <Bar dataKey="Assigned" stackId="a" fill="url(#stackAssigned)" maxBarSize={42} />
                      <Bar dataKey="Resolved" stackId="a" fill="url(#stackResolved)" maxBarSize={42} radius={[8, 8, 0, 0]} />
                    </>
                  ) : (
                    <Bar
                      dataKey="Count"
                      maxBarSize={46}
                      radius={[10, 10, 4, 4]}
                      filter="url(#barGlow)"
                      background={{ fill: 'rgba(255,255,255,0.03)', radius: 10 }}
                    >
                      {barData.map((_, idx) => (
                        <Cell key={`bar-${idx}`} fill={`url(#${CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length].id})`} />
                      ))}
                      <LabelList dataKey="Count" position="top" fill="#f8fafc" fontSize={11} fontWeight={700} />
                    </Bar>
                  )}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No issues registered for charting.
              </div>
            )}
          </div>

          {barView === 'stacked' && barData.length > 0 && (
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-300 border-t border-white/5">
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />Resolved</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />Assigned</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-slate-400" />Pending</span>
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl glass-dark flex flex-col gap-4 border border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-white text-lg leading-tight">Resolution Status</h4>
              <p className="text-xs text-slate-400">Hover a slice to inspect share</p>
            </div>
          </div>

          <div className="relative h-56 w-full flex items-center justify-center">
            {activePieSlices.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      <linearGradient id="pieResolved" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                      <linearGradient id="pieAssigned" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#EA580C" />
                      </linearGradient>
                      <linearGradient id="piePending" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#94A3B8" />
                        <stop offset="100%" stopColor="#475569" />
                      </linearGradient>
                      <filter id="donutGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#10B981" floodOpacity="0.25" />
                      </filter>
                    </defs>
                    <Pie
                      data={activePieSlices}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={88}
                      paddingAngle={5}
                      cornerRadius={8}
                      stroke="rgba(15,23,20,0.9)"
                      strokeWidth={2}
                      dataKey="value"
                      filter="url(#donutGlow)"
                      onMouseEnter={(_, idx) => setActivePieIndex(idx)}
                      onMouseLeave={() => setActivePieIndex(null)}
                    >
                      {activePieSlices.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          opacity={activePieIndex === null || activePieIndex === index ? 1 : 0.45}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-display font-extrabold text-white leading-none tabular-nums">
                    {focusedSlice
                      ? `${total > 0 ? Math.round((focusedSlice.value / total) * 100) : 0}%`
                      : `${resolutionRate}%`}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                    {focusedSlice ? `${focusedSlice.name} (${focusedSlice.value})` : 'Resolved Rate'}
                  </span>
                </div>
              </>
            ) : (
              <div className="text-slate-400 text-sm">No active statuses.</div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {pieData.map((item) => {
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              return (
                <div
                  key={item.name}
                  className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 text-center"
                >
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                    {item.name}
                  </div>
                  <div className={`text-sm font-bold mt-0.5 tabular-nums ${item.text}`}>
                    {item.value} <span className="text-[10px] font-medium text-slate-400">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl glass-dark lg:col-span-2 flex flex-col gap-4 border border-white/10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-display font-semibold text-white text-lg leading-tight">
                  Intake vs. Resolution Trend
                </h4>
                <p className="text-xs text-slate-400">Daily reported grievances compared with resolved tickets</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-400" />Reported</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />Resolved</span>
            </div>
          </div>

          <div className="h-56 w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaReported" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FB923C" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#FB923C" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="areaResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34D399" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#34D399" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#cbd5e1' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="Reported"
                    stroke="#FB923C"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaReported)"
                    activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2, fill: '#F97316' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Resolved"
                    stroke="#34D399"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaResolved)"
                    activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2, fill: '#10B981' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                Not enough trend data yet.
              </div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-dark flex flex-col gap-4 border border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-white text-lg leading-tight">Priority Breakdown</h4>
              <p className="text-xs text-slate-400">Urgency mix across all tickets</p>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-4">
            {priorityData.map((p) => (
              <div key={p.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-200">
                    <span className={`w-2 h-2 rounded-full ${p.dot}`} />
                    {p.label}
                  </span>
                  <span className={`font-bold tabular-nums ${p.text}`}>
                    {p.count} <span className="text-slate-400 font-medium">({p.pct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${p.bar} transition-all duration-700`}
                    style={{ width: `${Math.max(p.pct, p.count > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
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
