import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ClipboardList, Search, Filter, 
  MessageSquare, UserCircle, CheckCircle2,
  AlertCircle, History, Clock, 
  ArrowUpRight, Edit3, MoreVertical,
  Check, X, FileText, Loader2, Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/Avatar';
import EndorsementModal from './EndorsementModal';

const LogReviewCard = ({ studentName, studentImage, date, content, status, idx, onEndorse, comment, endorsedAt }) => {
  const statusConfig = {
    'Needs Review': { color: 'text-amber-600 bg-amber-50 border-amber-100', icon: Clock },
    'Approved': { color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: CheckCircle2 },
  };

  const { color, icon: StatusIcon } = statusConfig[status || 'Needs Review'];
  const formattedDate = new Date(date);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 border border-slate-200/60 transition-all hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-500/5 group overflow-hidden"
    >
       <div className="flex flex-col md:flex-row md:items-start gap-10">
          <div className="flex flex-col items-center justify-center w-20 h-20 bg-slate-50 text-slate-400 rounded-3xl group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0 border border-slate-100 shadow-inner">
             <span className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{formattedDate.toLocaleDateString('en-US', { weekday: 'short' })}</span>
             <span className="text-3xl font-black leading-none antialiased">{formattedDate.getDate()}</span>
          </div>
          
          <div className="flex-1 min-w-0">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-6">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm ring-4 ring-slate-50">
                      <Avatar src={studentImage} name={studentName} rounded="rounded-xl" size="sm" />
                   </div>
                   <div>
                      <h4 className="text-lg font-black text-slate-900 antialiased leading-none mb-1 uppercase tracking-tight">{studentName}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Journal Submission</p>
                   </div>
                </div>
                <div className={cn("px-3.5 py-1.5 rounded-lg flex items-center gap-2 text-[10px] font-black uppercase tracking-widest border transition-colors", color)}>
                   <StatusIcon className="w-3.5 h-3.5" />
                   {status}
                </div>
             </div>
             
             <div className="bg-slate-50 rounded-[1.5rem] p-6 sm:p-8 border border-slate-100 mb-6 relative">
                <div className="absolute top-4 right-6 opacity-10">
                   <FileText className="w-12 h-12" />
                </div>
                <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <Activity className="w-3 h-3" />
                   Field Activity narrative
                </h4>
                <p className="text-slate-600 text-[15px] leading-relaxed antialiased font-medium">
                   {content}
                </p>
             </div>

             {comment && (
                <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5 mb-6 flex gap-3">
                   <MessageSquare className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                   <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Your Comment</p>
                      <p className="text-sm text-slate-700 leading-relaxed italic">"{comment}"</p>
                      {endorsedAt && (
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                            Endorsed {new Date(endorsedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                         </p>
                      )}
                   </div>
                </div>
             )}

             <div className="flex flex-col sm:flex-row items-center gap-4">
                <button
                   onClick={onEndorse}
                   disabled={status === 'Approved'}
                   className="w-full sm:flex-1 px-8 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-slate-900/20 hover:bg-indigo-600 hover:shadow-indigo-600/40 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   <Check className="w-4 h-4 text-emerald-400" />
                   {status === 'Approved' ? 'Already Acknowledged' : 'Acknowledge Technical Entry'}
                </button>
                <button onClick={onEndorse} className="w-full sm:w-auto px-8 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-indigo-200 hover:text-indigo-600 transition-all flex items-center justify-center gap-3 active:scale-95">
                   <Edit3 className="w-4 h-4" />
                   Add Commentary
                </button>
             </div>
          </div>
       </div>
    </motion.div>
  );
};

const IndustryLogs = () => {
  const [activeFilter, setActiveFilter] = useState('Pending');
  const [currentTime] = useState(() => Date.now());
  const [endorsementTarget, setEndorsementTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['industrial-ledger'],
    queryFn: async () => {
      const response = await api.get('/logbook/daily-entries/');
      return response.data.results || response.data;
    }
  });

  const logs = useMemo(() => {
    const all = data || [];
    const now = currentTime;
    if (activeFilter === 'Pending') return all.filter(l => !l.is_endorsed_by_industry);
    if (activeFilter === 'Approved') return all.filter(l => l.is_endorsed_by_industry);
    if (activeFilter === 'Urgent Alerts') {
      return all.filter(l => {
        if (l.is_endorsed_by_industry) return false;
        const ageDays = (now - new Date(l.date).getTime()) / 86400000;
        return ageDays > 3;
      });
    }
    return all;
  }, [data, activeFilter, currentTime]);

  const filters = ['Pending', 'Approved', 'All Sessions', 'Urgent Alerts'];

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32 px-2 sm:px-0">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 py-2">
         <div className="space-y-3 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight antialiased uppercase">Industrial Ledger</h2>
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Journal Verification Engine</p>
         </div>
         <div className="flex items-center gap-2 p-1.5 bg-slate-100/50 rounded-2xl border border-slate-100 overflow-x-auto">
            {filters.map(f => (
               <button 
                 key={f}
                 onClick={() => setActiveFilter(f)}
                 className={cn(
                   "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all antialiased whitespace-nowrap shrink-0",
                   activeFilter === f ? "bg-white text-indigo-600 shadow-xl shadow-indigo-600/5 border border-indigo-100" : "text-slate-400 hover:text-slate-600"
                 )}
               >
                  {f}
               </button>
            ))}
         </div>
      </header>

      {/* REVIEWS STREAM */}
      <div className="space-y-8">
         {isLoading ? (
            <div className="flex flex-col items-center py-32 gap-6 opacity-20">
               <Loader2 className="w-16 h-16 animate-spin text-indigo-600" />
               <p className="text-[11px] font-black uppercase tracking-[0.4em]">Querying ledger datasets...</p>
            </div>
         ) : logs?.length > 0 ? (
            logs.map((log, idx) => (
               <LogReviewCard
                 key={log.id}
                 studentName={log.student_name}
                 studentImage={log.student_profile_image}
                 date={log.date}
                 content={log.activity_description}
                 status={log.is_endorsed_by_industry ? 'Approved' : 'Needs Review'}
                 comment={log.industry_comment}
                 endorsedAt={log.endorsed_at}
                 idx={idx}
                 onEndorse={() => setEndorsementTarget({
                   id: log.id,
                   kind: 'daily',
                   label: `${log.student_name} • ${log.date}`,
                   snippet: log.activity_description,
                 })}
               />
            ))
         ) : (
            <div className="bg-slate-50 rounded-[3rem] p-32 border-2 border-dashed border-slate-200 text-center flex flex-col items-center group">
               <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform border border-slate-100">
                  <ClipboardList className="w-10 h-10 text-slate-200" />
               </div>
               <h4 className="text-lg font-black text-slate-900 antialiased uppercase tracking-widest mb-3">Ledger Clear</h4>
               <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] max-w-xs leading-relaxed">Your assigned interns have no pending technical entries for review.</p>
            </div>
         )}
      </div>

      <EndorsementModal key={endorsementTarget ? `${endorsementTarget.kind}-${endorsementTarget.id}` : 'closed'} isOpen={!!endorsementTarget} target={endorsementTarget} onClose={() => setEndorsementTarget(null)} />
    </div>
  );
};

export default IndustryLogs;
