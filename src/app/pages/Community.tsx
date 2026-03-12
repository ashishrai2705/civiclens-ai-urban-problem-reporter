import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useCity, CITIES } from '../context/CityContext';
import { MapPin, ArrowRight, Clock, ShieldCheck, Filter, Search, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { cn } from '../components/ui/Button';
import { LiveCivicFeed } from '../components/LiveCivicFeed';

const FEED_ITEMS = [
  {
    id: 1,
    issue: 'Structural Damage — Main Arterial Road',
    category: 'Road Damage',
    location: 'Sector 4, Central Zone',
    city: 'Delhi',
    time: '2 hours ago',
    status: 'Reported',
    severity: 'critical',
    votes: 42,
    image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=600',
    beforeImage: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=600',
    afterImage: 'https://images.unsplash.com/photo-1558297272-e2f4e3d0f22a?auto=format&fit=crop&q=80&w=600',
    isResolved: false,
  },
  {
    id: 2,
    issue: 'Municipal Lighting Outage — Park Street',
    category: 'Broken Streetlight',
    location: 'Park Street Extension, Block B',
    city: 'Mumbai',
    time: '5 hours ago',
    status: 'In Progress',
    severity: 'moderate',
    votes: 28,
    image: 'https://images.unsplash.com/photo-1510133744874-09688fee5120?auto=format&fit=crop&q=80&w=600',
    isResolved: false,
  },
  {
    id: 3,
    issue: 'Unauthorized Waste Accumulation — Resolved',
    category: 'Garbage',
    location: 'Market Square, Zone 3',
    city: 'Bangalore',
    time: '1 day ago',
    status: 'Resolved',
    severity: 'moderate',
    votes: 61,
    image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&q=80&w=600',
    isResolved: true,
    beforeImage: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&q=80&w=600',
    afterImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 4,
    issue: 'Sewage Overflow — North Zone Residential',
    category: 'Drainage Problem',
    location: 'North Zone, Block 7',
    city: 'Kolkata',
    time: '8 hours ago',
    status: 'Under Review',
    severity: 'critical',
    votes: 53,
    image: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?auto=format&fit=crop&q=80&w=600',
    isResolved: false,
  },
  {
    id: 5,
    issue: 'Deep Pothole — College Road',
    category: 'Pothole',
    location: 'College Road, Ward 12',
    city: 'Pune',
    time: '3 hours ago',
    status: 'Reported',
    severity: 'moderate',
    votes: 19,
    image: 'https://images.unsplash.com/photo-1534237886190-ced735ca4b73?auto=format&fit=crop&q=80&w=600',
    isResolved: false,
  },
  {
    id: 6,
    issue: 'Water Pipeline Leakage — Junction 14',
    category: 'Water Leakage',
    location: 'Junction 14, Eastern Arc',
    city: 'Hyderabad',
    time: '1 hour ago',
    status: 'Reported',
    severity: 'critical',
    votes: 37,
    image: 'https://images.unsplash.com/photo-1558618047-f4e60cef3008?auto=format&fit=crop&q=80&w=600',
    isResolved: false,
  },
];

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: any; label: string }> = {
    'Reported': { variant: 'neutral', label: 'Reported' },
    'Under Review': { variant: 'info', label: 'Under Review' },
    'In Progress': { variant: 'warning', label: 'In Progress' },
    'Resolved': { variant: 'success', label: 'Resolved' },
  };
  const cfg = map[status] || { variant: 'neutral', label: status };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
};

const CATEGORY_OPTIONS = ['All', 'Pothole', 'Garbage', 'Broken Streetlight', 'Water Leakage', 'Drainage Problem', 'Road Damage', 'Waterlogging'];
const SORT_OPTIONS = ['Latest', 'Most Voted', 'Critical First'];

