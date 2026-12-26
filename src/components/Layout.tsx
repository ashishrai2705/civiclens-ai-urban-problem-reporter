import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import { useCity, CITIES, City } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import {
  MapPin, LayoutDashboard, PlusCircle, Users, Menu, X, Globe,
  Trophy, MessageSquare, Info, Home, ChevronDown, LogIn, LogOut, User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { cn } from './ui/button';

const NAV_ITEMS = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Report Issue', path: '/report', icon: PlusCircle },
  { name: 'City Map', path: '/map', icon: MapPin },
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Community', path: '/community', icon: Users },
  { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  { name: 'About', path: '/about', icon: Info },
  { name: 'Feedback', path: '/feedback', icon: MessageSquare },
];

export default function Layout() {
  const { city, setCity } = useCity();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cityDropOpen, setCityDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-['Inter'] text-slate-900 selection:bg-emerald-100">

      {/* ── App Background System ─────────────────────────── */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        {/* Base: light gradient */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f7 60%, #e8f0fe 100%)' }} />
        {/* Ambient glow */}
        <div className="absolute inset-0 ambient-glow" />
        {/* Dot grid texture */}
        <div className="absolute inset-0 dot-pattern opacity-60" />
      </div>

      {/* ── Sticky Navigation Bar ─────────────────────────── */}
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-300',
          scrolled ? 'glass-nav shadow-md' : 'glass-nav'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-700 to-emerald-600 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <Globe className="w-4 h-4 text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[15px] font-bold tracking-tight text-slate-900">CivicLens</span>
                <span className="text-[9px] font-bold text-emerald-600 tracking-[0.18em] uppercase">Smart City Platform</span>
              </div>
            </Link>

            {/* Desktop Nav — Primary */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.slice(0, 6).map((item) => {
                const Icon = item.icon;
                const isActive = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right side */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Extra nav: About + Feedback */}
              <div className="flex items-center gap-1 border-r border-slate-200 pr-3">
                {NAV_ITEMS.slice(6).map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all duration-200',
                        isActive
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>

              {/* City selector */}
              <div className="relative">
                <button
                  onClick={() => setCityDropOpen(!cityDropOpen)}
                  className="flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-3 py-1.5 shadow-sm transition-all text-[13px] font-semibold text-slate-700 hover:shadow"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  {city}
                  <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 transition-transform', cityDropOpen && 'rotate-180')} />
                </button>
                <AnimatePresence>
                  {cityDropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50"
                    >
                      {(Object.keys(CITIES) as City[]).map((c) => (
                        <button
                          key={c}
                          onClick={() => { setCity(c); setCityDropOpen(false); }}
                          className={cn(
                            'w-full text-left px-4 py-2 text-[13px] font-semibold transition-colors',
                            c === city ? 'text-emerald-600 bg-emerald-50' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                    <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="max-w-[100px] truncate">{user.username}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Sign out"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link to="/auth/login">
                  <Button size="sm" variant="outline" className="gap-1.5">
                    <LogIn className="w-3.5 h-3.5" />
                    Sign In
                  </Button>
                </Link>
              )}

              <Link to="/report">
                <Button size="sm" variant="primary">Report Issue</Button>
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Menu ───────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 z-40 w-72 bg-white shadow-2xl border-l border-slate-100 flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-700 to-emerald-600 flex items-center justify-center">
                  <Globe className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-slate-900 text-sm">CivicLens</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100">
              <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-2 block">Selected City</label>
              <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value as City)}
                  className="bg-transparent text-sm font-semibold text-slate-800 outline-none w-full"
                >
                  {(Object.keys(CITIES) as City[]).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <nav className="flex-1 px-4 py-4 overflow-y-auto space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all',
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="px-5 py-4 border-t border-slate-100 space-y-2">
              {isAuthenticated && user ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 min-w-0">
                    <UserIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{user.username}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              ) : (
                <Link to="/auth/login" onClick={() => setMobileOpen(false)} className="block">
                  <Button className="w-full" variant="outline">
                    <LogIn className="w-4 h-4" /> Sign In
                  </Button>
                </Link>
              )}
              <Link to="/report" onClick={() => setMobileOpen(false)} className="block">
                <Button className="w-full" variant="primary">Report an Issue</Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 bg-black/15 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Click-away for city dropdown */}
      {cityDropOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setCityDropOpen(false)} />
      )}

      {/* ── Main Content ──────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 md:py-12 flex-1 w-full">
        <Outlet />
      </main>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-white/70 backdrop-blur-md mt-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-700 to-emerald-600 flex items-center justify-center">
                <Globe className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">CivicLens</p>
                <p className="text-[10px] text-slate-400 font-medium">AI Urban Problem Reporter for India</p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs font-semibold text-slate-500">
              <Link to="/about" className="hover:text-emerald-700 transition-colors">About</Link>
              <Link to="/community" className="hover:text-emerald-700 transition-colors">Community</Link>
              <Link to="/feedback" className="hover:text-emerald-700 transition-colors">Feedback</Link>
              <a href="#" className="hover:text-emerald-700 transition-colors">Privacy Policy</a>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 status-live" />
              <span>Platform Online</span>
              <span className="mx-1 text-slate-300">•</span>
              <span>© 2026 CivicLens India</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
