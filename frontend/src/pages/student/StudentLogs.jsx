import React from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, Search, Filter, History, 
  ChevronRight, Calendar, FileText, 
  Clock, CheckCircle2, AlertCircle,
  MoreVertical, Archive, ArrowUpRight,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const LogCard = ({ date, text, status, color, idx }) => {
  const formattedDate = new Date(date);
  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/60 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group overflow-hidden relative"
    >
       <div className="flex flex-col sm:flex-row sm:items-start gap-6 sm:gap-10">
          <div className="flex flex-col items-center justify-center w-16 h-16 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0 border border-slate-100 shadow-inner">
             <span className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">{formattedDate.toLocaleDateString('en-US', { weekday: 'short' })}</span>
             <span className="text-2xl font-black leading-none antialiased">{formattedDate.getDate()}</span>
          </div>
          
          <div className="flex-1 min-w-0">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                   <Calendar className="w-4 h-4 text-slate-300" />
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      {formattedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                   </p>
                </div>
                <div className={cn("px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border flex items-center gap-2", color)}>
                   <CheckCircle2 className="w-3 h-3" />
                   {status}
                </div>
             </div>
             <p className="text-slate-600 text-[14px] leading-relaxed antialiased font-medium line-clamp-3 group-hover:line-clamp-none transition-all pr-2">
                {text}
             </p>
          </div>
          
          <button className="absolute top-6 right-6 p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
             <MoreVertical className="w-5 h-5 flex items-center justify-center" />
          </button>
       </div>
    </motion.div>
  );
};

const StudentLogs = () => {
  const { setIsAddLogOpen } = useOutletContext();
  
  const { data, isLoading } = useQuery({
    queryKey: ['daily-entries'],
    queryFn: async () => {
      const response = await api.get('/logbook/daily-entries/');
      // Handle paginated or non-paginated response
      return response.data.results || response.data;
    }
  });

  const entries = data || [];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24 px-4 sm:px-0">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 py-4">
         <div className="space-y-4 text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight antialiased uppercase">Project Ledger</h2>
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Historical Operational Records</p>
         </div>
         <button 
           onClick={() => setIsAddLogOpen(true)}
           className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-xl shadow-slate-900/20 hover:bg-indigo-600 hover:shadow-indigo-600/40 active:scale-95 transition-all flex items-center justify-center gap-4"
         >
            <Plus className="w-5 h-5" />
            New Observation
         </button>
      </header>

      {/* FILTER BAR HUD */}
      <section className="bg-white rounded-[2rem] border border-slate-200/60 p-5 shadow-sm space-y-6">
         <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3 p-1.5 bg-slate-50 border border-slate-100 rounded-2xl w-full lg:w-auto">
               {['All Records', 'Verified', 'Flagged'].map(f => (
                  <button 
                    key={f}
                    className={cn(
                      "flex-1 lg:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all antialiased",
                      f === 'All Records' ? "bg-white text-indigo-600 shadow-md border border-slate-200/60" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                     {f}
                  </button>
               ))}
            </div>
            <div className="relative group w-full lg:w-72 self-end">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
               <input 
                 type="text" 
                 placeholder="Search ledger..." 
                 className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 antialiased"
               />
            </div>
         </div>
      </section>

      {/* LEDGER STREAM */}
      <div className="space-y-8">
         {isLoading ? (
            <div className="flex flex-col items-center py-32 gap-6 opacity-20">
               <Loader2 className="w-16 h-16 animate-spin text-indigo-600" />
               <p className="text-[11px] font-black uppercase tracking-[0.4em]">Retrieving historical assets...</p>
            </div>
         ) : entries?.length > 0 ? (
            entries.map((log, idx) => (
               <LogCard 
                 key={log.id} 
                 date={log.date}
                 text={log.activity_description}
                 status="Recorded"
                 color="text-slate-600 bg-slate-50 border-slate-100"
                 idx={idx} 
               />
            ))
         ) : (
            <div className="bg-slate-50 rounded-[3rem] p-32 border-2 border-dashed border-slate-200 text-center flex flex-col items-center group">
               <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform border border-slate-100">
                  <Archive className="w-10 h-10 text-slate-200" />
               </div>
               <h4 className="text-lg font-black text-slate-900 antialiased uppercase tracking-widest mb-3">No Records Found</h4>
               <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] max-w-xs leading-relaxed">Begin your industrial journey by recording your first technical observation.</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default StudentLogs;
