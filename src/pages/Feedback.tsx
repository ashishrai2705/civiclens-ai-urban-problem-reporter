import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { MessageSquare, Check, Mail, User, MapPin, FileText } from 'lucide-react';
import { useCity, CITIES } from '../context/CityContext';
import { cn } from '../components/ui/button';

type FeedbackType = 'General Feedback' | 'Bug Report' | 'Feature Request' | 'Partnership Inquiry' | 'Government Integration';

const FEEDBACK_TYPES: FeedbackType[] = [
  'General Feedback',
  'Bug Report',
  'Feature Request',
  'Partnership Inquiry',
  'Government Integration',
];

interface FormState {
  name: string;
  email: string;
  city: string;
  type: FeedbackType | '';
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  type?: string;
}

export default function Feedback() {
  const { city } = useCity();
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    city: city,
    type: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.type) newErrors.type = 'Please select a feedback type';
    if (!form.message.trim()) newErrors.message = 'Message is required';
    else if (form.message.trim().length < 20) newErrors.message = 'Message must be at least 20 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  const inputClass = (field: keyof FormErrors) => cn(
    'w-full rounded-xl border bg-white p-3 text-sm text-slate-700 outline-none transition-all placeholder-slate-400',
    errors[field]
      ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-300'
      : 'border-slate-200 focus:border-teal-400 focus:ring-1 focus:ring-teal-400'
  );

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <div className="mb-8 border-b border-slate-200/50 pb-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-700 to-emerald-600 flex items-center justify-center shadow-md">
            <MessageSquare className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Share Feedback</h1>
        </div>
        <p className="text-slate-500 text-sm">Help us improve CivicLens. Your input directly shapes the platform for millions of Indian citizens.</p>
      </div>

      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_8px_30px_rgba(16,185,129,0.3)]"
            >
              <Check className="w-10 h-10 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Thank You, {form.name.split(' ')[0]}!</h2>
            <p className="text-slate-500 text-sm max-w-sm mx-auto mb-8">
              Your feedback has been received. Our team reviews every submission within 24 hours.
            </p>
            <Button
              onClick={() => { setSubmitted(false); setForm({ name: '', email: '', city: city, type: '', message: '' }); setErrors({}); }}
              variant="outline"
            >
              Submit Another
            </Button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card glass className="p-8 border-white/50">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name + Email */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                      <User className="inline w-3 h-3 mr-1" />Full Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className={inputClass('name')}
                      placeholder="Rajesh Sharma"
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                      <Mail className="inline w-3 h-3 mr-1" />Email Address
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className={inputClass('email')}
                      placeholder="rajesh@example.com"
                    />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                    <MapPin className="inline w-3 h-3 mr-1" />City
                  </label>
                  <select
                    value={form.city}
                    onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all"
                  >
                    {Object.keys(CITIES).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Feedback Type */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2.5 uppercase tracking-wider">
                    Feedback Type
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {FEEDBACK_TYPES.map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, type }))}
                        className={cn(
                          'px-3 py-2.5 rounded-xl text-xs font-semibold border text-left transition-all',
                          form.type === type
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type}</p>}
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">
                    <FileText className="inline w-3 h-3 mr-1" />Your Message
                  </label>
                  <textarea
                    rows={5}
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className={inputClass('message')}
                    placeholder="Share your thoughts, suggestions, or report issues you've encountered with the platform..."
                  />
                  <div className="flex justify-between mt-1">
                    {errors.message ? <p className="text-xs text-red-500">{errors.message}</p> : <span />}
                    <span className={`text-[10px] font-semibold ${form.message.length < 20 ? 'text-slate-300' : 'text-emerald-500'}`}>
                      {form.message.length} / 20 min
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full h-12 text-[15px]"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        Submitting...
                      </span>
                    ) : 'Submit Feedback'}
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
