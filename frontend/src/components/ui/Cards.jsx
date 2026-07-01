import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Clock, Info } from 'lucide-react';

export function StatCard({ label, value, change, trend, color, icon: Icon, delay = 0 }) {
  const colorMap = {
    danger: { text: 'text-danger', bg: 'bg-[rgba(239,68,68,0.1)]', border: 'border-[rgba(239,68,68,0.2)]', glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]' },
    success: { text: 'text-success', bg: 'bg-[rgba(16,185,129,0.1)]', border: 'border-[rgba(16,185,129,0.2)]', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]' },
    electric: { text: 'text-electric', bg: 'bg-[rgba(14,165,233,0.1)]', border: 'border-[rgba(14,165,233,0.2)]', glow: 'shadow-[0_0_20px_rgba(14,165,233,0.15)]' },
    cyan: { text: 'text-cyan-400', bg: 'bg-[rgba(34,211,238,0.1)]', border: 'border-[rgba(34,211,238,0.2)]', glow: 'shadow-[0_0_20px_rgba(34,211,238,0.15)]' },
    warning: { text: 'text-warning', bg: 'bg-[rgba(245,158,11,0.1)]', border: 'border-[rgba(245,158,11,0.2)]', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]' },
    purple: { text: 'text-purple-400', bg: 'bg-[rgba(168,85,247,0.1)]', border: 'border-[rgba(168,85,247,0.2)]', glow: 'shadow-[0_0_20px_rgba(168,85,247,0.15)]' },
  };
  const c = colorMap[color] || colorMap.electric;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`card p-5 ${c.glow}`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg ${c.bg} ${c.border} border flex items-center justify-center`}>
            <Icon size={15} className={c.text} />
          </div>
        )}
      </div>
      <div className="flex items-end justify-between">
        <span className={`text-3xl font-bold ${c.text} text-glow-blue`}>{value}</span>
        {change && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
            trend === 'up' ? 'text-success bg-[rgba(16,185,129,0.1)]' : 'text-cyan-400 bg-[rgba(34,211,238,0.1)]'
          }`}>
            {trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {change}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function SeverityBadge({ severity }) {
  const map = {
    critical: 'severity-critical',
    high: 'severity-high',
    medium: 'severity-medium',
    low: 'severity-low',
  };
  return (
    <span className={`stat-badge border ${map[severity] || 'severity-low'} capitalize`}>
      {severity === 'critical' && <AlertCircle size={10} />}
      {severity}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    active: { cls: 'text-danger bg-[rgba(239,68,68,0.1)]', dot: 'bg-danger animate-pulse' },
    responding: { cls: 'text-warning bg-[rgba(245,158,11,0.1)]', dot: 'bg-warning animate-pulse' },
    resolved: { cls: 'text-success bg-[rgba(16,185,129,0.1)]', dot: 'bg-success' },
    closed: { cls: 'text-slate-400 bg-[rgba(148,163,184,0.1)]', dot: 'bg-slate-400' },
  };
  const s = map[status] || map.active;
  return (
    <span className={`stat-badge ${s.cls} gap-1.5 capitalize`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

export function NotificationItem({ type, title, body, time, unread }) {
  const icons = {
    alert: <AlertCircle size={15} className="text-danger flex-shrink-0" />,
    info: <Info size={15} className="text-electric flex-shrink-0" />,
    success: <CheckCircle2 size={15} className="text-success flex-shrink-0" />,
    warning: <AlertCircle size={15} className="text-warning flex-shrink-0" />,
  };
  return (
    <div className={`flex gap-3 p-3 rounded-lg transition-all cursor-pointer ${unread ? 'bg-[rgba(14,165,233,0.05)] hover:bg-[rgba(14,165,233,0.08)]' : 'hover:bg-[rgba(255,255,255,0.02)]'}`}>
      <div className="mt-0.5">{icons[type]}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-sm font-medium ${unread ? 'text-white' : 'text-slate-300'}`}>{title}</span>
          {unread && <span className="w-1.5 h-1.5 rounded-full bg-electric flex-shrink-0" />}
        </div>
        <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{body}</p>
        <div className="flex items-center gap-1 mt-1">
          <Clock size={10} className="text-slate-600" />
          <span className="text-slate-600 text-xs">{time}</span>
        </div>
      </div>
    </div>
  );
}

/** Formats a relative time string from an ISO date string */
function timeAgo(isoString) {
  if (!isoString) return '';
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const CATEGORY_LABELS = {
  theft: 'Theft',
  traffic: 'Traffic Accident',
  suspicious: 'Suspicious Activity',
  vandalism: 'Vandalism',
  assault: 'Assault / Violence',
  fire: 'Fire Hazard',
  medical: 'Medical Emergency',
  other: 'Other',
};

const CATEGORY_COLORS = {
  theft: 'text-danger',
  traffic: 'text-warning',
  suspicious: 'text-purple-400',
  vandalism: 'text-slate-400',
  assault: 'text-danger',
  fire: 'text-orange-400',
  medical: 'text-electric',
  other: 'text-slate-400',
};

/**
 * IncidentRow — works with both API incidents (category/address/createdAt)
 * and legacy mock incidents (type/location/time).
 */
export function IncidentRow({ incident, delay = 0 }) {
  // Normalize fields — support both API shape and mock shape
  const category = incident.category || incident.type || 'other';
  const label = CATEGORY_LABELS[category] || incident.type || category;
  const location = incident.address || incident.location || '—';
  const timeStr = incident.createdAt ? timeAgo(incident.createdAt) : (incident.time || '');
  const colorCls = CATEGORY_COLORS[category] || 'text-slate-300';

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-[rgba(14,165,233,0.04)] transition-all cursor-pointer group"
    >
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${colorCls}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${colorCls}`}>{label}</span>
          <SeverityBadge severity={incident.severity} />
        </div>
        <p className="text-slate-500 text-xs truncate">{location}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <StatusBadge status={incident.status} />
        <p className="text-slate-600 text-xs mt-1">{timeStr}</p>
      </div>
    </motion.div>
  );
}

export function SkeletonCard({ height = 'h-20' }) {
  return (
    <div className={`card ${height} animate-pulse`}>
      <div className="p-5 space-y-3">
        <div className="h-3 bg-[rgba(14,165,233,0.1)] rounded w-24" />
        <div className="h-7 bg-[rgba(14,165,233,0.08)] rounded w-16" />
      </div>
    </div>
  );
}
