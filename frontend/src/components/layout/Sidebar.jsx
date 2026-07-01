import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  LayoutDashboard,
  Map,
  FileText,
  Siren,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  TrendingUp,
  Bell,
  Camera,
} from 'lucide-react';

const items = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Map, label: 'Safety Map', href: '/map' },
  { icon: FileText, label: 'Report Incident', href: '/report' },
  { icon: Siren, label: 'Emergency SOS', href: '/emergency' },
  { icon: Camera, label: 'Camera Center', href: '/camera' },
  { icon: TrendingUp, label: 'Analytics', href: '/dashboard' },
  { icon: Bell, label: 'Alerts', href: '/dashboard' },
];

const bottomItems = [
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/profile' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen glass-strong border-r border-[rgba(14,165,233,0.12)] flex flex-col z-40 overflow-hidden"
    >
      {/* Logo */}
      <div className={`h-16 flex items-center border-b border-[rgba(14,165,233,0.1)] px-4 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-electric to-cyan-neon flex items-center justify-center glow-blue flex-shrink-0">
          <Shield size={14} className="text-white" />
        </div>
        {!collapsed && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-sm text-white whitespace-nowrap">
            SafeCity <span className="text-electric">AI</span>
          </motion.span>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map(({ icon: Icon, label, href }) => {
          const active = location.pathname === href;
          return (
            <Link key={label} to={href} title={collapsed ? label : undefined}
              className={`sidebar-item ${active ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}>
              <Icon size={17} className="flex-shrink-0" />
              {!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-nowrap">{label}</motion.span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-[rgba(14,165,233,0.1)] space-y-1">
        {bottomItems.map(({ icon: Icon, label, href }) => (
          <Link key={label} to={href} title={collapsed ? label : undefined}
            className={`sidebar-item ${collapsed ? 'justify-center' : ''}`}>
            <Icon size={17} className="flex-shrink-0" />
            {!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{label}</motion.span>}
          </Link>
        ))}
        <button
          onClick={handleLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className={`sidebar-item w-full text-left text-danger hover:text-danger hover:bg-[rgba(239,68,68,0.08)] ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={17} className="flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

      {/* Toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full glass border border-[rgba(14,165,233,0.3)] flex items-center justify-center hover:bg-[rgba(14,165,233,0.1)] transition-all"
      >
        <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronLeft size={12} className="text-electric" />
        </motion.div>
      </button>
    </motion.aside>
  );
}
