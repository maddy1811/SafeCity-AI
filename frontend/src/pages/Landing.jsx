import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Shield, Brain, Map, Zap, BarChart3, Bell, ArrowRight, Star,
  ChevronRight, Globe, Users, TrendingUp, CheckCircle, Play,
} from 'lucide-react';
import { testimonials, features } from '../data/mockData';

const iconMap = { Brain, Map, Zap, BarChart3, Bell, Shield };

const colorMap = {
  electric: { icon: 'text-electric', bg: 'bg-[rgba(14,165,233,0.1)]', border: 'border-[rgba(14,165,233,0.2)]' },
  cyan: { icon: 'text-cyan-400', bg: 'bg-[rgba(34,211,238,0.1)]', border: 'border-[rgba(34,211,238,0.2)]' },
  purple: { icon: 'text-purple-400', bg: 'bg-[rgba(168,85,247,0.1)]', border: 'border-[rgba(168,85,247,0.2)]' },
  success: { icon: 'text-success', bg: 'bg-[rgba(16,185,129,0.1)]', border: 'border-[rgba(16,185,129,0.2)]' },
  warning: { icon: 'text-yellow-400', bg: 'bg-[rgba(245,158,11,0.1)]', border: 'border-[rgba(245,158,11,0.2)]' },
};

