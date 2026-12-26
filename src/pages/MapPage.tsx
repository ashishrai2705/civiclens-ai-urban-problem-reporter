import { useState, useEffect } from 'react';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { MapPin, X, Filter, Layers, Loader2 } from 'lucide-react';
import { useCity } from '../context/CityContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../components/ui/button';
import { api } from '../api/api';

const POINTS = [
  { id: 1, top: '38%', left: '32%', severity: 'critical', type: 'Severe Pothole Cluster', time: '1h ago', location: 'Main Arterial Road', category: 'Pothole', desc: 'Multiple deep potholes causing vehicle damage. Road section spanning ~50m.' },
  { id: 2, top: '55%', left: '45%', severity: 'moderate', type: 'Illegal Waste Dumping', time: '3h ago', location: 'Sector 9 Market', category: 'Garbage', desc: 'Large mound of mixed waste blocking pedestrian path.' },
  { id: 3, top: '22%', left: '62%', severity: 'minor', type: 'Streetlight Outage', time: '5h ago', location: 'Residential Block B', category: 'Broken Streetlight', desc: '4 consecutive streetlights non-functional since evening.' },
  { id: 4, top: '70%', left: '40%', severity: 'critical', type: 'Major Waterlogging', time: '30m ago', location: 'Underpass Tunnel', category: 'Waterlogging', desc: 'Water level at 2ft. Traffic disruption. Emergency drain response needed.' },
  { id: 5, top: '50%', left: '72%', severity: 'moderate', type: 'Drainage Overflow', time: '2h ago', location: 'East Junction', category: 'Drainage Problem', desc: 'Storm drain overflow causing localized flooding.' },
  { id: 6, top: '30%', left: '50%', severity: 'minor', type: 'Road Surface Crack', time: '6h ago', location: 'Bridge Approach', category: 'Road Damage', desc: 'Longitudinal crack extending ~12m. Structural monitoring required.' },
  { id: 7, top: '65%', left: '62%', severity: 'critical', type: 'Water Main Break', time: '45m ago', location: 'North Sector Zone 2', category: 'Water Leakage', desc: 'Significant water main leak. Water wasting at ~500L/hr.' },
  { id: 8, top: '45%', left: '55%', severity: 'moderate', type: 'Garbage Accumulation', time: '4h ago', location: 'Community Park', category: 'Garbage', desc: 'Overflowing bins not cleared for 3 days.' },
];

const FILTER_CATEGORIES = ['All', 'Pothole', 'Garbage', 'Broken Streetlight', 'Waterlogging', 'Drainage Problem', 'Road Damage', 'Water Leakage'];
const FILTER_SEVERITY = ['All', 'critical', 'moderate', 'minor'];

