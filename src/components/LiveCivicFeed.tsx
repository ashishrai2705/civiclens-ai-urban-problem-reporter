import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Clock, Wifi } from 'lucide-react';
import { Badge } from './ui/badge';
import { api, BACKEND_ORIGIN } from '../api/api';

// ─── Feed Item Type ──────────────────────────────────────────────────────────

interface FeedItem {
  id: number;
  city: string;
  location: string;
  issueType: string;
  status: 'Reported' | 'In Progress' | 'Resolved';
  severity: 'critical' | 'moderate' | 'minor';
  minutesAgo: number;
  image: string;
}

// ─── Static seed data ─────────────────────────────────────────────────────────

const SEED_ITEMS: Omit<FeedItem, 'id' | 'minutesAgo'>[] = [
  { city: 'Mumbai', location: 'Andheri East', issueType: 'Pothole', status: 'Reported', severity: 'critical', image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=60&w=400' },
  { city: 'Delhi', location: 'Sector 14 Market', issueType: 'Garbage Dump', status: 'In Progress', severity: 'moderate', image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=60&w=400' },
  { city: 'Bangalore', location: 'Indiranagar 100ft Rd', issueType: 'Waterlogging', status: 'Reported', severity: 'critical', image: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?auto=format&fit=crop&q=60&w=400' },
  { city: 'Hyderabad', location: 'Banjara Hills Rd 12', issueType: 'Broken Streetlight', status: 'Resolved', severity: 'minor', image: 'https://images.unsplash.com/photo-1510133744874-09688fee5120?auto=format&fit=crop&q=60&w=400' },
  { city: 'Chennai', location: 'Anna Salai Main Rd', issueType: 'Road Damage', status: 'In Progress', severity: 'moderate', image: 'https://images.unsplash.com/photo-1558297272-e2f4e3d0f22a?auto=format&fit=crop&q=60&w=400' },
  { city: 'Pune', location: 'FC Road Junction', issueType: 'Drainage Overflow', status: 'Reported', severity: 'critical', image: 'https://images.unsplash.com/photo-1504309092620-4d0ec726efa4?auto=format&fit=crop&q=60&w=400' },
  { city: 'Kolkata', location: 'Park Street Crossing', issueType: 'Water Leakage', status: 'Reported', severity: 'moderate', image: 'https://images.unsplash.com/photo-1553969923-8e8f1d34b893?auto=format&fit=crop&q=60&w=400' },
  { city: 'Jaipur', location: 'Malviya Nagar Zone C', issueType: 'Garbage Accumulation', status: 'In Progress', severity: 'minor', image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=60&w=400' },
];

// ─── New report generation ────────────────────────────────────────────────────

// ─── Main component ───────────────────────────────────────────────────────────

interface LiveCivicFeedProps {
  compact?: boolean;
  maxItems?: number;
}

export function LiveCivicFeed({ compact = false, maxItems = 6 }: LiveCivicFeedProps) {
  const [items, setItems] = useState<any[]>(() =>
    SEED_ITEMS.slice(0, maxItems).map((s, i) => ({ ...s, id: i, minutesAgo: i * 4 + 2 }))
  );
  const [isLive, setIsLive] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchLive = async () => {
    try {
      const liveData = await api.getLiveReports(maxItems);
      if (liveData.length > 0) {
        setItems(prevItems => {
          const newItems = liveData.map((r: typeof liveData[number]) => ({
            id: r.id,
            city: r.city,
            location: r.city,
            issueType: r.issue_type,
            status: r.status === 'in_progress' ? 'In Progress' : r.status === 'resolved' ? 'Resolved' : 'Reported',
            severity: r.severity === 'high' || r.severity === 'critical' ? 'critical' : r.severity === 'low' ? 'minor' : 'moderate',
            minutesAgo: Math.max(0, Math.floor((new Date().getTime() - new Date(r.created_at).getTime()) / 60000)),
            image: r.image_url ? `${BACKEND_ORIGIN}${r.image_url}` : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=60&w=400'
          }));
          
          if (prevItems.length > 0 && newItems.length > 0 && prevItems[0].id !== newItems[0].id && typeof prevItems[0].id !== 'number') {
            setNewCount(n => n + 1);
            setTimeout(() => setNewCount(n => Math.max(0, n - 1)), 4000);
          }
          return newItems;
        });
      }
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchLive();
  }, []);

  // Tick existing items' age
  useEffect(() => {
    const tick = setInterval(() => {
      setItems(prev => prev.map(item => ({ ...item, minutesAgo: item.minutesAgo + 1 })));
    }, 60000);
    return () => clearInterval(tick);
  }, []);

  // Poll for incoming reports
  useEffect(() => {
    if (!isLive) { if (timerRef.current) clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      fetchLive();
    }, 12000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isLive, maxItems]);

  const statusBadge = (status: FeedItem['status']) => {
    if (status === 'Resolved') return 'success';
    if (status === 'In Progress') return 'warning';
    return 'error';
  };

  const sevDot = (sev: FeedItem['severity']) => {
    if (sev === 'critical') return 'bg-red-500';
    if (sev === 'moderate') return 'bg-amber-400';
    return 'bg-emerald-400';
  };

  const timeLabel = (min: number) => {
    if (min === 0) return 'just now';
    if (min === 1) return '1 min ago';
    if (min < 60) return `${min} min ago`;
    const h = Math.floor(min / 60);
    return `${h}h ago`;
  };

  return (
    <div className="space-y-4">
      {/* Feed Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 status-live' : 'bg-slate-300'}`} />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {isLive ? 'Live Feed' : 'Paused'}
            </span>
          </div>
          <AnimatePresence>
            {newCount > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full"
              >
                +{newCount} new
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-semibold">LIVE ACROSS INDIA</span>
          <button
            onClick={() => setIsLive(l => !l)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Wifi className="w-3 h-3" />
            {isLive ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>

      {/* Feed Items */}
      <div className={compact ? 'space-y-2' : 'space-y-3'}>
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <div className="surface-card rounded-2xl card-hover overflow-hidden flex gap-0">
                {/* Image */}
                {!compact && (
                  <div className="w-20 h-20 shrink-0 relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.issueType}
                      className="w-full h-full object-cover"
                    />
                    <div className={`absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full border-2 border-white ${sevDot(item.severity)}`} />
                  </div>
                )}
                {/* Content */}
                <div className="flex-1 px-4 py-3 flex flex-col justify-center gap-1.5 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{item.issueType}</p>
                      <div className="flex items-center gap-1 text-xs text-slate-400 font-medium mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.location}, {item.city}</span>
                      </div>
                    </div>
                    <Badge variant={statusBadge(item.status)} className="shrink-0 text-[10px]">
                      {item.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                    <Clock className="w-3 h-3" />
                    {timeLabel(item.minutesAgo)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
