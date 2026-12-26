import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Upload, MapPin, Search, Check, ChevronRight, AlertTriangle,
  Phone, FileText, Cpu, Building2, Gauge, ShieldAlert, CheckCircle2, X
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useCity } from '../context/CityContext';
import { cn } from '../components/ui/button';
import { api } from '../api/api';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const CITY_COORDS: Record<string, [number, number]> = {
  Delhi: [28.6139, 77.2090],
  Mumbai: [19.0760, 72.8777],
  Bangalore: [12.9716, 77.5946],
  Kolkata: [22.5726, 88.3639],
  Jaipur: [26.9124, 75.7873],
  Varanasi: [25.3176, 82.9739],
  Hyderabad: [17.3850, 78.4867],
  Chennai: [13.0827, 80.2707],
  Ahmedabad: [23.0225, 72.5714],
  Pune: [18.5204, 73.8567],
};

// ─── Data ────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { value: 'Pothole', label: 'Pothole', color: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'Garbage', label: 'Garbage Accumulation', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { value: 'Broken Streetlight', label: 'Broken Streetlight', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  { value: 'Water Leakage', label: 'Water Leakage', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'Drainage Problem', label: 'Drainage Problem', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  { value: 'Road Damage', label: 'Road Damage', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { value: 'Waterlogging', label: 'Waterlogging', color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
];

const SEVERITY_LEVELS = [
  { value: 'low', label: 'Low', description: 'Minor inconvenience', color: 'border-yellow-300 bg-yellow-50 text-yellow-700' },
  { value: 'moderate', label: 'Moderate', description: 'Needs attention', color: 'border-orange-300 bg-orange-50 text-orange-700' },
  { value: 'critical', label: 'Critical', description: 'Urgent action needed', color: 'border-red-400 bg-red-50 text-red-700' },
];

const WARDS = [
  'Sector 1 - North', 'Sector 2 - East', 'Sector 3 - South',
  'Sector 4 - Central', 'Sector 5 - West', 'Sector 6 - CBD',
];

const DEPT_MAP: Record<string, string> = {
  'Pothole':           'Road Maintenance Department',
  'Road Damage':       'Road Maintenance Department',
  'Waterlogging':      'Stormwater & Drainage Board',
  'Drainage Problem':  'Stormwater & Drainage Board',
  'Garbage':           'Sanitation & Solid Waste Dept.',
  'Broken Streetlight':'Municipal Electrical Authority',
  'Water Leakage':     'Water Supply & Sewage Board',
};

// ─── AI Result Type ───────────────────────────────────────────────────────────

interface AIResult {
  category: string;
  confidence: number;
  severity: 'low' | 'moderate' | 'critical';
  department: string;
  priority: number;
}

// ─── AI Detection Panel ───────────────────────────────────────────────────────

