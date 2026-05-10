import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { 
  BarChart3, Calendar, ClipboardList, 
  CheckCircle2, User, Plus, 
  Bell, LogOut, Settings, 
  HelpCircle, ChevronRight, LayoutDashboard,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import AddLogModal from './AddLogModal';
import AddWeeklySummaryModal from './AddWeeklySummaryModal';

const StudentLayout = () => {
  const [isAddLogOpen, setIsAddLogOpen] = React.useState(false);
  const [isAddWeeklyOpen, setIsAddWeeklyOpen] = React.useState(false);
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' },
    { icon: ClipboardList, label: 'Logbook Entries', path: '/student/logs' },
    { icon: CheckCircle2, label: 'SIWES Milestones', path: '/student/tasks' },
    { icon: User, label: 'My Account', path: '/student/profile' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-700">
      {/* --- ENTERPRISE SIDEBAR --- */}
      <aside className="hidden lg:flex w-[280px] bg-[#1E293B] flex-col sticky top-0 h-screen z-50 shadow-2xl">
        <div className="p-8">
           <div className="flex items-center gap-3 mb-10 px-2">
              <div className="w-10 h-10 bg-indigo-500 text-white rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                 <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                 <h1 className="text-white text-lg font-bold tracking-tight leading-none truncate">SIWES Portal</h1>
                 <p className="text-indigo-300/60 text-[10px] font-bold uppercase tracking-widest mt-1.5 antialiased">Professional v1.0</p>
              </div>
           </div>

           <nav className="space-y-1">
              {navItems.map((item, idx) => {
                const isActive = location.pathname === item.path;
                return (
                  <NavLink 
                    key={idx}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-3.5 px-5 py-3.5 rounded-xl transition-all duration-200 group font-semibold text-sm",
                      isActive 
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    )}
                  >
                    <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-indigo-100" : "text-slate-500 group-hover:text-slate-300")} />
                    <span>{item.label}</span>
                    {isActive && <motion.div layoutId="sidebar-blob" className="ml-auto w-1 h-4 bg-indigo-300 rounded-full" />}
                  </NavLink>
                );
              })}
           </nav>
        </div>

        <div className="mt-auto px-8 pb-10">
           <div className="bg-slate-800/40 rounded-2xl p-5 border border-slate-700/50">
              <div className="flex items-center gap-3 mb-4">
                 <div className="w-10 h-10 rounded-lg bg-indigo-100 p-0.5 border border-white/10 shrink-0">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.full_name || 'User'}&backgroundColor=b6e3f4`} 
                      className="w-full h-full rounded-md object-cover overflow-hidden" 
                      alt="User"
                    />
                 </div>
                 <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate antialiased capitalize">{user.username}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Student Profile</p>
                 </div>
              </div>
              <button 
                onClick={() => { localStorage.clear(); window.location.href = '/auth/login'; }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 text-slate-300 text-[11px] font-bold uppercase tracking-wider rounded-lg hover:bg-red-500/10 hover:text-red-400 transition-all border border-slate-700/50 group"
              >
                 <LogOut className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                 Sign Out
              </button>
           </div>
        </div>
      </aside>

      {/* --- CONTENT HUB --- */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 h-20 flex items-center justify-between px-4 sm:px-6 md:px-12">
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
               <ShieldCheck className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-lg font-bold text-slate-900 antialiased">SIWES</h1>
          </div>

          <div className="hidden lg:block">
             <h2 className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] antialiased">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
             </h2>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2.5 px-4 py-2 text-slate-400 hover:text-slate-900 transition-all text-xs font-bold uppercase tracking-widest bg-slate-50 border border-slate-200 rounded-lg group">
               <HelpCircle className="w-4.5 h-4.5 text-slate-300 group-hover:text-indigo-500" />
               Help
            </button>
            <div className="h-4 w-px bg-slate-200 mx-1" />
            <button className="relative p-2.5 text-slate-400 hover:text-indigo-600 transition-colors bg-slate-50 border border-slate-200 rounded-lg">
               <Bell className="w-5 h-5" />
               <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-10 lg:p-16 overflow-y-auto">
           <div className="max-w-6xl mx-auto pb-24 lg:pb-0">
              <Outlet context={{ setIsAddLogOpen, setIsAddWeeklyOpen }} />
           </div>
        </main>

        <AddLogModal isOpen={isAddLogOpen} onClose={() => setIsAddLogOpen(false)} />
        <AddWeeklySummaryModal isOpen={isAddWeeklyOpen} onClose={() => setIsAddWeeklyOpen(false)} />

        {/* --- MOBILE ELEMENTS --- */}
        <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-40 px-3 py-3 bg-white/90 backdrop-blur-2xl border border-slate-200 rounded-[2rem] shadow-2xl ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-1">
            {navItems.map((item, idx) => (
              <NavLink
                key={idx}
                to={item.path}
                className={({ isActive }) => cn(
                  "p-2.5 transition-all duration-200 rounded-2xl relative",
                  isActive ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400"
                )}
              >
                <item.icon className="w-5 h-5" />
                {location.pathname === item.path && (
                  <motion.div layoutId="nav-dot-m" className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />
                )}
              </NavLink>
            ))}
            <button
              onClick={() => setIsAddLogOpen(true)}
              className="p-2.5 bg-slate-900 text-white rounded-2xl shadow-lg ring-4 ring-white"
            >
                <Plus className="w-5 h-5" />
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default StudentLayout;
