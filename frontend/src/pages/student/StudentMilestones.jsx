import React from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, Calendar, CheckCircle2, 
  Clock, AlertCircle, Briefcase, GraduationCap, 
  BookOpen, Award, Loader2, ShieldCheck,
  ChevronRight, Landmark, MoreHorizontal,
  BookmarkCheck, TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const TimelineStep = ({ date, title, desc, status, isLast, idx }) => {
  const statusConfig = {
    'COMPLETED': { color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: BookmarkCheck, dot: 'bg-emerald-500' },
    'IN_PROGRESS': { color: 'text-indigo-600 bg-indigo-50 border-indigo-100', icon: Clock, dot: 'bg-indigo-500' },
    'UPCOMING': { color: 'text-slate-400 bg-slate-50 border-slate-100', icon: Calendar, dot: 'bg-slate-300' },
  };

  const { color, icon: StatusIcon, dot } = statusConfig[status || 'UPCOMING'];

  return (
    <div className="flex gap-10">
      <div className="flex flex-col items-center">
        <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center relative z-10 shadow-sm border", color)}>
           <StatusIcon className="w-6.5 h-6.5" />
        </div>
        {!isLast && <div className={cn("w-0.5 flex-1 my-3 bg-slate-200/60 transition-all", status === 'COMPLETED' ? "bg-emerald-200" : "")} />}
      </div>
      
      <div className="flex-1 pb-12">
         <motion.div 
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ delay: idx * 0.1 }}
           className="bg-white rounded-[2rem] p-8 border border-slate-200/60 shadow-sm group hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 transition-all cursor-pointer relative"
         >
            <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-3">
                  <span className={cn("w-2 h-2 rounded-full", dot)} />
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none antialiased">{date || 'SCHEDULED'}</span>
               </div>
               <button className="text-slate-300 hover:text-slate-500 transition-colors"><MoreHorizontal className="w-5 h-5" /></button>
            </div>
            
            <h4 className="text-xl font-black text-slate-900 mb-3 tracking-tight antialiased leading-none">{title}</h4>
            <p className="text-slate-500 text-sm leading-relaxed antialiased pr-6 opacity-80">
               {desc || 'This milestone represents a critical phase of your industrial training. Ensure all compliance documents are verified by your supervisor.'}
            </p>
            
            <div className="mt-8 flex items-center gap-2 text-indigo-600 text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
               See Requirements
               <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
         </motion.div>
      </div>
    </div>
  );
};

const StudentMilestones = () => {
  const navigate = useNavigate();

  const { data: milestones, isLoading } = useQuery({
    queryKey: ['milestones'],
    queryFn: async () => {
      const response = await api.get('/logbook/milestones/');
      return response.data.results || response.data;
    }
  });

  const getStatus = (m) => {
    if (m.is_completed) return 'COMPLETED';
    return 'UPCOMING';
  };

  const completedCount = Array.isArray(milestones) ? milestones.filter(m => m.is_completed).length : 0;
  const totalCount = Array.isArray(milestones) ? milestones.length : 0;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* PROFESSIONAL COMPLIANCE HEADER */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-4">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2.5 bg-white border border-slate-200 text-slate-400 rounded-lg hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm">
               <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
               <h2 className="text-3xl font-black text-slate-900 tracking-tight antialiased">Project Timeline</h2>
               <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mt-1 antialiased">Certification Compliance Path</p>
            </div>
         </div>
         
         <div className="flex items-center gap-4 px-6 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
               <Award className="w-6 h-6 border border-black/5 rounded" />
            </div>
            <div className="min-w-0">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Certification Status</p>
               <h4 className={cn("text-sm font-bold antialiased leading-none", progressPercent === 100 ? "text-emerald-500" : "text-indigo-600")}>
                  {progressPercent}% VERIFIED
               </h4>
            </div>
         </div>
      </header>

      {/* COMPLIANCE PROGRESS METER */}
      <section className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-900/40 relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/15 rounded-full blur-[100px] -mr-[200px] -mt-[200px] group-hover:bg-indigo-600/25 transition-all duration-1000" />
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="space-y-6 flex-1 text-center md:text-left">
               <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest opacity-80 backdrop-blur-md antialiased">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Compliance Analytics
               </div>
               <h3 className="text-4xl font-black tracking-tight leading-tight antialiased">
                  {completedCount} of {totalCount} Major<br/>Milestones Completed
               </h3>
               <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-md antialiased opacity-80">
                  Ensure all milestones are documented with signed supervisor evidence to qualify for your final SIWES certificate.
               </p>
            </div>

            <div className="relative shrink-0 group">
               <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center p-3 backdrop-blur-xl border border-white/10 ring-8 ring-white/5 shadow-2xl">
                  <div className="w-full h-full rounded-full border-4 border-indigo-500 flex flex-col items-center justify-center bg-slate-900 shadow-inner group-hover:scale-105 transition-all">
                     <span className="text-3xl font-black leading-none antialiased">{progressPercent}</span>
                     <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300 opacity-60">Percent</span>
                  </div>
               </div>
               <div className="absolute -bottom-2 -right-2 bg-indigo-600 text-white w-9 h-9 rounded-xl flex items-center justify-center shadow-lg border-2 border-slate-900 rotate-12 group-hover:rotate-0 transition-all">
                  <TrendingUp className="w-5 h-5" />
               </div>
            </div>
         </div>
         
         <div className="mt-12 h-3 bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: isLoading ? 0 : `${progressPercent}%` }}
               transition={{ duration: 1.5, ease: "circOut" }}
               className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full shadow-[0_0_20px_rgba(79,70,229,0.5)]" 
            />
         </div>
      </section>

      {/* COMPLIANCE PIPELINE */}
      <div className="space-y-4 pt-4">
         <div className="flex items-center gap-4 px-4 mb-8">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em] antialiased">Compliance Pipeline</h3>
            <div className="h-px bg-slate-100 flex-1" />
         </div>
         
         <div className="space-y-4 pb-24">
            {isLoading ? (
               <div className="p-24 text-center text-slate-300">
                  <Loader2 className="w-12 h-12 animate-spin mx-auto mb-6 opacity-20" />
                  <p className="font-bold uppercase tracking-widest text-[11px] opacity-40">Architecting Timeline View</p>
               </div>
            ) : milestones?.length > 0 ? (
               milestones.map((milestone, idx) => (
                 <TimelineStep 
                   key={milestone.id}
                   idx={idx}
                   date={milestone.due_date ? new Date(milestone.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase() : 'SCHEDULED'}
                   title={milestone.title}
                   desc={milestone.description}
                   status={getStatus(milestone)}
                   isLast={idx === milestones.length - 1}
                 />
               ))
            ) : (
               <div className="p-24 text-center border-2 border-dashed border-slate-200 rounded-[3rem] bg-slate-50/50">
                  <Landmark className="w-12 h-12 text-slate-200 mx-auto mb-6" />
                  <p className="text-slate-400 text-xs font-black uppercase tracking-widest antialiased">No roadmap data provided by the academic office</p>
               </div>
            )}
         </div>
      </div>
    </div>
  );
};
export default StudentMilestones;
