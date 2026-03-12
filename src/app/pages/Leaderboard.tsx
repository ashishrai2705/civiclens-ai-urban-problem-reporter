import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MapPin, Star, TrendingUp, Award, Trophy } from 'lucide-react';
import { useCity } from '../context/CityContext';
import { AnimatedCounter } from '../components/AnimatedCounter';

const LEADERBOARD_DATA = [
  { rank: 1, name: 'Priya Sharma', city: 'Delhi', reports: 142, resolved: 135, points: 4820, badge: 'Infrastructure Hero', avatar: 'PS', streak: 28 },
  { rank: 2, name: 'Kiran Rao', city: 'Bangalore', reports: 128, resolved: 119, points: 4210, badge: 'Civic Champion', avatar: 'KR', streak: 21 },
  { rank: 3, name: 'Amit Desai', city: 'Mumbai', reports: 115, resolved: 108, points: 3890, badge: 'Urban Watchdog', avatar: 'AD', streak: 14 },
  { rank: 4, name: 'Meera Patel', city: 'Ahmedabad', reports: 98, resolved: 91, points: 3340, badge: 'Pothole Slayer', avatar: 'MP', streak: 12 },
  { rank: 5, name: 'Sanjay Kumar', city: 'Hyderabad', reports: 87, resolved: 82, points: 2980, badge: 'Road Warrior', avatar: 'SK', streak: 9 },
  { rank: 6, name: 'Anjali Nair', city: 'Chennai', reports: 74, resolved: 69, points: 2540, badge: 'Active Citizen', avatar: 'AN', streak: 7 },
  { rank: 7, name: 'Ravi Gupta', city: 'Jaipur', reports: 68, resolved: 61, points: 2200, badge: 'Local Reporter', avatar: 'RG', streak: 5 },
  { rank: 8, name: 'Sneha Iyer', city: 'Pune', reports: 61, resolved: 57, points: 1980, badge: 'Active Citizen', avatar: 'SI', streak: 4 },
  { rank: 9, name: 'Dev Sharma', city: 'Kolkata', reports: 55, resolved: 50, points: 1740, badge: 'Local Reporter', avatar: 'DS', streak: 3 },
  { rank: 10, name: 'Fatima Shaikh', city: 'Mumbai', reports: 49, resolved: 44, points: 1520, badge: 'Active Citizen', avatar: 'FS', streak: 2 },
];

const BADGE_COLORS: Record<string, string> = {
  'Infrastructure Hero': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'Civic Champion': 'bg-slate-100 text-slate-600 border-slate-200',
  'Urban Watchdog': 'bg-orange-100 text-orange-700 border-orange-200',
  'Pothole Slayer': 'bg-teal-100 text-teal-700 border-teal-200',
  'Road Warrior': 'bg-blue-100 text-blue-700 border-blue-200',
  'Active Citizen': 'bg-green-100 text-green-700 border-green-200',
  'Local Reporter': 'bg-purple-100 text-purple-700 border-purple-200',
};