export default function MapPage() {
  const { city } = useCity();
  const [selectedPoint, setSelectedPoint] = useState<any | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  
  const [points, setPoints] = useState<any[]>(POINTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.getReports({ city }).then(data => {
      if (mounted) {
        if (data.reports.length > 0) {
          setPoints(data.reports.map((r: typeof data.reports[number]) => {
            const seed = r.id.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0);
            return {
              id: r.id,
              top: `${15 + (seed % 70)}%`,
              left: `${15 + ((seed * 7) % 70)}%`,
              severity: r.severity === 'high' || r.severity === 'critical' ? 'critical' : r.severity === 'low' ? 'minor' : 'moderate',
              type: r.issue_type,
              time: 'Recently',
              location: r.city,
              category: r.issue_type,
              desc: r.description || `Reported ${r.issue_type.replace('_', ' ')} in ${r.city}.`
            };
          }));
        }
        setLoading(false);
      }
    }).catch(err => {
      console.error(err);
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, [city]);

  const filteredPoints = points.filter(p => {
    const catMatch = categoryFilter === 'All' || p.category === categoryFilter;
    const sevMatch = severityFilter === 'All' || p.severity === severityFilter;
    return catMatch && sevMatch;
  });

  const selectedPt = selectedPoint !== null ? points.find(p => p.id === selectedPoint) : null;

  const severityColor = (sev: string) => {
    if (sev === 'critical') return 'bg-red-500';
    if (sev === 'moderate') return 'bg-orange-400';
    return 'bg-yellow-400';
  };

  const severityRing = (sev: string) => {
    if (sev === 'critical') return 'ring-red-300';
    if (sev === 'moderate') return 'ring-orange-300';
    return 'ring-yellow-300';
  };

  const counts = {
    critical: points.filter(p => p.severity === 'critical').length,
    moderate: points.filter(p => p.severity === 'moderate').length,
    minor: points.filter(p => p.severity === 'minor').length,
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-7xl mx-auto w-full gap-4">
      {/* Header */}
      <div className="flex justify-between items-end pb-4 border-b border-slate-200/50">
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Geospatial Analysis</h1>
          <p className="text-slate-500 text-sm mt-1">Live distribution of civic infrastructure issues in <span className="font-semibold text-teal-600">{city}</span>.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-red-600"><span className="w-2 h-2 rounded-full bg-red-500" />{counts.critical} Critical</span>
            <span className="flex items-center gap-1.5 text-orange-500"><span className="w-2 h-2 rounded-full bg-orange-400" />{counts.moderate} Moderate</span>
            <span className="flex items-center gap-1.5 text-yellow-600"><span className="w-2 h-2 rounded-full bg-yellow-400" />{counts.minor} Minor</span>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-semibold shadow-sm transition-all',
              showFilters ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'bg-white border-slate-200 text-[#1e3a5f] hover:bg-slate-50'
            )}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters {(categoryFilter !== 'All' || severityFilter !== 'All') && '•'}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/60 backdrop-blur-2xl rounded-xl border border-white/60 p-4 space-y-3 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  {FILTER_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={cn('px-2.5 py-1 rounded-full text-xs font-semibold border transition-all', cat === categoryFilter ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300')}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Severity</p>
                <div className="flex gap-1.5">
                  {FILTER_SEVERITY.map(sev => (
                    <button
                      key={sev}
                      onClick={() => setSeverityFilter(sev)}
                      className={cn('px-2.5 py-1 rounded-full text-xs font-semibold border transition-all capitalize', sev === severityFilter ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300')}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map area */}
      <Card glass className="flex-1 relative overflow-hidden bg-slate-100/60 border-white/50">
        {/* Grid overlay */}
        <div className="absolute inset-0 grid-pattern opacity-50 pointer-events-none" />

        {/* City label */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-slate-300 font-black text-3xl tracking-[0.3em] uppercase select-none">{city}</span>
        </div>

        {/* Layer controls */}
        <div className="absolute top-4 left-4 z-20">
          <button className="flex items-center gap-2 bg-white/90 backdrop-blur px-3 py-2 rounded-lg shadow-sm border border-white text-xs font-semibold text-slate-700 hover:bg-white transition-colors">
            <Layers className="w-3.5 h-3.5" />
            Satellite Overlay
          </button>
        </div>

        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <Loader2 className="w-10 h-10 text-[#1e3a5f] animate-spin" />
          </div>
        ) : (
          <>
            {/* Markers */}
            {filteredPoints.map((point, i) => (
          <motion.div
            key={point.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 20 }}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
            style={{ top: point.top, left: point.left }}
            onClick={() => setSelectedPoint(point.id === selectedPoint ? null : point.id)}
          >
            <div className="relative group">
              <div
                className={cn(
                  'w-4 h-4 rounded-full border-2 border-white shadow-md transition-all duration-200 group-hover:scale-150',
                  severityColor(point.severity),
                  selectedPoint === point.id ? `ring-4 ${severityRing(point.severity)} scale-150` : '',
                  point.severity === 'critical' ? 'pulse-critical' : ''
                )}
              />
              {/* Tooltip on hover */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#1e3a5f]/90 text-white text-[10px] font-semibold px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
                {point.type}
              </div>
            </div>
          </motion.div>
        ))}
          </>
        )}

        {/* Selected point popup */}
        <AnimatePresence>
          {selectedPt && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-5 left-5 z-30 w-80"
            >
              <div className="bg-white/70 backdrop-blur-2xl rounded-2xl p-5 shadow-[0_10px_50px_rgba(0,0,0,0.15)] border border-white/60 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-teal-400/10 rounded-full blur-xl pointer-events-none" />
                <div className="flex justify-between items-start mb-3 relative z-10">
                  <Badge
                    variant={selectedPt.severity === 'critical' ? 'error' : selectedPt.severity === 'moderate' ? 'warning' : 'neutral'}
                    className="uppercase text-[10px] tracking-wider font-bold"
                  >
                    {selectedPt.severity} — {selectedPt.category}
                  </Badge>
                  <button
                    onClick={() => setSelectedPoint(null)}
                    className="text-slate-400 hover:text-[#1e3a5f] transition-colors p-0.5 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-bold text-[#1e3a5f] text-sm mb-1">{selectedPt.type}</h4>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
                  <MapPin className="w-3 h-3" /> {selectedPt.location} • {selectedPt.time}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">{selectedPt.desc}</p>
                <div className="flex gap-2">
                  <button className="flex-1 py-2 bg-[#1e3a5f] text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity">
                    View Details
                  </button>
                  <button className="flex-1 py-2 bg-slate-100 text-[#1e3a5f] text-xs font-semibold rounded-lg hover:bg-slate-200 transition-colors">
                    Report Similar
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Legend */}
        <div className="absolute top-4 right-4 bg-white/70 backdrop-blur-2xl p-4 rounded-xl shadow-xl border border-white/60 z-20">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">Severity Index</h4>
          <div className="space-y-2.5">
            {[
              { label: 'Critical Alert', color: 'bg-red-500', count: counts.critical },
              { label: 'Moderate Issue', color: 'bg-orange-400', count: counts.moderate },
              { label: 'Minor Defect', color: 'bg-yellow-400', count: counts.minor },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between gap-3 text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  {item.label}
                </div>
                <span className="font-bold text-[#1e3a5f]">{item.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-400 font-semibold text-center">
            {filteredPoints.length} / {points.length} shown
          </div>
        </div>
      </Card>
    </div>
  );
}
