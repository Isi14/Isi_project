import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { 
  Users, BookOpen, User, Plane, 
  Bell, LogOut, LayoutDashboard,
  ShieldCheck, HelpCircle, Briefcase, 
  Search, ShieldAlert, FileText, ClipboardList
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const AcademicLayout = () => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const navItems = [
    { icon: LayoutDashboard, label: 'Analytics Hub', path: '/academic/dashboard' },
    { icon: Users, label: 'Managed Students', path: '/academic/students' },
    { icon: ClipboardList, label: 'Journal Records', path: '/academic/logs' },
    { icon: Plane, label: 'Site Visitation', path: '/academic/visits' },
    { icon: User, label: 'Admin Identity', path: '/academic/profile' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-700">
      {/* SIDEBAR (DESKTOP) */}
      <aside className="hidden lg:flex w-[280px] bg-[#1E293B] flex-col sticky top-0 h-screen z-50 shadow-2xl">
        <div className="p-8">
           <div className="flex items-center gap-3 mb-10 px-2 group">
              <div className="w-10 h-10 bg-indigo-600/20 text-indigo-100 rounded-lg flex items-center justify-center shadow-lg ring-4 ring-indigo-500/5 group-hover:scale-105 transition-all">
                 <BookOpen className="w-5 h-5 antialiased" />
              </div>
              <div className="min-w-0">
                 <h1 className="text-white text-lg font-black tracking-tight leading-none truncate antialiased group-hover:text-indigo-200 transition-colors">Academic Hub</h1>
                 <p className="text-indigo-400/80 text-[10px] font-black uppercase tracking-widest mt-1.5 antialiased">Faculty Lead</p>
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
                 <div className="w-10 h-10 rounded-lg bg-indigo-100 p-0.5 border border-white/10 shrink-0 overflow-hidden shadow-xl ring-2 ring-indigo-500/10">
                    <img 
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.full_name || 'Academic'}`} 
                      className="w-full h-full rounded-md object-cover" 
                      alt="User"
                    />
                 </div>
                 <div className="min-w-0">
                    <p className="text-xs font-black text-white truncate antialiased uppercase opacity-90">{user.username}</p>
                    <p className="text-[9px] text-indigo-400/80 font-black uppercase tracking-[0.2em] mt-0.5 antialiased">Dean/Supervisor</p>
                 </div>
              </div>
              <button 
                onClick={() => { localStorage.clear(); window.location.href = '/auth/login'; }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-rose-500/20 hover:text-rose-400 transition-all border border-slate-700/50 group"
              >
                 <LogOut className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                 Sign Out
              </button>
           </div>
        </div>
      </aside>

      {/* CONTENT HUB */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 h-20 flex items-center justify-between px-4 sm:px-6 md:px-12">
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
               <BookOpen className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight antialiased leading-none">EduPortal</h1>
          </div>

          <div className="hidden lg:flex items-center gap-4 flex-1 max-w-lg">
             <div className="flex items-center gap-2.5 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-lg">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest antialiased">Faculty Verification Engine Active</span>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-700 transition-all text-[10px] font-black uppercase tracking-widest bg-white border border-indigo-100 rounded-lg shadow-sm hover:shadow-lg hover:shadow-indigo-500/5 group">
               <Plane className="w-4 h-4 text-indigo-400 group-hover:scale-110 group-hover:rotate-12 transition-all" />
               Log Visits
            </button>
            <div className="h-4 w-px bg-slate-200 mx-1" />
            <button className="relative p-2.5 text-slate-400 hover:text-indigo-600 transition-colors bg-white border border-slate-200 rounded-lg">
               <Bell className="w-5 h-5" strokeWidth={2.5} />
               <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-600 rounded-full border-2 border-white ring-2 ring-indigo-100"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-10 lg:p-12 overflow-y-auto">
           <div className="max-w-6xl mx-auto pb-24 lg:pb-0">
              <Outlet />
           </div>
        </main>

        {/* MOBILE FOOTER NAV */}
        <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-40 px-2 py-2.5 bg-white border border-slate-200 rounded-[2rem] shadow-2xl ring-4 ring-black/5">
          <div className="flex items-center justify-around gap-1">
            {navItems.map((item, idx) => {
               const isActive = location.pathname === item.path;
               return (
                 <NavLink
                    key={idx}
                    to={item.path}
                    className={cn(
                      "p-2.5 transition-all duration-300 rounded-2xl relative flex items-center overflow-hidden",
                      isActive ? "bg-indigo-600 text-white shadow-xl shadow-indigo-600/30" : "text-slate-400"
                    )}
                 >
                    <item.icon className="w-5 h-5" />
                    {isActive && <motion.div layoutId="academic-nav-blob" className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rounded-full" />}
                 </NavLink>
               );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default AcademicLayout;
