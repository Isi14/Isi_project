import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Filter, ChevronRight, 
  MapPin, Clock, Calendar, CheckCircle2,
  AlertCircle, MoreVertical, Mail, 
  Phone, Briefcase, GraduationCap,
  ExternalLink, UserPlus,
  Activity, ArrowUpRight, History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const AcademicStudentCard = ({ name, matric, week, progress, status, statusColor, lastLog, placement, idx }) => (
  <motion.div 
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: idx * 0.05 }}
    className="bg-white rounded-2xl p-6 border border-slate-200/60 transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 group relative cursor-pointer"
  >
     <div className="flex flex-col sm:flex-row sm:items-start gap-6 pb-6 border-b border-slate-50">
        <div className="relative shrink-0 pt-0.5">
           <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden shadow-inner ring-4 ring-indigo-500/5 group-hover:rotate-3 transition-transform">
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=b6e3f4`} 
                className="w-full h-full object-cover" 
                alt={name}
              />
           </div>
           <div className="absolute -bottom-1 -right-1 w-4.5 h-4.5 bg-white rounded-lg flex items-center justify-center shadow-lg border border-slate-100">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
           </div>
        </div>
        
        <div className="flex-1 min-w-0">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
              <div className="min-w-0">
                 <h4 className="text-lg font-black text-slate-900 antialiased truncate leading-none mb-1 group-hover:text-indigo-600 transition-colors uppercase">{name}</h4>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">{matric} • Training Week {week}</p>
                 <div className="flex items-center gap-3">
                    <div className={cn("px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border", statusColor)}>
                       {status}
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase tracking-widest rounded transition-all whitespace-nowrap">
                       <MapPin className="w-2.5 h-2.5" />
                       {placement}
                    </div>
                 </div>
              </div>
              <div className="flex items-center gap-5 sm:min-w-[140px] pt-1 md:pt-0">
                 <div className="text-right flex-1 min-w-0">
                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-none mb-2">{progress}% GROWTH</p>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                       <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                 </div>
              </div>
           </div>
        </div>
     </div>

     <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-4 opacity-100">
           <div className="flex items-center gap-2 group/btn cursor-pointer">
              <History className="w-3.5 h-3.5 text-slate-400 group-hover/btn:text-indigo-600 transition-colors" />
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest antialiased group-hover/btn:text-indigo-600">
                 Final Submission: {lastLog}
              </p>
           </div>
        </div>
        <div className="flex items-center gap-2">
           <button className="px-5 py-2 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all antialiased active:scale-95 shadow-lg shadow-indigo-600/10">
              Audit Performance
           </button>
           <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all active:scale-90">
              <ArrowUpRight className="w-5 h-5 pointer-events-none" />
           </button>
        </div>
     </div>
  </motion.div>
);

const AcademicStudents = () => {
  const [activeTab, setActiveTab] = useState('Needs Review');
  
  const students = [
    { 
       name: "Adewale Johnson", 
       matric: "ENG/2019/042", 
       week: 12, 
       progress: 75, 
       status: "PENDING REVIEW", 
       statusColor: "text-amber-600 bg-amber-50 border-amber-100",
       lastLog: "2 hours ago",
       placement: "Shell Petroleum HQ"
    },
    { 
       name: "Chioma Okoro", 
       matric: "CSC/2019/115", 
       week: 8, 
       progress: 50, 
       status: "LAST LOG APPROVED", 
       statusColor: "text-emerald-600 bg-emerald-50 border-emerald-100",
       lastLog: "Yesterday",
       placement: "MainOne Data Center"
    },
    { 
       name: "Musa Ibrahim", 
       matric: "CVE/2019/088", 
       week: 4, 
       progress: 25, 
       status: "INACTIVE (3 DAYS)", 
       statusColor: "text-rose-500 bg-rose-50 border-rose-100",
       lastLog: "72 hours ago",
       placement: "Julius Berger Site C"
    },
    { 
       name: "Blessing Nwachukwu", 
       matric: "CSC/2019/001", 
       week: 10, 
       progress: 88, 
       status: "EXCELLENT", 
       statusColor: "text-indigo-600 bg-indigo-50 border-indigo-100",
       lastLog: "4 hours ago",
       placement: "Andela Africa"
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 py-2">
         <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400 antialiased shadow-sm">
               <Activity className="w-3.5 h-3.5" />
               Faculty Oversight active
            </div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">Managed Students</h2>
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Internal Compliance & Analytical Control</p>
         </div>
         <button className="btn-primary group">
            <UserPlus className="w-5 h-5 group-hover:scale-110 active:scale-95 transition-all" />
            <span className="hidden sm:inline">Enroll New Student</span>
         </button>
      </header>

      {/* FILTERS HUD */}
      <section className="bg-white rounded-[2rem] border border-slate-200/60 p-6 shadow-sm space-y-8">
         <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3 p-1 bg-slate-50 rounded-2xl border border-slate-100 w-full lg:w-auto">
               {['All Students', 'Needs Review', 'Critical Attendance', 'Completed'].map(t => (
                  <button 
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={cn(
                      "flex-1 lg:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all antialiased",
                      activeTab === t ? "bg-white text-indigo-600 shadow-xl shadow-indigo-600/5 border border-indigo-100 ring-2 ring-indigo-50" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                     {t}
                  </button>
               ))}
            </div>

            <div className="relative group w-full lg:w-72">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
               <input 
                 type="text" 
                 placeholder="Search student identity..." 
                 className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 antialiased"
               />
            </div>
         </div>
      </section>

      {/* STUDENT FEED */}
      <div className="grid grid-cols-1 gap-6">
         {students.map((student, idx) => (
            <AcademicStudentCard key={idx} {...student} idx={idx} />
         ))}
         
         <footer className="pt-12 text-center opacity-60">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] antialiased">
               End of managed student listing • Refined Analytics
            </p>
         </footer>
      </div>
    </div>
  );
};

export default AcademicStudents;