export function Community() {
  const { city } = useCity();
  const [activeTab, setActiveTab] = useState('Latest');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showBeforeAfter, setShowBeforeAfter] = useState<number | null>(null);
  const [localVotes, setLocalVotes] = useState<Record<number, boolean>>({});

  const sortedItems = [...FEED_ITEMS].sort((a, b) => {
    if (activeTab === 'Most Voted') return b.votes - a.votes;
    if (activeTab === 'Critical First') {
      const order = { critical: 0, moderate: 1, low: 2 };
      return (order[a.severity as keyof typeof order] ?? 2) - (order[b.severity as keyof typeof order] ?? 2);
    }
    return a.id - b.id; // Latest default
  });

  const displayItems = categoryFilter === 'All' ? sortedItems : sortedItems.filter(i => i.category === categoryFilter);

  const handleVote = (id: number) => {
    setLocalVotes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-slate-200/50 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Civic Activity Feed</h1>
          <p className="text-slate-500 text-sm mt-1">Chronological record of reported infrastructure issues. Showing <span className="font-semibold text-emerald-600">{displayItems.length}</span> reports.</p>
        </div>
        <div className="flex gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt}
              onClick={() => setActiveTab(opt)}
              className={cn('px-3 py-1.5 rounded text-xs font-semibold transition-all', activeTab === opt ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900')}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-1.5 flex-wrap">
        {CATEGORY_OPTIONS.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
          className={cn('px-3 py-1 rounded-full text-xs font-semibold border transition-all', categoryFilter === cat ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50')}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Real-Time Feed Stream */}
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Real-Time Report Stream</p>
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
          <LiveCivicFeed maxItems={4} compact />
        </div>
      </div>

      {/* Static Feed */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {displayItems.map((item, idx) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ delay: idx * 0.05, duration: 0.35 }}
            >
              <Card glass className="p-5 flex flex-col md:flex-row gap-5 border-white/50 group hover:shadow-[0_8px_30px_rgba(0,0,0,0.1)] hover:border-slate-200 transition-all duration-300">
                {/* Image */}
                <div className="w-full md:w-52 h-40 shrink-0 relative rounded-xl overflow-hidden border border-slate-200/50 bg-slate-100">
                  {showBeforeAfter === item.id && item.beforeImage && item.afterImage ? (
                    <BeforeAfterSlider
                      beforeImage={item.beforeImage}
                      afterImage={item.afterImage}
                      className="w-full h-full"
                    />
                  ) : (
                    <>
                      <img src={item.image} alt="Issue" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      {item.isResolved && (
                        <div className="absolute inset-0 bg-emerald-900/15 flex items-center justify-center">
                          <div className="bg-white/95 px-2.5 py-1.5 rounded-lg border border-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center gap-1.5 shadow-sm uppercase tracking-wider">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verified Fixed
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {(item.beforeImage && item.afterImage) && (
                    <button
                      onClick={() => setShowBeforeAfter(showBeforeAfter === item.id ? null : item.id)}
                      className="absolute bottom-2 right-2 bg-white/90 text-[#1e3a5f] text-[9px] font-bold px-2 py-1 rounded border border-white/60 shadow hover:bg-white transition-colors"
                    >
                      {showBeforeAfter === item.id ? 'Hide' : 'Before/After'}
                    </button>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col min-w-0">
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {getStatusBadge(item.status)}
                      <span className={cn('text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border', item.severity === 'critical' ? 'text-red-600 bg-red-50 border-red-100' : item.severity === 'moderate' ? 'text-orange-600 bg-orange-50 border-orange-100' : 'text-yellow-700 bg-yellow-50 border-yellow-100')}>
                        {item.severity}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />{item.time}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#1e3a5f] mb-1.5 leading-snug">{item.issue}</h3>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-500 mb-3">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200 font-medium">{item.category}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {item.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="text-slate-400">{item.city}</span>
                    </span>
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => handleVote(item.id)}
                      className={cn(
                        'flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all',
                        localVotes[item.id]
                          ? 'bg-teal-50 text-teal-700 border-teal-200'
                          : 'bg-white/50 text-slate-500 border-slate-200 hover:border-teal-200 hover:text-teal-600'
                      )}
                    >
                      <span>{localVotes[item.id] ? '+1' : '+'}</span>
                      <span>{item.votes + (localVotes[item.id] ? 1 : 0)} votes</span>
                    </button>
                    <button className="flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-emerald-600 transition-colors uppercase tracking-wider">
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
