import React from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/Card';
import {
  TrendingUp, TrendingDown, Minus, CloudRain,
  AlertTriangle, BarChart3, Brain, ArrowUpRight
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { cn } from './ui/Button';

// ─── Prediction Data ──────────────────────────────────────────────────────────

const PREDICTIONS = [
  {
    city: 'Delhi NCR',
    issue: 'Garbage Accumulation',
    trend: 'up' as const,
    change: '+34%',
    timeframe: 'Next 7 days',
    reason: 'Festival season waste patterns detected',
    severity: 'high' as 'critical' | 'high' | 'medium' | 'low',
  },
  {
    city: 'Bangalore',
    issue: 'Road Damage',
    trend: 'up' as const,
    change: '+18%',
    timeframe: 'Next 14 days',
    reason: 'Heavy traffic on IT corridor',
    severity: 'medium' as const,
  },
  {
    city: 'Mumbai',
    issue: 'Waterlogging',
    trend: 'up' as const,
    change: '+52%',
    timeframe: 'Next 3 days',
    reason: 'IMD predicts 90mm rainfall in 72h',
    severity: 'critical' as const,
  },
  {
    city: 'Chennai',
    issue: 'Pothole Reports',
    trend: 'down' as const,
    change: '-22%',
    timeframe: 'Next 7 days',
    reason: 'Road resurfacing projects completed',
    severity: 'low' as const,
  },
  {
    city: 'Hyderabad',
    issue: 'Drainage Overflow',
    trend: 'up' as const,
    change: '+41%',
    timeframe: 'Next 5 days',
    reason: 'Pre-monsoon drainage stress detected',
    severity: 'high' as const,
  },
];

const HEALTH_SCORES = [
  { city: 'Pune', score: 84, trend: 'up' as const },
  { city: 'Hyderabad', score: 77, trend: 'stable' as const },
  { city: 'Bangalore', score: 72, trend: 'down' as const },
  { city: 'Mumbai', score: 68, trend: 'down' as const },
  { city: 'Delhi', score: 61, trend: 'down' as const },
];

// ─── Component ────────────────────────────────────────────────────────────────

function scoreColor(s: number) {
  if (s >= 80) return { bar: 'from-emerald-400 to-emerald-500', text: 'text-emerald-600' };
  if (s >= 65) return { bar: 'from-amber-400 to-amber-500', text: 'text-amber-600' };
  return { bar: 'from-red-400 to-red-500', text: 'text-red-600' };
}

export function PredictiveAnalytics() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* ── AI Civic Insights ─────────────────────────────────────────── */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-md">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">AI Civic Insights</h3>
              <p className="text-[10px] text-slate-400 font-semibold">Predictive issue forecast — next 14 days</p>
            </div>
          </div>
          <Badge variant="info" className="text-[10px] font-bold uppercase tracking-wider">
            AI Powered
          </Badge>
        </div>

        <div className="space-y-3">
          {PREDICTIONS.map((pred, i) => {
            const TrendIcon = pred.trend === 'up' ? TrendingUp : pred.trend === 'down' ? TrendingDown : Minus;
            const trendColor = pred.trend === 'up'
              ? (pred.severity === 'low' ? 'text-emerald-500' : 'text-red-500')
              : 'text-emerald-500';
            const sevBadge = pred.severity === 'critical' ? 'error'
              : pred.severity === 'high' ? 'warning'
                : pred.severity === 'medium' ? 'info' : 'success';

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
              >
                <Card className={cn(
                  'px-4 py-4 flex items-start justify-between gap-4',
                  pred.severity === 'critical' && 'border-red-100 bg-red-50/30'
                )}>
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                      pred.severity === 'critical' ? 'bg-red-100' : 'bg-slate-100'
                    )}>
                      {pred.severity === 'critical'
                        ? <AlertTriangle className="w-4 h-4 text-red-500" />
                        : <BarChart3 className="w-4 h-4 text-slate-500" />
                      }
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-bold text-slate-900">{pred.issue}</p>
                        <Badge variant={sevBadge as 'success' | 'warning' | 'error' | 'info' | 'neutral'} className="text-[9px] font-bold uppercase tracking-wider">
                          {pred.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">{pred.city} · {pred.timeframe}</p>
                      <p className="text-[11px] text-slate-400 font-medium mt-1 flex items-center gap-1">
                        <CloudRain className="w-3 h-3 shrink-0" />
                        {pred.reason}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={cn('flex items-center gap-1 font-black text-base', trendColor)}>
                      <TrendIcon className="w-4 h-4" />
                      {pred.change}
                    </div>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">forecast</p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── Weekly Civic Health Score ─────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
            <ArrowUpRight className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Civic Health Index</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Weekly score by city</p>
          </div>
        </div>

        <Card className="p-5 space-y-4">
          {HEALTH_SCORES.map((item, i) => {
            const colors = scoreColor(item.score);
            const TrendIcon = item.trend === 'up' ? TrendingUp : item.trend === 'down' ? TrendingDown : Minus;
            const trendCol = item.trend === 'up' ? 'text-emerald-500' : item.trend === 'down' ? 'text-red-400' : 'text-slate-400';
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-700">{item.city}</span>
                  <div className="flex items-center gap-1.5">
                    <TrendIcon className={cn('w-3 h-3', trendCol)} />
                    <span className={cn('text-sm font-black', colors.text)}>{item.score}</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.score}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.1 + i * 0.1, ease: 'easeOut' }}
                    className={cn('h-full rounded-full bg-gradient-to-r', colors.bar)}
                  />
                </div>
              </motion.div>
            );
          })}

          <div className="pt-3 border-t border-slate-100">
            <p className="text-[10px] text-slate-400 font-semibold text-center">
              Scores computed from report volume, severity distribution, and avg. resolution time.
            </p>
          </div>
        </Card>
      </div>

    </div>
  );
}
