import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plane, MapPin, Search, Filter, 
  Calendar, CheckCircle2, Clock, 
  AlertCircle, MessageSquare, 
  MoreVertical, FileText, ChevronRight,
  ShieldCheck, Loader2, Landmark, 
  Trash2, Edit3, ArrowUpRight,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

const VisitationCard = ({ studentName, date, distance, status, color, idx }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: idx * 0.05 }}
    className="bg-white rounded-2xl p-6 border border-slate-200/60 transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 group relative overflow-hidden"
  >
     <div className="flex items-start gap-6">
        <div className="w-16 h-16 bg-slate-50 text-indigo-500 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-indigo-50 transition-colors group-hover:scale-105 transition-transform">
           <Plane className="w-8 h-8 pointer-events-none group-hover:rotate-12 transition-transform" />
        </div>
        
        <div className="flex-1 min-w-0 pt-1">
           <div className="flex items-center justify-between gap-4 mb-3">
              <h4 className="text-lg font-black text-slate-900 antialiased truncate leading-none uppercase">{studentName}</h4>
              <div className={cn("px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest border antialiased", color)}>
                 {status}
              </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                 <Calendar className="w-4 h-4 text-slate-300" />
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest antialiased">{date}</p>
              </div>
              <div className="flex items-center gap-3">
                 <MapPin className="w-4 h-4 text-slate-300" />
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest antialiased">{distance} Radius</p>
              </div>
           </div>
        </div>
     </div>

     <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3 opacity-60">
           <ShieldCheck className="w-4 h-4 text-slate-300" />
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] antialiased">Verified GPS Log</p>
        </div>
        <div className="flex items-center gap-2">
           <button className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-indigo-600/40 transition-all antialiased active:scale-95 group-hover:px-8">
              Document Visit
           </button>
           <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all active:scale-90">
              <MoreVertical className="w-5 h-5 flex items-center justify-center p-0.5" />
           </button>
        </div>
     </div>
  </motion.div>
);

const AcademicVisits = () => {
  const [activeFilter, setActiveFilter] = useState('Scheduled');
  
  const visits = [
    { studentName: "Adewale Johnson", date: "April 12, 2026", distance: "12km", status: "SCHEDULED", color: "text-amber-600 bg-amber-50 border-amber-100" },
    { studentName: "Chioma Okoro", date: "April 15, 2026", distance: "45km", status: "PENDING LOG", color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
    { studentName: "Musa Ibrahim", date: "March 28, 2026", distance: "8km", status: "VERIFIED", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
  ];

  const filters = ['Scheduled', 'Pending Evidence', 'Verified History'];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      {/* PROFESSIONAL VISITATION HEADER */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 py-2">
         <div className="space-y-4">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">Visitation Engine</h2>
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Logistical Monitoring & Site Audits</p>
         </div>
         <button className="btn-primary group">
            <Plus className="w-5 h-5 group-hover:scale-110 active:scale-95 transition-all" />
            <span className="hidden sm:inline">New Site Assignment</span>
         </button>
      </header>

      {/* FILTERS HUD */}
      <section className="bg-white rounded-[2rem] border border-slate-200/60 p-6 shadow-sm space-y-8">
         <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3 p-1 bg-slate-50 rounded-2xl border border-slate-100 w-full lg:w-auto">
               {filters.map(f => (
                  <button 
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={cn(
                      "flex-1 lg:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all antialiased",
                      activeFilter === f ? "bg-white text-indigo-600 shadow-xl shadow-indigo-600/5 border border-indigo-100 ring-2 ring-indigo-50" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                     {f}
                  </button>
               ))}
            </div>

            <div className="relative group w-full lg:w-72 self-end">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
               <input 
                 type="text" 
                 placeholder="Search student or location..." 
                 className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 antialiased"
               />
            </div>
         </div>
      </section>

      {/* VISITATION PIPELINE */}
      <div className="grid grid-cols-1 gap-6">
         {visits.map((v, idx) => (
            <VisitationCard key={idx} {...v} idx={idx} />
         ))}
         
         <footer className="pt-24 text-center opacity-60">
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full mx-auto shadow-sm" />
         </footer>
      </div>
    </div>
  );
};

export default AcademicVisits;
