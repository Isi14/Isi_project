import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search, ClipboardList, Loader2, Award,
  CheckCircle2, AlertCircle, FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import GradingModal from './GradingModal';

const SummaryCard = ({ summary, idx, onGrade }) => {
  const reviewed = summary.is_reviewed_by_academic;
  const endorsed = summary.is_endorsed_by_industry;
  const status = reviewed
    ? { label: `GRADED · ${summary.academic_score}/100`, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: CheckCircle2 }
    : endorsed
      ? { label: 'NEEDS REVIEW', color: 'text-amber-600 bg-amber-50 border-amber-100', icon: AlertCircle }
      : { label: 'AWAITING INDUSTRY ENDORSEMENT', color: 'text-slate-400 bg-slate-50 border-slate-100', icon: FileText };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.04 }}
      className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/60 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 transition-all"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex flex-col items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 text-slate-500 rounded-2xl shrink-0 border border-slate-100 shadow-inner">
          <span className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Week</span>
          <span className="text-2xl sm:text-3xl font-black leading-none antialiased">{summary.week_number}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h4 className="text-base sm:text-lg font-black text-slate-900 antialiased leading-none uppercase tracking-tight mb-1">{summary.student_name || 'Unknown'}</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{summary.student_matric} • {summary.student_course}</p>
            </div>
            <div className={cn("self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border", status.color)}>
              <status.icon className="w-3 h-3" />
              {status.label}
            </div>
          </div>

          {summary.industry_comment && (
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 sm:p-4 mb-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Industry Note</p>
              <p className="text-xs text-slate-600 leading-relaxed italic line-clamp-3">"{summary.industry_comment}"</p>
            </div>
          )}

          {summary.academic_comment && (
            <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 sm:p-4 mb-3">
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Your Comment</p>
              <p className="text-xs text-slate-700 leading-relaxed italic line-clamp-4">"{summary.academic_comment}"</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onGrade(summary)}
              disabled={!endorsed}
              className="flex-1 px-5 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Award className="w-3.5 h-3.5" />
              {reviewed ? 'Update Grade' : 'Grade Summary'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AcademicLogs = () => {
  const [activeFilter, setActiveFilter] = useState('Needs Review');
  const [search, setSearch] = useState('');
  const [gradingTarget, setGradingTarget] = useState(null);
  const [searchParams] = useSearchParams();
  const studentFilter = searchParams.get('student');

  const { data, isLoading } = useQuery({
    queryKey: ['academic-weekly', studentFilter],
    queryFn: async () => {
      const url = studentFilter
        ? `/logbook/weekly-summaries/?student=${studentFilter}`
        : '/logbook/weekly-summaries/';
      const response = await api.get(url);
      return response.data.results || response.data;
    },
  });

  const summaries = useMemo(() => data || [], [data]);

  const filtered = useMemo(() => {
    let list = summaries;
    if (activeFilter === 'Needs Review') list = list.filter(s => s.is_endorsed_by_industry && !s.is_reviewed_by_academic);
    else if (activeFilter === 'Graded') list = list.filter(s => s.is_reviewed_by_academic);
    else if (activeFilter === 'Pending Industry') list = list.filter(s => !s.is_endorsed_by_industry);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.student_name?.toLowerCase().includes(q) ||
        s.student_matric?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [summaries, activeFilter, search]);

  const filters = ['Needs Review', 'Graded', 'Pending Industry', 'All'];

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 py-2">
        <div className="space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">Analytical Records</h2>
          <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Weekly Summary Grading Queue</p>
        </div>
      </header>

      <section className="bg-white rounded-[2rem] border border-slate-200/60 p-4 sm:p-6 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-2xl border border-slate-100 overflow-x-auto">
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

          <div className="relative group w-full lg:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by student..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 antialiased"
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5">
        {isLoading ? (
          <div className="flex flex-col items-center py-20 gap-4 opacity-30">
            <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
          </div>
        ) : filtered.length > 0 ? (
          filtered.map((summary, idx) => (
            <SummaryCard
              key={summary.id}
              summary={summary}
              idx={idx}
              onGrade={setGradingTarget}
            />
          ))
        ) : (
          <div className="bg-white rounded-[2rem] p-16 border border-dashed border-slate-200 text-center flex flex-col items-center">
            <ClipboardList className="w-10 h-10 text-slate-200 mb-4" />
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">No summaries match this filter.</p>
          </div>
        )}
      </div>

      <GradingModal isOpen={!!gradingTarget} target={gradingTarget} onClose={() => setGradingTarget(null)} />
    </div>
  );
};

export default AcademicLogs;
