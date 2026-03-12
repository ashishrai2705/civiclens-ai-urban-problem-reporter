import React from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { useCity } from '../context/CityContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AnimatedCounter } from '../components/AnimatedCounter';
import {
  LayoutDashboard, MapPin, ShieldCheck, Zap, Users, TrendingUp,
  ArrowRight, PlusCircle, Clock, CheckCircle2, AlertCircle
} from 'lucide-react';

const PLATFORM_STATS = [
  { value: 24900, label: 'Issues Reported', suffix: '+', icon: AlertCircle, color: 'text-blue-600', bgColor: 'highlight-blue' },
  { value: 18400, label: 'Issues Resolved', suffix: '+', icon: CheckCircle2, color: 'text-emerald-600', bgColor: 'highlight-green' },
  { value: 76, label: 'Resolution Rate', suffix: '%', icon: TrendingUp, color: 'text-violet-600', bgColor: 'highlight-amber' },
  { value: 48, label: 'Avg. Resolve Time', suffix: 'h', icon: Clock, color: 'text-amber-600', bgColor: 'highlight-red' },
];

const FEATURES = [
  { icon: Zap, title: 'AI-Powered Detection', desc: 'Automatically classify and prioritize civic issues from image uploads using computer vision.', color: 'text-blue-600', bg: 'bg-blue-50' },
  { icon: MapPin, title: 'Geospatial Mapping', desc: 'Visualize reported issues by location, severity, and category across the entire city.', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { icon: LayoutDashboard, title: 'Analytics Dashboard', desc: 'Real-time infrastructure health metrics, trends, and predictive alerts for decision makers.', color: 'text-violet-600', bg: 'bg-violet-50' },
  { icon: ShieldCheck, title: 'Government Integration', desc: 'Reports are routed directly to the relevant civic authorities for fast, accountable resolution.', color: 'text-amber-600', bg: 'bg-amber-50' },
  { icon: Users, title: 'Community Validation', desc: 'Citizens vote on and validate reports, ensuring authentic, high-priority issue surfacing.', color: 'text-rose-600', bg: 'bg-rose-50' },
  { icon: TrendingUp, title: 'Predictive Intelligence', desc: 'Identify problem-prone zones before they escalate using historical trend modelling.', color: 'text-teal-600', bg: 'bg-teal-50' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Capture the Problem', desc: 'Upload a photo or describe the issue. Our AI instantly categorizes and assesses severity.', color: 'bg-blue-600' },
  { step: '02', title: 'Intelligence Layer', desc: 'The platform routes the report to the relevant civic department with a priority score.', color: 'bg-emerald-600' },
  { step: '03', title: 'Track Resolution', desc: 'Monitor status updates in real-time as the city works to resolve the issue.', color: 'bg-violet-600' },
];

export function Home() {
  const { city } = useCity();

  return (
    <div className="space-y-20">

      {/* ── Hero Section ──────────────────────────────────── */}
      <section className="relative min-h-[580px] flex items-center py-20">

        {/* Ambient glow behind hero */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          <div className="ambient-glow absolute inset-0" />
        </div>

        <div className="relative z-10 w-full max-w-4xl">
          {/* Live status badge */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Badge variant="success" className="mb-6 py-1.5 px-3 text-xs font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-live" />
              Live — {city}
            </Badge>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.1] tracking-tight"
          >
            India's Civic{' '}
            <span className="gradient-text">Intelligence</span>{' '}
            Platform
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.5 }}
            className="mt-6 text-xl text-slate-600 max-w-2xl leading-relaxed"
          >
            Report urban infrastructure problems — potholes, waterlogging, garbage, broken streetlights — and get them resolved. AI-powered analysis. Direct government routing.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link to="/report">
              <Button size="lg" variant="primary" className="gap-2">
                <PlusCircle className="w-5 h-5" />
                Report an Issue
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline" className="gap-2">
                <LayoutDashboard className="w-5 h-5" />
                View Analytics
              </Button>
            </Link>
          </motion.div>

          {/* Stat Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-10 flex flex-wrap gap-6"
          >
            {[
              { v: '24,900+', l: 'Issues Reported' },
              { v: '76%', l: 'Resolution Rate' },
              { v: '10', l: 'Indian Cities' },
            ].map(s => (
              <div key={s.l} className="text-left">
                <p className="text-2xl font-black text-slate-900">{s.v}</p>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{s.l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Platform Stats Row ─────────────────────────────── */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
          {PLATFORM_STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="p-6">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg ?? 'bg-slate-100'} flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <p className="text-3xl font-black text-slate-900 tracking-tight">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{stat.label}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Platform Capabilities ──────────────────────────── */}
      <section>
        <div className="mb-12 text-center">
          <Badge variant="info" className="mb-4 py-1.5 px-3 font-bold uppercase tracking-wider text-xs">Platform Capabilities</Badge>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Built for Modern Cities</h2>
          <p className="mt-4 text-lg text-slate-600 max-w-xl mx-auto">Everything city governments and citizens need to identify, prioritize, and resolve urban infrastructure issues.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
              >
                <Card className="p-6 h-full">
                  <div className={`w-11 h-11 rounded-2xl ${f.bg} flex items-center justify-center mb-5 shadow-sm`}>
                    <Icon className={`w-5 h-5 ${f.color}`} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────── */}
      <section className="surface-section rounded-3xl p-10 md:p-14">
        <div className="mb-12 text-center">
          <Badge variant="neutral" className="mb-4 py-1.5 px-3 font-bold uppercase tracking-wider text-xs">Process</Badge>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tight">How CivicLens Works</h2>
          <p className="mt-4 text-lg text-slate-600">From report to resolution, transparently.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className={`w-12 h-12 ${step.color} rounded-2xl flex items-center justify-center text-white font-black text-sm mx-auto mb-5 shadow-lg`}>
                {step.step}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">{step.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Government CTA ─────────────────────────────────── */}
      <section>
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 p-10 md:p-14 text-center shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Built for Government Integration</h2>
          <p className="mt-4 text-lg text-slate-400 max-w-xl mx-auto">CivicLens integrates with municipal dashboards, smart city systems, and government portals to deliver real accountability.</p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link to="/dashboard">
              <Button size="lg" variant="primary">View Analytics Dashboard</Button>
            </Link>
            <Link to="/about">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white hover:border-white/30 bg-transparent">
                Learn More <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
