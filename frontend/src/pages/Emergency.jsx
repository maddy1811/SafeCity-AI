import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Phone, Flame, Heart, MapPin, Clock, CheckCircle,
  Wifi, Battery, Signal, Navigation, AlertTriangle, Siren,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { emergencyContacts, nearbyServices } from '../data/mockData';

const iconMap = { Shield, Phone, Flame, Heart };

const serviceColors = {
  Hospital: '#10B981',
  Police: '#3B82F6',
  Fire: '#EF4444',
  Medical: '#0EA5E9',
};

function SOSButton({ onActivate }) {
  const [held, setHeld] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activated, setActivated] = useState(false);
  let interval;

  const startHold = () => {
    setHeld(true);
    let p = 0;
    interval = setInterval(() => {
      p += 3.33;
      setProgress(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(interval);
        setActivated(true);
        onActivate();
      }
    }, 100);
  };

  const endHold = () => {
    clearInterval(interval);
    setHeld(false);
    if (!activated) setProgress(0);
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer rings */}
      {[1, 2, 3].map(r => (
        <motion.div
          key={r}
          className="absolute rounded-full border border-[rgba(239,68,68,0.2)]"
          animate={held ? {
            width: [160 + r * 40, 180 + r * 50, 160 + r * 40],
            height: [160 + r * 40, 180 + r * 50, 160 + r * 40],
            opacity: [0.4, 0.1, 0.4],
          } : {}}
          transition={{ duration: 1.2, repeat: Infinity, delay: r * 0.2 }}
          style={{ width: 160 + r * 40, height: 160 + r * 40 }}
        />
      ))}

      {/* Progress ring */}
      <svg className="absolute" width="200" height="200" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(239,68,68,0.1)" strokeWidth="4" />
        <motion.circle
          cx="100" cy="100" r="88"
          fill="none"
          stroke="#EF4444"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 88}`}
          strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress / 100)}`}
          transform="rotate(-90 100 100)"
          style={{ filter: 'drop-shadow(0 0 8px #EF4444)' }}
        />
      </svg>

      {/* Main button */}
      <motion.button
        className="relative w-40 h-40 rounded-full cursor-pointer select-none outline-none"
        style={{
          background: activated
            ? 'radial-gradient(circle, #DC2626, #991B1B)'
            : held
            ? 'radial-gradient(circle, #EF4444, #B91C1C)'
            : 'radial-gradient(circle, #1C0606, #0A0A0A)',
          border: '3px solid rgba(239,68,68,0.5)',
          boxShadow: held || activated
            ? '0 0 40px rgba(239,68,68,0.6), 0 0 80px rgba(239,68,68,0.3), inset 0 0 30px rgba(239,68,68,0.2)'
            : '0 0 20px rgba(239,68,68,0.2)',
        }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onMouseDown={startHold}
        onMouseUp={endHold}
        onMouseLeave={endHold}
        onTouchStart={startHold}
        onTouchEnd={endHold}
        animate={activated ? { scale: [1, 1.05, 1] } : {}}
        transition={{ repeat: activated ? Infinity : 0, duration: 1 }}
      >
        <Siren size={36} className={`mx-auto mb-1 ${held || activated ? 'text-white' : 'text-danger'}`} />
        <p className={`text-sm font-bold ${held || activated ? 'text-white' : 'text-danger'}`}>
          {activated ? 'ACTIVE' : 'SOS'}
        </p>
        {!activated && (
          <p className="text-[10px] text-slate-500 mt-0.5">Hold to activate</p>
        )}
      </motion.button>
    </div>
  );
}

