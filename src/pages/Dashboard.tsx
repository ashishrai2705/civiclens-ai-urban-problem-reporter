import { useState, useEffect } from 'react';
import { Card } from '../components/ui/card';
import { useCity } from '../context/CityContext';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';
import { Activity, CheckCircle, AlertTriangle, Clock, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { Badge } from '../components/ui/badge';
import { PredictiveAnalytics } from '../components/PredictiveAnalytics';
import { LiveCivicFeed } from '../components/LiveCivicFeed';
import { api, DashboardAnalytics } from '../api/api';

const trendData = [
  { name: 'Mar 05', reports: 42, resolved: 28 },
  { name: 'Mar 06', reports: 38, resolved: 35 },
  { name: 'Mar 07', reports: 55, resolved: 41 },
  { name: 'Mar 08', reports: 62, resolved: 50 },
  { name: 'Mar 09', reports: 48, resolved: 58 },
  { name: 'Mar 10', reports: 35, resolved: 62 },
  { name: 'Mar 11', reports: 29, resolved: 45 },
];

const categoryData = [
  { name: 'Potholes', value: 450, color: '#e74c3c' },
  { name: 'Garbage', value: 320, color: '#f39c12' },
  { name: 'Streetlights', value: 180, color: '#f1c40f' },
  { name: 'Waterlogging', value: 260, color: '#3498db' },
  { name: 'Drainage', value: 140, color: '#0d9488' },
  { name: 'Road Damage', value: 210, color: '#8e44ad' },
];

const neighborhoodData = [
  { name: 'Central', reports: 340, resolved: 280 },
  { name: 'North', reports: 280, resolved: 210 },
  { name: 'East', reports: 220, resolved: 190 },
  { name: 'West', reports: 190, resolved: 165 },
  { name: 'South', reports: 160, resolved: 140 },
];


const healthScoreColor = (score: number) => {
  if (score >= 80) return 'text-emerald-500';
  if (score >= 65) return 'text-yellow-500';
  return 'text-red-500';
};

export default function Dashboard() {
  const { city: cityName } = useCity();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);

  // Fetch real analytics from backend
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.getDashboardAnalytics({ city: cityName })
      .then((data) => {
        if (mounted) {
          setAnalytics(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load analytics', err);
        if (mounted) {
          setLoading(false);
        }
      });
    return () => { mounted = false; };
  }, [cityName]);

  const totalReports = analytics?.total_reports ?? 0;
  const resolvedCount = analytics?.resolved_count ?? analytics?.resolved_issues ?? 0;
  const activeCount = analytics?.active_issues ?? Math.max(0, totalReports - resolvedCount);
  const resolutionRate = totalReports > 0 ? Math.round((resolvedCount / totalReports) * 100) : 76;

  const cityStats = analytics && totalReports > 0 ? {
    open: activeCount,
    resolved: resolvedCount,
    score: Math.min(95, Math.max(45, 55 + Math.round(resolutionRate * 0.4)))
  } : { open: 0, resolved: 0, score: 75 };

  const trendDataAPI = analytics && analytics.reports_per_day && analytics.reports_per_day.length > 0
    ? analytics.reports_per_day.map(d => ({
        name: d.date.slice(5),
        reports: d.count,
        resolved: Math.floor(d.count * (resolutionRate / 100))
      }))
    : trendData;

  const liveCategoryData = analytics && totalReports > 0
    ? categoryData.map((c) => {
        const keyMap: Record<string, string> = {
          Potholes: 'pothole',
          Garbage: 'garbage',
          Streetlights: 'broken_streetlight',
          Waterlogging: 'waterlogging',
          Drainage: 'drainage',
          'Road Damage': 'road_damage',
        };
        const key = keyMap[c.name] ?? '';
        return { ...c, value: analytics.by_issue_type?.[key] ?? 0 };
      })
    : categoryData;
  const maxCategoryValue = Math.max(1, ...liveCategoryData.map(c => c.value));

  const [timeRange, setTimeRange] = useState('7d');

  const METRICS = [
    { label: 'Open Reports', value: cityStats.open, trend: '+5%', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50', gradient: 'from-red-500/10 to-transparent', trendBad: true },
    { label: 'Resolution Rate', value: resolutionRate, suffix: '%', trend: '+4.2%', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', gradient: 'from-emerald-500/10 to-transparent', trendBad: false },
    { label: 'Avg Resolve Time', value: 48, suffix: 'h', trend: '-12%', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', gradient: 'from-blue-500/10 to-transparent', trendBad: false },
    { label: 'Infra Health', value: cityStats.score, suffix: '/100', trend: '+1.5', icon: Activity, color: 'text-teal-600', bg: 'bg-teal-50', gradient: 'from-teal-500/10 to-transparent', trendBad: false },
  ];

  return (
    <div className="space-y-7 max-w-7xl mx-auto w-full pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-slate-200 pb-5 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Civic Intelligence Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time infrastructure health metrics for <span className="font-semibold text-emerald-600">{cityName}</span>.</p>
        </div>
        <div className="flex gap-1 bg-white border border-slate-200 shadow-sm p-1 rounded-xl">
          {['7d', '30d', '90d'].map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${timeRange === r ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
        {METRICS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card glass className="relative p-6 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
                <AnimatePresence mode="wait">
                  {loading ? (
                    <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="skeleton-box h-24 w-full" />
                  ) : (
                    <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg} shadow-sm group-hover:scale-110 transition-transform duration-300 text-white`}>
                          <Icon className={`w-5 h-5 ${stat.color}`} />
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full shadow-sm ${stat.trendBad ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                          {stat.trend}
                        </span>
                      </div>
                      <p className="text-3xl font-black text-[#1e3a5f] tracking-tight">
                        <AnimatedCounter value={stat.value} suffix={stat.suffix ?? ''} />
                      </p>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{stat.label}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Infrastructure Health Score */}
      <Card glass className="p-8 relative overflow-hidden group hover:shadow-xl transition-all duration-300">
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-400/5 rounded-full blur-3xl pointer-events-none group-hover:bg-teal-400/10 transition-colors" />
        <div className="flex items-center justify-between mb-6 relative z-10">
          <div>
            <h3 className="text-sm font-bold text-[#1e3a5f] uppercase tracking-wider">City Infrastructure Health Score</h3>
            <p className="text-xs text-slate-500 mt-1">Aggregated platform metric assessing civic structural integrity.</p>
          </div>
          <Badge variant={cityStats.score >= 75 ? 'success' : cityStats.score >= 60 ? 'warning' : 'error'} className="ml-4 py-1.5 px-3">
            {cityStats.score >= 75 ? 'Excellent' : cityStats.score >= 60 ? 'Fair' : 'Critical'}
          </Badge>
        </div>
        <div className="flex items-end gap-8 relative z-10">
          {loading ? (
            <div className="w-full flex items-end gap-6">
              <div className="skeleton-box h-16 w-32" />
              <div className="skeleton-box h-6 flex-1 mb-2" />
            </div>
          ) : (
            <>
              <div className={`text-6xl md:text-7xl font-black ${healthScoreColor(cityStats.score)} font-['Plus_Jakarta_Sans'] tracking-tighter`}>
                <AnimatedCounter value={cityStats.score} suffix="/100" />
              </div>
              <div className="flex-1 mb-3">
                <div className="h-4 w-full bg-slate-200/50 rounded-full overflow-hidden shadow-inner border border-slate-200/50">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cityStats.score}%` }}
                    transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#1e3a5f] via-teal-500 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">
                  <span>Critical Risk (0)</span>
                  <span>Moderate (50)</span>
                  <span>Optimal (100)</span>
                </div>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* ── Animated City Issue Heatmap ─────────────────── */}
      <Card className="p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">City Issue Heatmap</h3>
            <p className="text-xs text-slate-500 mt-0.5">Animated density map — reported issues by intensity zone</p>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-red-600"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Critical</span>
            <span className="flex items-center gap-1.5 text-amber-600"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Moderate</span>
            <span className="flex items-center gap-1.5 text-emerald-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Low</span>
          </div>
        </div>

        {/* Heatmap grid */}
        <div className="relative h-48 w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200">
          {/* Grid texture */}
          <div className="absolute inset-0 grid-pattern opacity-100" />
          {/* City label */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-slate-200 font-black text-5xl tracking-[0.4em] uppercase select-none">{cityName}</span>
          </div>
          {/* Heatmap dots — animated */}
          {[
            { top: '20%', left: '18%', size: 52, color: 'bg-red-500',    delay: 0,    opacity: 0.8 },
            { top: '65%', left: '35%', size: 60, color: 'bg-red-500',    delay: 0.3,  opacity: 0.75 },
            { top: '40%', left: '60%', size: 42, color: 'bg-amber-400',  delay: 0.2,  opacity: 0.65 },
            { top: '25%', left: '72%', size: 36, color: 'bg-amber-400',  delay: 0.5,  opacity: 0.6 },
            { top: '70%', left: '70%', size: 44, color: 'bg-red-400',    delay: 0.15, opacity: 0.7 },
            { top: '50%', left: '45%', size: 30, color: 'bg-emerald-400',delay: 0.4,  opacity: 0.5 },
            { top: '80%', left: '20%', size: 28, color: 'bg-emerald-400',delay: 0.6,  opacity: 0.45 },
            { top: '30%', left: '40%', size: 38, color: 'bg-amber-400',  delay: 0.25, opacity: 0.6 },
            { top: '55%', left: '82%', size: 26, color: 'bg-emerald-500',delay: 0.7,  opacity: 0.45 },
            { top: '15%', left: '55%', size: 32, color: 'bg-red-400',    delay: 0.1,  opacity: 0.6 },
          ].map((dot, i) => (
            <motion.div
              key={i}
              className={`absolute rounded-full ${dot.color}`}
              style={{ top: dot.top, left: dot.left, width: dot.size, height: dot.size, opacity: 0, transform: 'translate(-50%, -50%)', filter: 'blur(8px)' }}
              animate={loading ? { opacity: 0 } : { opacity: [dot.opacity * 0.5, dot.opacity, dot.opacity * 0.6, dot.opacity] }}
              transition={{ duration: 3 + i * 0.4, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          {/* Issue marker dots */}
          {!loading && [
            { top: '22%', left: '19%', sev: 'critical' },
            { top: '66%', left: '36%', sev: 'critical' },
            { top: '41%', left: '61%', sev: 'moderate' },
            { top: '26%', left: '73%', sev: 'moderate' },
            { top: '71%', left: '71%', sev: 'critical' },
            { top: '51%', left: '46%', sev: 'low' },
            { top: '81%', left: '21%', sev: 'low' },
            { top: '31%', left: '41%', sev: 'moderate' },
          ].map((marker, i) => (
            <motion.div
              key={i}
              className={`absolute w-3 h-3 rounded-full border-2 border-white shadow-md ${
                marker.sev === 'critical' ? 'bg-red-500 pulse-critical' :
                marker.sev === 'moderate' ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
              style={{ top: marker.top, left: marker.left, transform: 'translate(-50%,-50%)' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 300 }}
            />
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart (2/3 width) */}
        <Card glass className="p-6 lg:col-span-2 relative overflow-hidden group hover:shadow-xl transition-all duration-300">
          <div className="flex justify-between items-center mb-6 relative z-10">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Report Volume vs Resolution</h3>
              <p className="text-xs text-slate-500 mt-0.5">7-day rolling performance metrics</p>
            </div>
            <div className="flex gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-white/50 px-3 py-1.5 rounded-lg border border-white">
              <span className="flex items-center gap-1.5"><span className="w-3 h-1 rounded-full bg-[#1e3a5f] inline-block" /> Reports</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" /> Resolved</span>
            </div>
          </div>
          <div className="h-72 w-full relative z-10">
            {loading ? <div className="skeleton-box w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendDataAPI} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="gradReports" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e3a5f" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#1e3a5f" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(203, 213, 225, 0.4)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} dx={-10} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.8)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)' }}
                    itemStyle={{ fontWeight: 600, padding: '2px 0' }}
                  />
                  <Area type="monotone" dataKey="reports" stroke="#1e3a5f" strokeWidth={3} fill="url(#gradReports)" activeDot={{ r: 6, strokeWidth: 0, fill: '#1e3a5f' }} />
                  <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={3} fill="url(#gradResolved)" activeDot={{ r: 6, strokeWidth: 0, fill: '#10b981' }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Category Distribution (1/3 width) */}
        <Card glass className="p-6 relative group hover:shadow-xl transition-all duration-300">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6">Issue Distribution</h3>
          {loading ? (
             <div className="space-y-4">{[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-box h-8 w-full" />)}</div>
          ) : (
            <div className="space-y-4">
              {liveCategoryData.map((cat, i) => (
                <div key={i} className="relative group/item">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-slate-600 group-hover/item:text-slate-900 transition-colors">{cat.name}</span>
                    <span className="text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">{cat.value}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50 shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(cat.value / maxCategoryValue) * 100}%` }}
                      transition={{ duration: 1, delay: i * 0.1, type: "spring" }}
                      className="h-full rounded-full shadow-[0_0_8px_rgba(0,0,0,0.2)]"
                      style={{ background: cat.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Top Neighborhoods */}
        <Card glass className="p-6 hover:shadow-xl transition-all duration-300">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">City Problem Heatmap</h3>
              <p className="text-xs text-slate-500 mt-0.5">Areas requiring immediate attention</p>
            </div>
          </div>
          <div className="h-60">
            {loading ? <div className="skeleton-box w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={neighborhoodData} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(203, 213, 225, 0.4)" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 11, fontWeight: 'bold' }} width={60} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.8)', fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.95)' }}
                    cursor={{ fill: 'rgba(30,58,95,0.04)' }}
                  />
                  <Bar dataKey="reports" fill="#1e3a5f" radius={[0, 6, 6, 0]} barSize={16} name="Reports Filed" />
                  <Bar dataKey="resolved" fill="#14b8a6" radius={[0, 6, 6, 0]} barSize={16} name="Issues Resolved" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* ── Live Feed Sidebar ────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-5 lg:col-span-2">
            <LiveCivicFeed maxItems={5} />
          </Card>

          {/* Top Contributors */}
          <Card className="glass p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 relative z-10">Top Contributors</h3>
            {loading ? (
              <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="skeleton-box h-10 w-full" />)}</div>
            ) : (
              <div className="space-y-2">
                {[
                  { name: 'Priya Sharma', city: 'Delhi', reports: 142, pts: '4,820' },
                  { name: 'Kiran Rao', city: 'Bangalore', reports: 128, pts: '4,210' },
                  { name: 'Amit Desai', city: 'Mumbai', reports: 115, pts: '3,890' },
                  { name: 'Meera Patel', city: 'Ahmedabad', reports: 98, pts: '3,340' },
                  { name: 'Sanjay Kumar', city: 'Hyderabad', reports: 87, pts: '2,980' },
                ].map((user, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-slate-100 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'text-slate-400 font-semibold'}`}>
                      {i < 3 ? i + 1 : `#${i + 1}`}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" />{user.city}</p>
                    </div>
                    <span className="text-xs font-black text-slate-700">{user.pts}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* ── Predictive Analytics Section ─────────── */}
        <div className="pt-2">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">AI Civic Intelligence</h2>
            <p className="text-slate-500 text-sm mt-0.5">Predictive issue forecasts and civic health scores across major cities.</p>
          </div>
          <PredictiveAnalytics />
        </div>

      </div>
    </div>
  );
}
