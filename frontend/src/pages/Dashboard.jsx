import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import { Brain, AlertCircle, TrendingUp, Shield, Activity, RefreshCw } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { StatCard, IncidentRow, NotificationItem } from '../components/ui/Cards';
import { notifications } from '../data/mockData';
import {
  getDashboardStats,
  getWeeklyData,
  getHourlyData,
  getCategoryData,
} from '../services/dashboardService';
import { getProfile } from '../services/authService';
import { getIncidents } from '../services/incidentService';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2 text-xs border border-[rgba(14,165,233,0.2)]">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

function AIInsightBanner() {
  const insights = [
    'Incident rate in Sector 4 is 23% above weekly average. Recommend increasing patrol density.',
    'Weather forecast suggests increased pedestrian incidents Friday evening. Alert issued.',
    'Downtown crowd event detected. AI risk model elevated zone to MEDIUM.',
  ];
  const [idx, setIdx] = useState(0);
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4 border-[rgba(168,85,247,0.3)] bg-[rgba(168,85,247,0.05)] flex items-start gap-3 mb-6"
    >
      <div className="w-8 h-8 rounded-lg bg-[rgba(168,85,247,0.15)] border border-[rgba(168,85,247,0.3)] flex items-center justify-center flex-shrink-0">
        <Brain size={15} className="text-purple-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-purple-400 text-xs font-semibold">AI Safety Insight</span>
          <span className="stat-badge bg-[rgba(168,85,247,0.1)] text-purple-400 text-[10px]">Live</span>
        </div>
        <p className="text-slate-300 text-sm">{insights[idx]}</p>
      </div>
      <button
        onClick={() => setIdx((idx + 1) % insights.length)}
        className="flex-shrink-0 p-1.5 rounded-lg hover:bg-[rgba(168,85,247,0.1)] transition-all text-slate-500 hover:text-purple-400"
      >
        <RefreshCw size={13} />
      </button>
    </motion.div>
  );
}

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const statIcons = [AlertCircle, Shield, TrendingUp, Activity];

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [
        userData,
        incidentData,
        statsData,
        weekly,
        hourly,
        categories,
      ] = await Promise.all([
        getProfile(),
        getIncidents({ page: 1, limit: 10 }),
        getDashboardStats(),
        getWeeklyData(),
        getHourlyData(),
        getCategoryData(),
      ]);

      setUser(userData);
      // incidentData is now the array (not .items) since we fixed incidentService
      setIncidents(Array.isArray(incidentData) ? incidentData : []);
      setStats(statsData.stats || []);
      setWeeklyData(weekly || []);
      setHourlyData(hourly || []);
      setCategoryData(categories || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      if (err?.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else {
        setError('Failed to load dashboard data. Please try refreshing.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // WebSocket for real-time updates
    const ws = new WebSocket('ws://127.0.0.1:8000/ws/dashboard');
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'new_incident' || msg.type === 'incident_updated' || msg.type === 'incident_deleted') {
          // Refresh incidents list on real-time events
          fetchData();
        }
      } catch {}
    };
    ws.onerror = () => {}; // Silently handle WS unavailable
    return () => ws.close();
  }, [fetchData]);

  if (error) {
    return (
      <AppLayout title="Dashboard" subtitle="City Safety Overview">
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-danger mb-4">{error}</p>
          <button onClick={fetchData} className="btn-primary text-sm">Retry</button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={`Welcome, ${user?.name || 'Citizen'} 👋`}
      subtitle="City Safety Overview — Live"
    >
      <AIInsightBanner />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-5 h-28 animate-pulse">
                <div className="h-3 bg-[rgba(14,165,233,0.1)] rounded w-20 mb-3" />
                <div className="h-8 bg-[rgba(14,165,233,0.08)] rounded w-16" />
              </div>
            ))
          : stats.map((s, i) => (
              <StatCard key={s.label} {...s} icon={statIcons[i]} delay={i * 0.05} />
            ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        {/* Weekly incidents area chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white font-semibold text-sm">Incidents This Week</h3>
              <p className="text-slate-500 text-xs mt-0.5">Reported vs resolved</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400"><span className="w-2.5 h-0.5 bg-danger rounded inline-block" />Reported</span>
              <span className="flex items-center gap-1.5 text-slate-400"><span className="w-2.5 h-0.5 bg-success rounded inline-block" />Resolved</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(14,165,233,0.07)" />
              <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="incidents" name="Reported" stroke="#EF4444" strokeWidth={2} fill="url(#gradRed)" />
              <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10B981" strokeWidth={2} fill="url(#gradGreen)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-5"
        >
          <h3 className="text-white font-semibold text-sm mb-1">By Category</h3>
          <p className="text-slate-500 text-xs mb-4">Incident type breakdown</p>
          {categoryData.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-slate-600 text-xs">No data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" strokeWidth={0}>
                    {categoryData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {categoryData.map(cat => (
                  <div key={cat.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                      <span className="text-slate-400 text-xs">{cat.name}</span>
                    </div>
                    <span className="text-slate-300 text-xs font-medium">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Hourly Risk + Recent Incidents + Notifications */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Hourly risk line */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5"
        >
          <h3 className="text-white font-semibold text-sm mb-1">Hourly Risk Level</h3>
          <p className="text-slate-500 text-xs mb-4">24h rolling average</p>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={hourlyData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(14,165,233,0.07)" />
              <XAxis dataKey="hour" tick={{ fill: '#475569', fontSize: 9 }} axisLine={false} tickLine={false}
                tickFormatter={v => v.split(':')[0]} interval={3} />
              <YAxis tick={{ fill: '#475569', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="risk" name="Risk" stroke="#0EA5E9" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent incidents */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-sm">Recent Incidents</h3>
            <a href="/report" className="text-electric text-xs hover:text-cyan-400 transition-colors">Report →</a>
          </div>
          <div className="space-y-1">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-[rgba(14,165,233,0.04)] rounded-lg animate-pulse" />
              ))
            ) : incidents.length === 0 ? (
              <p className="text-slate-600 text-xs text-center py-6">No incidents reported yet</p>
            ) : (
              incidents.slice(0, 5).map((inc, i) => (
                <IncidentRow key={inc.id} incident={inc} delay={i * 0.04} />
              ))
            )}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-sm">Notifications</h3>
            <span className="stat-badge bg-[rgba(14,165,233,0.1)] text-electric text-[10px]">2 new</span>
          </div>
          <div className="space-y-1">
            {notifications.map(n => (
              <NotificationItem key={n.id} {...n} />
            ))}
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
