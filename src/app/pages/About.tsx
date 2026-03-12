import React from 'react';
import { motion } from 'motion/react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Globe, Cpu, BarChart2, ShieldCheck, Users, Map, ArrowRight, Code2, Layers, Zap } from 'lucide-react';
import { Link } from 'react-router';

const TECH_STACK = [
  { name: 'React 18', desc: 'Component architecture', icon: Code2, color: 'text-blue-500', bg: 'bg-blue-50' },
  { name: 'TypeScript', desc: 'Type-safe development', icon: ShieldCheck, color: 'text-blue-700', bg: 'bg-blue-100' },
  { name: 'Tailwind CSS', desc: 'Utility-first styling', icon: Layers, color: 'text-teal-600', bg: 'bg-teal-50' },
  { name: 'Framer Motion', desc: 'Smooth animations', icon: Zap, color: 'text-purple-600', bg: 'bg-purple-50' },
  { name: 'Recharts', desc: 'Data visualization', icon: BarChart2, color: 'text-orange-600', bg: 'bg-orange-50' },
  { name: 'React Hook Form', desc: 'Form management', icon: Code2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const PLATFORM_VALUES = [
  {
    icon: ShieldCheck,
    title: 'Transparent Governance',
    description: 'Every report is publicly tracked. Resolution timelines are monitored. Citizens and authorities share a common accountability layer.',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    icon: Cpu,
    title: 'AI-First Approach',
    description: 'Computer vision models analyze submitted images, automatically classifying issues with 85%+ accuracy and assigning priority scores.',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    icon: Users,
    title: 'Community-Driven',
    description: 'Citizen contributors are recognized and rewarded. The leaderboard and badge system incentivize civic participation at scale.',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
  {
    icon: Map,
    title: 'Geospatial Intelligence',
    description: 'Every report is georeferenced. Heatmaps reveal problem clusters. Predictive analytics help authorities deploy resources proactively.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
];

const IMPACT_NUMBERS = [
  { value: '42', label: 'Indian Cities' },
  { value: '124K+', label: 'Reports Filed' },
  { value: '89K+', label: 'Issues Resolved' },
  { value: '72%', label: 'Avg Resolution Rate' },
];

export function About() {
  return (
    <div className="max-w-4xl mx-auto pb-20 space-y-16">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-emerald-600 flex items-center justify-center shadow-md">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">About CivicLens</h1>
            <p className="text-xs text-emerald-600 font-bold uppercase tracking-widest">The AI Urban Problem Reporter for India</p>
          </div>
        </div>

        <Card glass className="p-8 border-white/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-teal-400/10 to-blue-400/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-slate-600 leading-relaxed mb-4 relative">
            CivicLens is a production-grade civic technology platform built to bridge the gap between Indian citizens and municipal authorities. By combining AI-powered image analysis, real-time geospatial mapping, and transparent tracking, we enable faster detection and resolution of urban infrastructure problems.
          </p>
          <p className="text-slate-600 leading-relaxed relative">
            Our mission: make every Indian city a smarter, more livable place through citizen participation, transparent governance, and data-driven civic engineering.
          </p>

          {/* Impact numbers */}
          <div className="grid grid-cols-4 gap-6 mt-8 pt-6 border-t border-slate-100">
            {IMPACT_NUMBERS.map((num, i) => (
              <div key={i} className="text-center">
                <p className="text-2xl font-black text-slate-900">{num.value}</p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mt-1">{num.label}</p>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Platform Values */}
      <section>
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-100 text-xs font-semibold text-teal-700 mb-3">
            Core Principles
          </div>
          <h2 className="text-2xl font-bold text-slate-900">What We Stand For</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {PLATFORM_VALUES.map((val, idx) => {
            const Icon = val.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -3 }}
              >
                <Card glass className="p-6 h-full border-white/50 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300">
                  <div className={`w-11 h-11 rounded-xl ${val.bg} flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${val.color}`} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{val.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{val.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Tech Stack */}
      <section>
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700 mb-3">
            Engineering Stack
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Built with Production-Grade Tools</h2>
          <p className="text-slate-500 text-sm mt-2 max-w-xl">Modern open-source technologies chosen for performance, developer experience, and scale.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {TECH_STACK.map((tech, i) => {
            const Icon = tech.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.03 }}
              >
                <Card glass className="p-4 border-white/50 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl ${tech.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${tech.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{tech.name}</p>
                    <p className="text-[10px] text-slate-400">{tech.desc}</p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <Card glass className="p-8 text-center border-white/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-emerald-500/5 pointer-events-none" />
          <div className="relative">
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Ready to Make a Difference?</h2>
            <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">Join 38,000+ citizens reporting urban issues and helping build smarter Indian cities.</p>
            <div className="flex justify-center gap-3 flex-wrap">
              <Link to="/report">
                <Button variant="primary" className="gap-2">
                  Report an Issue <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/feedback">
                <Button variant="outline">
                  Share Feedback
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