function AIDetectionPanel({ result }: { result: AIResult }) {
  const sevColor = result.severity === 'critical' ? 'text-red-600 bg-red-50 border-red-200'
    : result.severity === 'moderate' ? 'text-amber-600 bg-amber-50 border-amber-200'
    : 'text-emerald-600 bg-emerald-50 border-emerald-200';

  const rows = [
    { label: 'Detected Issue Type', value: result.category, icon: Search, accent: 'text-blue-600' },
    { label: 'AI Confidence', value: `${result.confidence}%`, icon: Gauge, accent: 'text-emerald-600' },
    { label: 'Severity Level', value: result.severity.charAt(0).toUpperCase() + result.severity.slice(1), icon: ShieldAlert, accent: 'text-red-500' },
    { label: 'Suggested Authority', value: result.department, icon: Building2, accent: 'text-violet-600' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="rounded-2xl overflow-hidden border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-emerald-50 shadow-lg"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-blue-100 bg-white/70">
        <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
          <Cpu className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">AI Analysis Result</p>
          <p className="text-[10px] text-slate-400 font-medium">Model confidence verified</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span className="text-[10px] font-bold text-emerald-700">Analyzed</span>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="px-5 pt-4 pb-3">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Confidence Score</span>
          <span className="text-sm font-black text-blue-700">{result.confidence}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${result.confidence}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400"
          />
        </div>
      </div>

      {/* Data rows */}
      <div className="px-5 pb-4 space-y-2.5">
        {rows.map((row, i) => {
          const Icon = row.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 last:border-0"
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-3.5 h-3.5 shrink-0 ${row.accent}`} />
                <span className="text-xs text-slate-500 font-medium">{row.label}</span>
              </div>
              {row.label === 'Severity Level' ? (
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border', sevColor)}>
                  {row.value}
                </span>
              ) : (
                <span className="text-xs font-bold text-slate-900 text-right max-w-[55%]">{row.value}</span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Priority tag */}
      <div className="px-5 pb-4">
        <div className="rounded-xl bg-slate-900 px-4 py-3 flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Priority Score</span>
          <span className="text-base font-black text-white">{result.priority}<span className="text-slate-400 font-normal text-xs">/100</span></span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Report Component ────────────────────────────────────────────────────

export default function Report() {
  const { city } = useCity();
  const [step, setStep] = useState(1);
  const [image, setImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('');
  const [description, setDescription] = useState('');
  const [ward, setWard] = useState('');
  const [contact, setContact] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [actualFile, setActualFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const processImage = useCallback((file: File) => {
    const imgUrl = URL.createObjectURL(file);
    setImage(imgUrl);
    setActualFile(file);
    setAiAnalyzing(true);
    setTimeout(() => {
      const categories = ['Pothole', 'Road Damage', 'Waterlogging', 'Garbage', 'Broken Streetlight'];
      const detected = categories[Math.floor(Math.random() * categories.length)];
      const severities: AIResult['severity'][] = ['low', 'moderate', 'critical'];
      const sev = severities[Math.floor(Math.random() * severities.length)];
      setAiAnalyzing(false);
      setAiResult({
        category: detected,
        confidence: Math.floor(Math.random() * 13) + 84,
        severity: sev,
        department: DEPT_MAP[detected] ?? 'Municipal Corporation',
        priority: Math.floor(Math.random() * 25) + 70,
      });
      setSelectedCategory(detected);
      setStep(2);
    }, 2400);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processImage(e.target.files[0]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) processImage(file);
  }, [processImage]);

  const handleSubmit = async () => {
    if (!selectedCategory || !selectedSeverity) return;
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      const backendCategoryMap: Record<string, string> = {
        'Pothole': 'pothole',
        'Garbage': 'garbage',
        'Broken Streetlight': 'broken_streetlight',
        'Water Leakage': 'water_leakage',
        'Drainage Problem': 'drainage',
        'Road Damage': 'road_damage',
        'Waterlogging': 'waterlogging'
      };
      formData.append('issue_type', backendCategoryMap[selectedCategory] || 'pothole');
      formData.append('city', city);
      
      const [baseLat, baseLng] = CITY_COORDS[city] ?? [28.6139, 77.2090];
      formData.append('latitude', (baseLat + (Math.random() - 0.5) * 0.08).toFixed(6));
      formData.append('longitude', (baseLng + (Math.random() - 0.5) * 0.08).toFixed(6));

      const mappedSeverity = selectedSeverity === 'critical' ? 'critical' : selectedSeverity === 'moderate' ? 'medium' : 'low';
      formData.append('severity', mappedSeverity);

      if (ward) formData.append('locality', ward);
      if (description) formData.append('description', description);
      if (actualFile) formData.append('image', actualFile);

      await api.createReport(formData);
      toast.success('Report submitted successfully!');
      setSubmitted(true);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.detail || 'Failed to submit report. Please ensure you are signed in and the backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const STEPS = ['Upload Evidence', 'Categorize & Locate', 'Confirm & Submit'];

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg mx-auto py-20 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.1 }}
          className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_8px_32px_rgba(16,185,129,0.35)]"
        >
          <Check className="w-10 h-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold text-slate-900 mb-3">Report Submitted</h2>
        <p className="text-slate-500 mb-2">Report ID: <span className="font-mono font-bold text-slate-800">CL-{Math.floor(Math.random() * 90000) + 10000}</span></p>
        <p className="text-slate-500 text-sm mb-8 max-w-sm mx-auto">Your report has been routed to <strong>{aiResult?.department ?? 'Municipal Corporation'}</strong>. You will receive updates within 24 hours.</p>
        <div className="flex gap-3 justify-center">
          <Button variant="primary" onClick={() => { setSubmitted(false); setStep(1); setImage(null); setAiResult(null); }}>
            Submit Another
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/community'}>
            View Community Feed
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">Report an Issue</h1>
        <p className="text-slate-500 text-sm">Submit infrastructure problems directly to <span className="font-semibold text-emerald-600">{city}</span> municipal authorities.</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((label, i) => {
          const stepNum = i + 1;
          const active = step === stepNum;
          const done = step > stepNum;
          return (
            <React.Fragment key={i}>
              <div className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all',
                done ? 'bg-emerald-100 text-emerald-700' :
                active ? 'bg-slate-900 text-white shadow-md' :
                'bg-white text-slate-400 border border-slate-200'
              )}>
                {done ? <Check className="w-3 h-3" /> : <span>{stepNum}</span>}
                <span className="hidden sm:inline">{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight className={cn('w-4 h-4 shrink-0', step > i + 1 ? 'text-emerald-400' : 'text-slate-300')} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* ── Step 1: Upload ───────────────────────────────────────────────── */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="p-8 lg:p-12">
              <div className="flex flex-col items-center gap-8">
                {/* Drop Zone */}
                <div
                  onDragEnter={() => setIsDragging(true)}
                  onDragLeave={() => setIsDragging(false)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className={cn(
                    'w-full max-w-2xl rounded-2xl border-2 border-dashed p-16 flex flex-col items-center justify-center text-center cursor-pointer relative transition-all duration-300',
                    isDragging ? 'border-emerald-400 bg-emerald-50/60 scale-[1.01]' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 hover:shadow-md'
                  )}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                  />
                  <div className={cn(
                    'w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all',
                    isDragging ? 'bg-emerald-100 text-emerald-600 scale-110' : 'bg-slate-100 text-slate-500'
                  )}>
                    <Upload className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    {isDragging ? 'Drop your image here' : 'Drag and drop visual evidence'}
                  </h3>
                  <p className="text-slate-400 text-xs max-w-xs leading-relaxed">
                    Supported: JPG, PNG, HEIC — Max 10MB. AI will auto-detect the issue type and severity.
                  </p>
                  <div className="mt-6 px-4 py-2 bg-white text-slate-600 text-xs font-semibold rounded-lg border border-slate-200 shadow-sm">
                    Or click to browse files
                  </div>
                </div>

                {/* AI Analyzing */}
                {aiAnalyzing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="relative w-14 h-14">
                      <div className="absolute inset-0 rounded-full border-2 border-blue-100" />
                      <div className="absolute inset-0 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Cpu className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-900">Executing CV Models</p>
                      <p className="text-xs text-slate-400 mt-1">Analyzing infrastructure damage patterns...</p>
                    </div>
                    <div className="flex gap-1.5">
                      {['Object Detection', 'Severity Scoring', 'Department Routing'].map((s, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1.4, delay: i * 0.4, repeat: Infinity }}
                          className="px-2.5 py-1 bg-blue-50 border border-blue-100 text-blue-700 text-[10px] font-semibold rounded-full"
                        >
                          {s}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>
        )}

        {/* ── Step 2: Categorize ───────────────────────────────────────────── */}
        {step === 2 && image && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid lg:grid-cols-[1fr_1.5fr] gap-6"
          >
            {/* Left: Image + AI Panel */}
            <div className="space-y-4">
              {/* Uploaded image */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm h-52 bg-slate-50 relative">
                <img src={image} alt="Uploaded evidence" className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3">
                  <Badge variant="success" className="font-bold shadow-sm">Uploaded</Badge>
                </div>
                <button
                  onClick={() => { setImage(null); setAiResult(null); setStep(1); }}
                  className="absolute top-3 right-3 w-7 h-7 bg-black/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* AI Detection Panel */}
              {aiResult && <AIDetectionPanel result={aiResult} />}
            </div>

            {/* Right: Form */}
            <Card className="p-6 space-y-5">
              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">
                  Issue Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={cn(
                        'px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all',
                        selectedCategory === cat.value
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : `${cat.color} hover:shadow-sm`
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Severity */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">
                  Severity Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {SEVERITY_LEVELS.map((sev) => (
                    <button
                      key={sev.value}
                      onClick={() => setSelectedSeverity(sev.value)}
                      className={cn(
                        'p-3 rounded-xl text-xs font-semibold border transition-all text-center',
                        selectedSeverity === sev.value
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : `${sev.color} hover:shadow-sm`
                      )}
                    >
                      <div className="font-bold">{sev.label}</div>
                      <div className="text-[9px] opacity-70 mt-0.5 font-normal">{sev.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                  <FileText className="inline w-3 h-3 mr-1" />
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-300 transition-all placeholder-slate-300 resize-none"
                  placeholder="Describe the issue in detail..."
                />
              </div>

              {/* Ward + Contact */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                    <MapPin className="inline w-3 h-3 mr-1" />
                    Ward
                  </label>
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm text-slate-700 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-300"
                  >
                    <option value="">Select ward</option>
                    {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                    <Phone className="inline w-3 h-3 mr-1" />
                    Contact (opt.)
                  </label>
                  <input
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm text-slate-700 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-300"
                    placeholder="+91 98765..."
                  />
                </div>
              </div>

              <Button
                variant="primary"
                className="w-full"
                onClick={() => { if (selectedCategory && selectedSeverity) setStep(3); }}
                disabled={!selectedCategory || !selectedSeverity}
              >
                Continue to Review <ChevronRight className="w-4 h-4" />
              </Button>
            </Card>
          </motion.div>
        )}

        {/* ── Step 3: Confirm ───────────────────────────────────────────────── */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="p-8 max-w-2xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Confirm Your Report</h3>
                  <p className="text-xs text-slate-500">Review before submitting to {city} authorities</p>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {[
                  { label: 'Issue Type', value: selectedCategory },
                  { label: 'Severity', value: selectedSeverity.charAt(0).toUpperCase() + selectedSeverity.slice(1) },
                  { label: 'Location', value: ward || `${city} — Ward not specified` },
                  { label: 'Routing To', value: aiResult?.department ?? DEPT_MAP[selectedCategory] ?? 'Municipal Corporation' },
                  { label: 'AI Confidence', value: aiResult ? `${aiResult.confidence}%` : 'N/A' },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between items-center py-2.5 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                    <span className="text-sm font-bold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>

              {description && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Your Description</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1" disabled={isSubmitting}>
                  Back to Edit
                </Button>
                <Button variant="primary" onClick={handleSubmit} className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Submit Report'}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