export default function Emergency() {
  const [activated, setActivated] = useState(false);

  return (
    <AppLayout title="Emergency SOS" subtitle="One-touch emergency dispatch system">
      <div className="max-w-4xl mx-auto">
        {/* Status bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`card p-3 mb-6 flex items-center justify-between ${activated ? 'border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.05)]' : ''}`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${activated ? 'bg-danger animate-pulse' : 'bg-success'}`} />
            <span className={`text-sm font-medium ${activated ? 'text-danger' : 'text-success'}`}>
              {activated ? '🚨 SOS ACTIVE — Dispatching emergency services' : 'System Ready'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-500">
            <Signal size={14} /><Wifi size={14} /><Battery size={14} />
            <div className="flex items-center gap-1 text-xs">
              <MapPin size={11} className="text-electric" />
              <span className="text-slate-400">Location detected</span>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left — SOS button */}
          <div className="space-y-6">
            <div className="card p-8 text-center">
              <h2 className="text-white font-bold text-lg mb-1">Emergency Dispatch</h2>
              <p className="text-slate-400 text-xs mb-8">Hold the button for 3 seconds to send SOS to all emergency services</p>
              <SOSButton onActivate={() => setActivated(true)} />
            </div>

            {/* Quick contacts */}
            <div className="card p-5">
              <h3 className="text-white font-semibold text-sm mb-4">Quick Contacts</h3>
              <div className="grid grid-cols-2 gap-3">
                {emergencyContacts.map((c) => {
                  const Icon = iconMap[c.icon] || Shield;
                  return (
                    <motion.button
                      key={c.name}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="p-3 rounded-xl border border-[rgba(14,165,233,0.15)] hover:border-[rgba(14,165,233,0.3)] text-left transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg mb-2 flex items-center justify-center" style={{ background: `${c.color}20`, border: `1px solid ${c.color}40` }}>
                        <Icon size={15} style={{ color: c.color }} />
                      </div>
                      <div className="text-white text-sm font-semibold">{c.name}</div>
                      <div className="text-slate-500 text-xs font-mono">{c.number}</div>
                      <div className="flex items-center gap-1 mt-1.5">
                        <Clock size={9} className="text-slate-600" />
                        <span className="text-[10px] text-slate-600">ETA: {c.eta}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right — Nearby services + instructions */}
          <div className="space-y-5">
            {/* Nearby services */}
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Navigation size={14} className="text-electric" />
                <h3 className="text-white font-semibold text-sm">Nearby Emergency Services</h3>
              </div>
              <div className="space-y-2">
                {nearbyServices.map((s, i) => (
                  <motion.div
                    key={s.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-[rgba(14,165,233,0.04)] transition-all cursor-pointer group"
                  >
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: serviceColors[s.type] || '#0EA5E9' }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-slate-200 text-sm font-medium truncate">{s.name}</div>
                      <div className="text-slate-500 text-xs">{s.type}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-electric text-xs font-medium">{s.distance}</div>
                      <div className="flex items-center gap-1 justify-end mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" />
                        <span className="text-success text-[10px]">Open</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Safety tips */}
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={14} className="text-warning" />
                <h3 className="text-white font-semibold text-sm">If you're in danger</h3>
              </div>
              <div className="space-y-2.5">
                {[
                  'Stay calm and move to a safe location if possible',
                  'Press and hold SOS to dispatch all emergency services',
                  'Your GPS location is automatically shared with responders',
                  'Stay on the line if you call — don\'t hang up',
                  'Signal your location if you cannot speak',
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.2)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-warning text-[10px] font-bold">{i + 1}</span>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Activation confirmation */}
            <AnimatePresence>
              {activated && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card p-4 border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.06)]"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle size={14} className="text-success" />
                    <span className="text-white text-sm font-semibold">SOS Activated</span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      { s: 'Police dispatched', t: 'ETA 4 min', ok: true },
                      { s: 'Ambulance dispatched', t: 'ETA 5 min', ok: true },
                      { s: 'Location shared', t: 'GPS active', ok: true },
                      { s: 'Emergency contact notified', t: 'SMS sent', ok: true },
                    ].map(({ s, t, ok }) => (
                      <div key={s} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle size={10} className="text-success" />
                          <span className="text-slate-300">{s}</span>
                        </div>
                        <span className="text-slate-500">{t}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
