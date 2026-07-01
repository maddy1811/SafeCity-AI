import { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import { Bell, Search } from 'lucide-react';

export default function AppLayout({ children, title, subtitle }) {
  const [collapsed, setCollapsed] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));
  const sideW = collapsed ? 64 : 220;

  return (
    <div className="min-h-screen bg-[#020408]">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <motion.main
        animate={{ marginLeft: sideW }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="min-h-screen"
      >
        {/* Topbar */}
        <div className="sticky top-0 z-30 glass-strong border-b border-[rgba(14,165,233,0.12)] h-16 flex items-center justify-between px-6">
          <div>
            {title && <h1 className="text-white font-semibold text-base">{title}</h1>}
            {subtitle && <p className="text-slate-500 text-xs">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                className="bg-[rgba(6,13,26,0.8)] border border-[rgba(14,165,233,0.15)] rounded-lg text-slate-300 text-sm pl-8 pr-4 py-2 w-48 focus:outline-none focus:border-[rgba(14,165,233,0.4)] placeholder-slate-600"
                placeholder="Search..."
              />
            </div>
            <button className="relative p-2 rounded-lg glass hover:border-[rgba(14,165,233,0.3)] transition-all">
              <Bell size={15} className="text-slate-400" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-danger rounded-full" />
            </button>
            <div className="flex items-center gap-3">

              <div className="text-right hidden sm:block">
                <p className="text-white text-sm font-medium">
                  {user?.name || "Guest"}
                </p>

                <p className="text-slate-500 text-xs">
                  Administrator
                </p>
              </div>

              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric to-purple-accent flex items-center justify-center text-white text-xs font-bold">
                {user?.name
                  ? user.name
                    .split(" ")
                    .map(word => word[0])
                    .join("")
                    .toUpperCase()
                  : "GU"}
              </div>

            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="p-6">
          {children}
        </div>
      </motion.main>
    </div>
  );
}
