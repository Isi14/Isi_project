import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { 
  Users, ClipboardList, User, Plus, 
  Bell, LogOut, LayoutDashboard,
  ShieldCheck, HelpCircle, Briefcase, 
  Search, ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const IndustryLayout = () => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const navItems = [
    { icon: LayoutDashboard, label: 'Supervision Home', path: '/industry/dashboard' },
    { icon: Users, label: 'My Interns', path: '/industry/students' },
    { icon: ClipboardList, label: 'Journal Reviews', path: '/industry/logs' },
    { icon: User, label: 'Profile Settings', path: '/industry/profile' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-700">
      {/* SIDEBAR (DESKTOP) */}
      <aside className="hidden lg:flex w-[280px] bg-[#1E293B] flex-col sticky top-0 h-screen z-50 shadow-2xl">
        <div className="p-8">
           <div className="flex items-center gap-3 mb-10 px-2">
              <div className="w-10 h-10 bg-indigo-500 text-white rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-4 ring-indigo-500/10">
                 <Briefcase className="w-5 h-5 pointer-events-none" />
              </div>
              <div className="min-w-0">
                 <h1 className="text-white text-lg font-bold tracking-tight leading-none truncate">Mentorship</h1>
                 <p className="text-indigo-300/60 text-[10px] font-black uppercase tracking-widest mt-1.5 antialiased">Industry Expert</p>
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
                      "flex items-center gap-3.5 px-5 py-3.5 rounded-xl transition-all duration-200 group font-bold text-sm antialiased",
                      isActive 
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    )}
                  >
                    <item.icon className={cn("w-5 h-5", isActive ? "text-indigo-100" : "text-slate-500 group-hover:text-slate-300")} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
           </nav>
        </div>

        <div className="mt-auto px-8 pb-10">
           <div className="bg-slate-800/40 rounded-2xl p-5 border border-slate-700/50">
              <div className="flex items-center gap-3 mb-4 min-w-0">
                 <div className="w-10 h-10 rounded-lg bg-indigo-100 p-0.5 border border-white/10 shrink-0 overflow-hidden">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.full_name || 'Supervisor'}&backgroundColor=b6e3f4`} 
                      className="w-full h-full rounded-md object-cover" 
                      alt="User"
                    />
                 </div>
                 <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate antialiased">{user.full_name || 'Supervisor'}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                       <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                       <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Industry Pro</p>
                    </div>
                 </div>
              </div>
              <button 
                onClick={() => { localStorage.clear(); window.location.href = '/auth/login'; }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-rose-500/10 hover:text-rose-400 transition-all border border-slate-700/50"
              >
                 <LogOut className="w-3.5 h-3.5" />
                 Sign Out
              </button>
           </div>
        </div>
      </aside>

      {/* CONTENT REGION */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 h-20 flex items-center justify-between px-8 md:px-12">
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
               <Briefcase className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-lg font-black text-slate-900 antialiased">Mentor</h1>
          </div>

          <div className="hidden lg:flex items-center gap-4 flex-1 max-w-lg">
             <div className="relative w-full group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Seach for active interns..." 
                  className="w-full pl-12 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 antialiased"
                />
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-indigo-600 transition-all text-[10px] font-black uppercase tracking-widest bg-slate-50 border border-slate-200 rounded-lg group">
               <ShieldAlert className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
               Critical Alerts
            </button>
            <button className="relative p-2.5 text-slate-400 hover:text-indigo-600 transition-colors bg-slate-50 border border-slate-200 rounded-lg">
               <Bell className="w-5 h-5" />
               <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-8 md:p-12 overflow-y-auto">
           <div className="max-w-6xl mx-auto pb-24 lg:pb-0">
              <Outlet />
           </div>
        </main>

        {/* BOTTOM NAV (MOBILE) */}
        <nav className="lg:hidden fixed bottom-6 left-6 right-6 z-40 px-6 py-4 bg-white/90 backdrop-blur-2xl border border-slate-200 rounded-[2rem] shadow-2xl ring-1 ring-black/5">
          <div className="flex items-center justify-between">
            {navItems.map((item, idx) => {
               const isActive = location.pathname === item.path;
               return (
                 <NavLink 
                    key={idx}
                    to={item.path}
                    className={cn(
                      "p-3.5 transition-all duration-200 rounded-2xl relative flex flex-col items-center gap-1",
                      isActive ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400"
                    )}
                 >
                    <item.icon className="w-5.5 h-5.5" />
                    {isActive && <motion.div layoutId="nav-dot-supervisor" className="absolute -bottom-1 w-1 h-1 bg-white rounded-full" />}
                 </NavLink>
               );
            })}
            <button className="p-4 bg-slate-900 text-white rounded-2xl shadow-lg ring-4 ring-white active:scale-95 transition-transform">
                <Plus className="w-5.5 h-5.5" />
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default IndustryLayout;
