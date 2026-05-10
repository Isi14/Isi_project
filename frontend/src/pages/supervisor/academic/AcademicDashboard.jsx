import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, BookOpen, Clock, CheckCircle2, 
  Search, Filter, ChevronRight, Activity,
  ShieldCheck, LayoutDashboard, History,
  MapPin, Loader2, ArrowUpRight,
  UserPlus, FileText, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import GradingModal from './GradingModal';

const AcademicMetric = ({ title, value, detail, color, icon: Icon, isLoading }) => (
  <div className="bg-white rounded-2xl p-7 border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 group">
    <div className="flex items-start justify-between mb-8">
       <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-110 shadow-sm", color)}>
          <Icon className="w-5.5 h-5.5" />
       </div>
       <button className="text-slate-300 hover:text-slate-500 transition-colors">
          <Activity className="w-4 h-4" />
       </button>
    </div>
    <div>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 antialiased">{title}</p>
       <div className="flex items-center gap-3">
          {isLoading ? (
             <Loader2 className="w-8 h-8 text-slate-100 animate-spin" />
          ) : (
             <h3 className="text-4xl font-black text-slate-900 leading-none antialiased">{value}</h3>
          )}
          {detail && (
             <span className="text-[10px] font-bold text-green-500 bg-green-50 px-2 py-0.5 rounded-md antialiased uppercase">
                {detail}
             </span>
          )}
       </div>
    </div>
  </div>
);

const StudentActivityCard = ({ name, matric, week, progress, status, statusColor, lastLog, placement, idx, onGrade }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: idx * 0.05 }}
    onClick={onGrade}
    className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/60 transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 group relative cursor-pointer"
  >
     <div className="flex items-start gap-6 pb-6 border-b border-slate-50">
        <div className="relative shrink-0 pt-0.5">
           <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden shadow-inner group-hover:rotate-3 transition-transform">
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=b6e3f4`} 
                className="w-full h-full object-cover" 
                alt={name}
              />
           </div>
        </div>
        
        <div className="flex-1 min-w-0">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
              <div className="min-w-0">
                 <h4 className="text-lg font-black text-slate-900 antialiased truncate leading-none mb-1 uppercase tracking-tight">{name}</h4>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{matric} • Training Week {week}</p>
              </div>
           </div>
           
           <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
                 <span>Placement Progress</span>
                 <span className="text-indigo-600">{progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${progress}%` }}
                   className="h-full bg-indigo-600 rounded-full transition-all" 
                 />
              </div>
           </div>
        </div>
     </div>

     <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-3 opacity-60">
           <History className="w-3.5 h-3.5 text-slate-400" />
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight antialiased">
              {placement}
           </p>
        </div>
        <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all active:scale-90">
           <ArrowUpRight className="w-5 h-5 pointer-events-none" />
        </button>
     </div>
  </motion.div>
);

const AcademicDashboard = () => {
  const [activeTab, setActiveTab] = useState('Needs Review');
  const [gradingTarget, setGradingTarget] = useState(null);
  
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['academic-stats'],
    queryFn: async () => {
      const response = await api.get('/logbook/stats/');
      return response.data;
    }
  });

  const { data: assessmentData, isLoading: assessmentsLoading } = useQuery({
    queryKey: ['academic-assessments'],
    queryFn: async () => {
      const response = await api.get('/logbook/weekly-summaries/');
      return response.data.results || response.data;
    }
  });

  const assessments = assessmentData || [];

  const filteredSummaries = assessments?.filter(s => {
    if (activeTab === 'Needs Review') return s.is_endorsed_by_industry && !s.is_reviewed_by_academic;
    if (activeTab === 'Active') return true;
    return true;
  });

  return (
    <div className="space-y-12">
      <section className="space-y-8">
         <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="space-y-3 flex-1 text-center lg:text-left">
               <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-none antialiased uppercase">SIWES Analytical Hub</h2>
               <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased">Internal Compliance Control</p>
            </div>
         </div>

         {/* ACADEMIC METRICS GRID */}
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AcademicMetric title="ASSIGNED" value={stats?.total_students || 0} isLoading={statsLoading} icon={Users} color="bg-indigo-600 text-white border-transparent" />
            <AcademicMetric title="PENDING LOGS" value={stats?.pending_reviews || 0} isLoading={statsLoading} detail="PRIORITY" icon={FileText} color="bg-white text-rose-500 border-rose-100 shadow-xl shadow-rose-500/5" />
            <AcademicMetric title="COMPLETED" value={stats?.completed_reviews || 0} isLoading={statsLoading} icon={CheckCircle2} color="bg-white text-slate-900 border-slate-100" />
            <AcademicMetric title="SYSTEM STATUS" value="Optimal" icon={ShieldCheck} color="bg-white text-indigo-600 border-slate-100" />
         </div>
      </section>

      {/* TABS ENGINE */}
      <section className="space-y-10 pt-4 pb-20">
         <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-slate-200 pb-2">
            <nav className="flex items-center gap-10">
               {['All Students', 'Needs Review', 'Active'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "pb-4 font-black text-xs uppercase tracking-[0.25em] transition-all relative flex items-center gap-3 antialiased",
                      activeTab === tab ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                     {tab}
                     {activeTab === tab && (
                        <motion.div layoutId="academic-tab-active" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full" />
                     )}
                  </button>
               ))}
            </nav>
         </header>

         {/* STUDENT FEED */}
         <div className="grid grid-cols-1 gap-6">
            {assessmentsLoading ? (
               <div className="flex flex-col items-center py-20 gap-4 opacity-20">
                  <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
               </div>
            ) : filteredSummaries?.length > 0 ? (
               filteredSummaries.map((s, idx) => (
                  <StudentActivityCard
                    key={s.id}
                    name={s.student_name}
                    matric={s.student_matric}
                    week={s.week_number}
                    progress={Math.floor((s.week_number / 24) * 100)}
                    placement={s.student_course}
                    idx={idx}
                    onGrade={() => setGradingTarget(s)}
                  />
               ))
            ) : (
               <div className="bg-white rounded-[2.5rem] p-20 border border-dashed border-slate-200 text-center flex flex-col items-center">
                  <FileText className="w-12 h-12 text-slate-100 mb-6" />
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest antialiased">No activity records found under this filter</h4>
               </div>
            )}
         </div>
      </section>

      <GradingModal isOpen={!!gradingTarget} target={gradingTarget} onClose={() => setGradingTarget(null)} />
    </div>
  );
};

export default AcademicDashboard;
