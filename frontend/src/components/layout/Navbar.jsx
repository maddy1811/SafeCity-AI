import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Bell, Menu, X, ChevronRight, Zap } from 'lucide-react';

const navLinks = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Safety Map', href: '/map' },
  { label: 'Report', href: '/report' },
  { label: 'Emergency', href: '/emergency' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || !isLanding
            ? 'glass-strong border-b border-[rgba(14,165,233,0.15)]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric to-cyan-neon flex items-center justify-center glow-blue">
                  <Shield size={16} className="text-white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-success rounded-full border-2 border-[#020408] animate-pulse" />
              </div>
              <div>
                <span className="font-bold text-white text-sm tracking-tight">SafeCity</span>
                <span className="text-electric font-bold text-sm tracking-tight"> AI</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`nav-link px-4 py-2 rounded-lg transition-all ${
                    location.pathname === link.href
                      ? 'text-electric bg-[rgba(14,165,233,0.08)]'
                      : ''
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right actions */}
            <div className="hidden md:flex items-center gap-3">
              <button className="relative p-2 rounded-lg glass border-transparent hover:border-[rgba(14,165,233,0.3)] transition-all">
                <Bell size={16} className="text-slate-400" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-danger rounded-full" />
              </button>
              <Link to="/login" className="btn-ghost text-sm py-2 px-4">Sign in</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5">
                <Zap size={13} />
                Get Started
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-lg glass"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={18} className="text-slate-300" /> : <Menu size={18} className="text-slate-300" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-0 top-16 z-40 glass-strong border-b border-[rgba(14,165,233,0.15)] md:hidden"
          >
            <div className="p-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-[rgba(14,165,233,0.08)] transition-all"
                >
                  <span className="text-slate-300 text-sm font-medium">{link.label}</span>
                  <ChevronRight size={14} className="text-slate-600" />
                </Link>
              ))}
              <div className="pt-3 border-t border-[rgba(14,165,233,0.1)] flex gap-2">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-ghost flex-1 text-center text-sm">Sign in</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary flex-1 text-center text-sm">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