export function Leaderboard() {
  const { city } = useCity();
  const [filter, setFilter] = useState<'global' | 'city'>('global');
  const displayed = filter === 'city' ? LEADERBOARD_DATA.filter(l => l.city === city).slice(0, 5) : LEADERBOARD_DATA;

  const PLATFORM_STATS = [
    { label: 'Total Contributors', value: 38240, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Reports Filed Today', value: 1284, icon: Trophy, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Top City', value: 0, label2: 'Delhi', icon: MapPin, color: 'text-teal-600', bg: 'bg-teal-50' },
  ];

  return (
    <div className="max-w-4xl mx-auto pb-20 space-y-8">
      <div className="border-b border-slate-200/50 pb-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Citizen Contribution Leaderboard</h1>
        </div>
        <p className="text-slate-500 text-sm">Top citizens driving civic improvement across India. Rankings based on reports filed and issues resolved.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {PLATFORM_STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card glass className="p-4 text-center border-white/50">
                <div className={`w-9 h-9 mx-auto rounded-xl ${stat.bg} flex items-center justify-center mb-2`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <p className="text-xl font-black text-slate-900">
                  {stat.value > 0 ? <AnimatedCounter value={stat.value} /> : stat.label2}
                </p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1">{stat.label}</p>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-3 items-end">
        {/* 2nd */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card glass className="p-5 text-center border-white/50 border-t-4 border-t-slate-300">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 text-white font-black text-lg flex items-center justify-center mx-auto mb-3">
              {LEADERBOARD_DATA[1].avatar}
            </div>
            <div className="text-2xl font-black text-slate-400 mb-1">2</div>
            <p className="font-bold text-slate-900 text-sm">{LEADERBOARD_DATA[1].name}</p>
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1"><MapPin className="w-2.5 h-2.5" />{LEADERBOARD_DATA[1].city}</p>
            <p className="text-lg font-black text-slate-900 mt-2">{LEADERBOARD_DATA[1].points.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400">points</p>
          </Card>
        </motion.div>

        {/* 1st */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card glass className="p-5 text-center border-white/50 border-t-4 border-t-yellow-400 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Award className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 text-white font-black text-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-orange-200">
              {LEADERBOARD_DATA[0].avatar}
            </div>
            <div className="text-3xl font-black text-yellow-500 mb-1">1</div>
            <p className="font-bold text-slate-900 text-sm">{LEADERBOARD_DATA[0].name}</p>
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1"><MapPin className="w-2.5 h-2.5" />{LEADERBOARD_DATA[0].city}</p>
            <p className="text-xl font-black text-slate-900 mt-2">{LEADERBOARD_DATA[0].points.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400">points</p>
            <div className="mt-2 flex justify-center">
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${BADGE_COLORS[LEADERBOARD_DATA[0].badge]}`}>
                {LEADERBOARD_DATA[0].badge}
              </span>
            </div>
          </Card>
        </motion.div>

        {/* 3rd */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card glass className="p-5 text-center border-white/50 border-t-4 border-t-orange-300">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-300 to-orange-400 text-white font-black text-lg flex items-center justify-center mx-auto mb-3">
              {LEADERBOARD_DATA[2].avatar}
            </div>
            <div className="text-2xl font-black text-orange-400 mb-1">3</div>
            <p className="font-bold text-slate-900 text-sm">{LEADERBOARD_DATA[2].name}</p>
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1"><MapPin className="w-2.5 h-2.5" />{LEADERBOARD_DATA[2].city}</p>
            <p className="text-lg font-black text-slate-900 mt-2">{LEADERBOARD_DATA[2].points.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400">points</p>
          </Card>
        </motion.div>
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Full Rankings</h2>
        <div className="flex gap-1 bg-white/60 p-1 rounded-lg border border-slate-200 shadow-sm">
          {(['global', 'city'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all capitalize ${filter === f ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {f === 'global' ? 'India-wide' : `${city} Only`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card glass className="border-white/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rank</th>
                <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Citizen</th>
                <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden md:table-cell">City</th>
                <th className="text-right px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reports</th>
                <th className="text-right px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:table-cell">Resolved</th>
                <th className="text-right px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayed.map((user, i) => (
                <motion.tr
                  key={user.rank}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="hover:bg-white/60 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${user.rank === 1 ? 'bg-yellow-100 text-yellow-700' : user.rank === 2 ? 'bg-slate-100 text-slate-600' : user.rank === 3 ? 'bg-orange-100 text-orange-600' : 'text-slate-400 bg-transparent font-semibold text-xs'}`}>
                      {user.rank <= 3 ? user.rank : `#${user.rank}`}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a5f]/20 to-teal-500/20 flex items-center justify-center text-[10px] font-bold text-slate-900 shrink-0">
                        {user.avatar}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${BADGE_COLORS[user.badge] ?? 'bg-gray-50 text-gray-500 border-gray-200'}`}>{user.badge}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 hidden md:table-cell">
                    <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{user.city}</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span className="text-sm font-bold text-slate-900">{user.reports}</span>
                  </td>
                  <td className="px-4 py-4 text-right hidden sm:table-cell">
                    <span className="text-sm font-semibold text-emerald-600">{user.resolved}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="text-sm font-black text-slate-900">{user.points.toLocaleString()}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
