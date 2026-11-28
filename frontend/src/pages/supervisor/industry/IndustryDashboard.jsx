import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users, ClipboardCheck, ClipboardList,
  ChevronRight, Search, Plus,
  GraduationCap, Clock, MoreHorizontal,
  Briefcase, Activity, ArrowUpRight,
  ShieldCheck, HelpCircle, UserPlus, TrendingUp,
  Loader2, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/Avatar';
import AddInternModal from './AddInternModal';
import EndorsementModal from './EndorsementModal';

const MetricCard = ({ icon: Icon, title, value, color, detail, isLoading }) => (
  <div className="bg-white rounded-2xl p-7 border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-slate-200/40 transition-all duration-300 group relative overflow-hidden flex items-start gap-6">
     <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0 transition-transform group-hover:scale-110", color)}>
        <Icon className="w-6 h-6 border border-black/5 rounded" />
     </div>
     <div className="flex-1 min-w-0">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 antialiased">{title}</p>
        <div className="flex items-end gap-3 mb-2">
           {isLoading ? (
              <Loader2 className="w-8 h-8 text-slate-200 animate-spin" />
           ) : (
              <h3 className="text-4xl font-black text-slate-900 leading-none antialiased">{value}</h3>
           )}
        </div>
        <p className="text-[10px] font-bold text-slate-400 opacity-60 leading-relaxed uppercase tracking-tighter">{detail}</p>
     </div>
     <ArrowUpRight className="absolute top-4 right-4 w-4 h-4 text-slate-200 group-hover:text-indigo-500 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
  </div>
);

const PendingReviewCard = ({ name, week, course, image, idx, onReview }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: idx * 0.05 }}
    className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-indigo-200 hover:shadow-md transition-all flex items-center gap-6 group"
  >
     <div className="relative shrink-0">
        <div className="w-14 h-14 rounded-xl overflow-hidden shadow-inner border border-slate-100 group-hover:ring-4 ring-brand/10 transition-all">
           <Avatar src={image} name={name} rounded="rounded-xl" size="md" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-500/10 shadow-sm" />
     </div>
     <div className="flex-1 min-w-0">
        <h4 className="text-lg font-bold text-slate-900 antialiased truncate mb-1 leading-none">{name}</h4>
        <div className="flex items-center gap-3">
           <p className="text-xs font-black text-indigo-500 uppercase tracking-widest leading-none">Week {week}</p>
           <span className="w-1 h-1 bg-slate-300 rounded-full" />
           <p className="text-xs font-bold text-slate-400 truncate opacity-80 leading-none antialiased lowercase first-letter:uppercase">{course}</p>
        </div>
     </div>
     <button onClick={onReview} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all">
        Review
     </button>
  </motion.div>
);

const IndustryDashboard = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [endorsementTarget, setEndorsementTarget] = useState(null);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['industry-stats'],
    queryFn: async () => {
      const response = await api.get('/logbook/stats/');
      return response.data;
    }
  });

  const { data, isLoading: summariesLoading } = useQuery({
    queryKey: ['pending-summaries'],
    queryFn: async () => {
      const response = await api.get('/logbook/weekly-summaries/');
      const results = response.data.results || response.data;
      // Local filter since the backend list returns all for now
      return results.filter(s => !s.is_endorsed_by_industry);
    }
  });

  const summaries = data || [];

  return (
    <div className="space-y-12">
      {/* HEADER SECTION */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
         <div className="space-y-4 flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-[0.15em] border border-indigo-100">
               <ShieldCheck className="w-3.5 h-3.5" />
               Industrial Supervision Console
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] antialiased">
               Mentorship Hub,<br/>
               <span className="text-indigo-600">Supervisor</span>.
            </h2>
         </div>
      </section>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <MetricCard 
           icon={Users} 
           title="Active Interns" 
           value={stats?.assigned_students || 0} 
           isLoading={statsLoading}
           color="bg-white text-indigo-600 border border-slate-100" 
           detail="Students currently under your supervision"
         />
         <MetricCard 
           icon={ClipboardCheck} 
           title="Reviews Due" 
           value={stats?.pending_endorsements || 0} 
           isLoading={statsLoading}
           color="bg-indigo-600 text-white" 
           detail="Daily entries awaiting your verification"
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
         {/* PENDING REVIEWS LIST */}
         <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between px-2">
               <div className="flex items-center gap-4">
                  <h3 className="text-xl font-black text-slate-900 antialiased tracking-tight">Pending Activity Reviews</h3>
                  <span className="px-3.5 py-1.5 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-indigo-100">PRIORITY</span>
               </div>
            </div>

            <div className="space-y-4">
               {summariesLoading ? (
                  <div className="flex flex-col items-center py-20 gap-4 opacity-20">
                     <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
                     <p className="text-[10px] font-black uppercase tracking-[0.3em]">Querying student datasets...</p>
                  </div>
               ) : (summaries?.length > 0) ? (
                  summaries.map((item, idx) => (
                    <PendingReviewCard
                      key={item.id}
                      name={item.student_name}
                      week={item.week_number}
                      course={item.student_course}
                      image={item.student_profile_image}
                      idx={idx}
                      onReview={() => setEndorsementTarget({
                        id: item.id,
                        kind: 'weekly',
                        label: `${item.student_name} • Week ${item.week_number}`,
                        snippet: item.industry_comment || `Week ${item.week_number} summary submitted on ${item.created_at?.slice(0,10)}.`,
                      })}
                    />
                  ))
               ) : (
                  <div className="bg-white rounded-[2.5rem] p-20 border border-dashed border-slate-200 text-center flex flex-col items-center">
                     <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mb-6 ring-8 ring-emerald-50">
                        <ShieldCheck className="w-8 h-8" />
                     </div>
                     <h4 className="text-sm font-black text-slate-900 antialiased uppercase tracking-widest mb-2">Zero Pending Backlog</h4>
                     <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">All intern journals are currently up to date.</p>
                  </div>
               )}
            </div>
         </div>

         {/* SIDEBAR WIDGETS */}
         <div className="space-y-10">
            <div className="bg-slate-50 rounded-[2.5rem] p-10 border border-slate-200/60 text-center relative overflow-hidden group">
               <div className="w-20 h-20 bg-white shadow-xl rounded-3xl flex items-center justify-center mx-auto mb-8">
                  <UserPlus className="w-10 h-10 text-indigo-500" />
               </div>
               <h4 className="text-lg font-black text-slate-900 antialiased mb-3 uppercase tracking-widest leading-none">Add Intern</h4>
               <p className="text-slate-400 text-xs font-bold leading-relaxed mb-10 antialiased">
                  Add a new student to your list via their Matric Number.
               </p>
               <button onClick={() => setShowAddModal(true)} className="w-full py-4 bg-white border border-indigo-200 text-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-[0.98]">
                  Add Student
               </button>
            </div>
         </div>
      </div>

      <AddInternModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
      <EndorsementModal key={endorsementTarget ? `${endorsementTarget.kind}-${endorsementTarget.id}` : 'closed'} isOpen={!!endorsementTarget} target={endorsementTarget} onClose={() => setEndorsementTarget(null)} />
    </div>
  );
};

export default IndustryDashboard;