function FadeIn({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function CityVisualization() {
  const nodes = [
    { x: 50, y: 30, size: 14, color: '#0EA5E9', pulse: true, label: 'Command Center' },
    { x: 20, y: 60, size: 9, color: '#22D3EE', pulse: false, label: 'Zone A' },
    { x: 75, y: 55, size: 10, color: '#A855F7', pulse: true, label: 'Zone B' },
    { x: 35, y: 80, size: 7, color: '#10B981', pulse: false, label: 'Zone C' },
    { x: 65, y: 75, size: 8, color: '#0EA5E9', pulse: false, label: 'Zone D' },
    { x: 85, y: 35, size: 6, color: '#22D3EE', pulse: true, label: 'Zone E' },
    { x: 15, y: 35, size: 6, color: '#EF4444', pulse: true, label: 'Alert Zone' },
    { x: 50, y: 60, size: 5, color: '#F59E0B', pulse: false, label: 'Patrol' },
  ];
  const connections = [
    [0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,3],[2,4],[4,7],[3,7],
  ];
  return (
    <div className="relative w-full h-full">
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="nodePulse" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="0.8" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {connections.map(([a, b], i) => (
          <motion.line
            key={i}
            x1={nodes[a].x} y1={nodes[a].y}
            x2={nodes[b].x} y2={nodes[b].y}
            stroke="rgba(14,165,233,0.2)" strokeWidth="0.3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: i * 0.1 }}
          />
        ))}
        {nodes.map((node, i) => (
          <g key={i}>
            {node.pulse && (
              <motion.circle
                cx={node.x} cy={node.y} r={node.size * 1.8}
                fill={node.color} opacity={0.08}
                animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.05, 0.1] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
              />
            )}
            <motion.circle
              cx={node.x} cy={node.y} r={node.size / 2}
              fill={node.color} filter="url(#glow)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
            />
            <circle cx={node.x} cy={node.y} r={node.size / 4} fill="white" opacity={0.6} />
          </g>
        ))}
        <motion.line
          x1="0" y1="0" x2="100" y2="0"
          stroke="rgba(14,165,233,0.6)" strokeWidth="0.2"
          animate={{ y1: [0, 100], y2: [0, 100] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          style={{ filter: 'drop-shadow(0 0 2px #0EA5E9)' }}
        />
      </svg>
      <div className="absolute inset-0 grid-bg opacity-30 rounded-2xl" />
    </div>
  );
}

function MapPreview() {
  const zones = [
    { x: '20%', y: '30%', w: '25%', h: '20%', color: 'rgba(239,68,68,0.25)', label: 'High Risk' },
    { x: '55%', y: '20%', w: '30%', h: '25%', color: 'rgba(245,158,11,0.2)', label: 'Medium' },
    { x: '15%', y: '60%', w: '35%', h: '22%', color: 'rgba(16,185,129,0.15)', label: 'Safe Zone' },
    { x: '58%', y: '55%', w: '28%', h: '28%', color: 'rgba(14,165,233,0.15)', label: 'Monitored' },
  ];
  const pins = [
    { x: '27%', y: '36%', color: '#EF4444' },
    { x: '62%', y: '28%', color: '#F59E0B' },
    { x: '48%', y: '48%', color: '#0EA5E9' },
    { x: '35%', y: '70%', color: '#10B981' },
    { x: '72%', y: '62%', color: '#A855F7' },
  ];
  return (
    <div className="relative w-full h-64 rounded-xl overflow-hidden map-placeholder border border-[rgba(14,165,233,0.15)]">
      <div className="absolute inset-0 grid-bg opacity-40" />
      {zones.map((z, i) => (
        <motion.div
          key={i}
          className="absolute rounded-lg"
          style={{ left: z.x, top: z.y, width: z.w, height: z.h, background: z.color }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 + i * 0.15 }}
        />
      ))}
      {pins.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3 rounded-full border-2 border-white"
          style={{ left: p.x, top: p.y, background: p.color, transform: 'translate(-50%,-50%)', boxShadow: `0 0 8px ${p.color}` }}
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ delay: 0.8 + i * 0.12 }}
        />
      ))}
      <div className="absolute bottom-3 left-3 glass rounded-lg px-3 py-1.5 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
        <span className="text-xs text-slate-300 font-medium">Live — 247 active zones</span>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#020408]">
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 hero-glow pointer-events-none" />
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-electric opacity-[0.04] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-purple-accent opacity-[0.05] rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 glass px-3 py-1.5 rounded-full mb-8"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                <span className="text-xs text-slate-400 font-medium">AI-Powered City Safety Platform</span>
                <ChevronRight size={12} className="text-slate-500" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight mb-6"
              >
                <span className="text-white">The City</span>
                <br />
                <span className="gradient-text">Protects Itself.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed mb-8 max-w-lg"
              >
                SafeCity AI combines real-time incident reporting, machine learning risk analysis,
                and emergency dispatch to make every street safer — for everyone.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-3 mb-12"
              >
                <Link to="/register" className="btn-primary flex items-center justify-center gap-2 py-3 px-6 text-sm">
                  <Zap size={15} />
                  Start Protecting Your City
                  <ArrowRight size={14} />
                </Link>
                <Link to="/map" className="btn-ghost flex items-center justify-center gap-2 py-3 px-6 text-sm">
                  <Play size={14} />
                  View Live Map
                </Link>
              </motion.div>

              {/* Live Stats */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-3 gap-4"
              >
                {[
                  { label: 'Cities Protected', value: '84', icon: Globe },
                  { label: 'Active Users', value: '2.3M', icon: Users },
                  { label: 'Incidents Resolved', value: '98.2%', icon: TrendingUp },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="text-center p-3 rounded-xl glass">
                    <Icon size={14} className="text-electric mx-auto mb-1.5" />
                    <div className="text-xl font-bold text-white">{value}</div>
                    <div className="text-slate-500 text-xs">{label}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — City Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="card p-1 glow-blue" style={{ aspectRatio: '1 / 1', maxWidth: 480, margin: '0 auto' }}>
                <CityVisualization />
              </div>
              {/* Floating badges */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -left-6 top-12 glass rounded-xl px-3 py-2 shadow-xl"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
                  <span className="text-xs text-white font-medium">Critical Alert</span>
                </div>
                <p className="text-slate-400 text-xs mt-0.5">Hwy 7 — Unit dispatched</p>
              </motion.div>
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                className="absolute -right-6 bottom-16 glass rounded-xl px-3 py-2 shadow-xl"
              >
                <div className="flex items-center gap-2">
                  <Brain size={12} className="text-purple-400" />
                  <span className="text-xs text-white font-medium">AI Insight</span>
                </div>
                <p className="text-slate-400 text-xs mt-0.5">Risk ↓ 18% this hour</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-16">
            <span className="text-electric text-sm font-semibold tracking-widest uppercase">Platform Features</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mt-3 mb-4">
              Everything your city needs.
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From AI-powered risk prediction to one-tap emergency response — built for citizens, operators, and city planners.
            </p>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => {
              const Icon = iconMap[f.icon] || Shield;
              const c = colorMap[f.color] || colorMap.electric;
              return (
                <FadeIn key={f.title} delay={i * 0.08}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="card p-6 h-full group cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.border} border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon size={20} className={c.icon} />
                    </div>
                    <h3 className="text-white font-semibold text-base mb-2">{f.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">{f.description}</p>
                    <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${c.bg} ${c.icon}`}>
                      <CheckCircle size={10} />
                      {f.metric}
                    </div>
                  </motion.div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── MAP PREVIEW ── */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(14,165,233,0.03)] to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <FadeIn>
              <span className="text-cyan-400 text-sm font-semibold tracking-widest uppercase">Live Safety Map</span>
              <h2 className="text-4xl font-bold text-white mt-3 mb-4">
                Every street. Every moment.
              </h2>
              <p className="text-slate-400 text-base leading-relaxed mb-6">
                Our real-time heatmap aggregates citizen reports, police data, and AI predictions to paint a living picture of city safety updated every 30 seconds.
              </p>
              <ul className="space-y-3 mb-8">
                {['AI-generated danger heatmaps','Live incident markers with severity','Patrol and resource tracking','Historical trend overlays'].map(item => (
                  <li key={item} className="flex items-center gap-3 text-slate-300 text-sm">
                    <CheckCircle size={15} className="text-success flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/map" className="btn-primary inline-flex items-center gap-2 text-sm">
                <Map size={14} />
                Open Live Map
                <ArrowRight size={14} />
              </Link>
            </FadeIn>
            <FadeIn delay={0.2}>
              <MapPreview />
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-16">
            <span className="text-purple-400 text-sm font-semibold tracking-widest uppercase">Trusted by leaders</span>
            <h2 className="text-4xl font-bold text-white mt-3">Trusted by city leaders worldwide.</h2>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.1}>
                <motion.div whileHover={{ y: -4 }} className="card p-6 h-full">
                  <div className="flex mb-3">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={13} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                  <div className="flex items-center gap-3 mt-auto">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric to-purple-accent flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {t.avatar}
                    </div>
                    <div>
                      <div className="text-white text-sm font-medium">{t.name}</div>
                      <div className="text-slate-500 text-xs">{t.role} · {t.org}</div>
                    </div>
                  </div>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <div className="card p-12 glow-blue relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[rgba(14,165,233,0.08)] to-[rgba(168,85,247,0.05)]" />
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric to-cyan-neon flex items-center justify-center mx-auto mb-6 glow-blue">
                  <Shield size={28} className="text-white" />
                </div>
                <h2 className="text-4xl font-bold text-white mb-4">
                  Ready to protect your city?
                </h2>
                <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
                  Join 84 cities and 2.3 million citizens already using SafeCity AI to build safer communities.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/register" className="btn-primary py-3 px-8 text-sm flex items-center justify-center gap-2">
                    <Zap size={15} />
                    Deploy SafeCity AI
                    <ArrowRight size={14} />
                  </Link>
                  <Link to="/dashboard" className="btn-ghost py-3 px-8 text-sm">
                    View Live Demo
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[rgba(14,165,233,0.1)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-electric to-cyan-neon flex items-center justify-center">
                  <Shield size={14} className="text-white" />
                </div>
                <span className="font-bold text-white text-sm">SafeCity <span className="text-electric">AI</span></span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">Intelligent city safety infrastructure for the modern world.</p>
            </div>
            {[
              { title: 'Product', links: ['Dashboard', 'Safety Map', 'Emergency SOS', 'Analytics', 'API'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press', 'Partners'] },
              { title: 'Support', links: ['Documentation', 'Help Center', 'Privacy Policy', 'Terms', 'Status'] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(l => (
                    <li key={l}><a href="#" className="text-slate-500 text-xs hover:text-electric transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-[rgba(14,165,233,0.08)] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-slate-600 text-xs">© 2026 SafeCity AI Inc. All rights reserved.</p>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              <span className="text-slate-500 text-xs">All systems operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
