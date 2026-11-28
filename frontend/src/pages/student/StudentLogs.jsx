import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Calendar, FileText, CheckCircle2, AlertCircle,
  MoreVertical, Archive, Loader2, MessageSquare, Award, Clock,
  ClipboardList,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const dailyStatus = (log) => {
  if (log.is_endorsed_by_industry) {
    return { label: 'VERIFIED', color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: CheckCircle2 };
  }
  if (log.industry_comment) {
    return { label: 'FLAGGED', color: 'text-amber-600 bg-amber-50 border-amber-100', icon: AlertCircle };
  }
  return { label: 'PENDING', color: 'text-slate-500 bg-slate-50 border-slate-100', icon: Clock };
};

const DailyLogCard = ({ log, idx }) => {
  const status = dailyStatus(log);
  const formattedDate = new Date(log.date);
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/60 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group overflow-hidden relative"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-8">
        <div className="flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0 border border-slate-100 shadow-inner">
          <span className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">{formattedDate.toLocaleDateString('en-US', { weekday: 'short' })}</span>
          <span className="text-2xl font-black leading-none antialiased">{formattedDate.getDate()}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-300" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                {formattedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className={cn("self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border", status.color)}>
              <StatusIcon className="w-3 h-3" />
              {status.label}
            </div>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed antialiased font-medium">
            {log.activity_description}
          </p>

          {log.industry_comment && (
            <div className="mt-4 bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex gap-3">
              <MessageSquare className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Industry Supervisor</p>
                <p className="text-xs text-slate-700 leading-relaxed italic">"{log.industry_comment}"</p>
                {log.endorsed_at && (
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                    {new Date(log.endorsed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const WeeklySummaryCard = ({ summary, idx }) => {
  const reviewed = summary.is_reviewed_by_academic;
  const endorsed = summary.is_endorsed_by_industry;
  const status = reviewed
    ? { label: `GRADED · ${summary.academic_score}/100`, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: Award }
    : endorsed
      ? { label: 'AWAITING ACADEMIC REVIEW', color: 'text-indigo-600 bg-indigo-50 border-indigo-100', icon: Clock }
      : { label: 'AWAITING INDUSTRY ENDORSEMENT', color: 'text-slate-500 bg-slate-50 border-slate-100', icon: Clock };
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/60 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-8">
        <div className="flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-slate-50 text-slate-500 rounded-2xl shrink-0 border border-slate-100 shadow-inner">
          <span className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Week</span>
          <span className="text-2xl font-black leading-none antialiased">{summary.week_number}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-300" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                {summary.start_date} → {summary.end_date}
              </p>
            </div>
            <div className={cn("self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border", status.color)}>
              <StatusIcon className="w-3 h-3" />
              {status.label}
            </div>
          </div>

          {summary.industry_comment && (
            <div className="mt-3 bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex gap-3">
              <MessageSquare className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Industry Supervisor</p>
                <p className="text-xs text-slate-700 leading-relaxed italic">"{summary.industry_comment}"</p>
              </div>
            </div>
          )}

          {summary.academic_comment && (
            <div className="mt-3 bg-emerald-50/60 border border-emerald-100 rounded-xl p-4 flex gap-3">
              <Award className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Academic Supervisor</p>
                <p className="text-xs text-slate-700 leading-relaxed italic">"{summary.academic_comment}"</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const StudentLogs = () => {
  const { setIsAddLogOpen } = useOutletContext();
  const [view, setView] = useState('daily');
  const [activeFilter, setActiveFilter] = useState('All Records');
  const [search, setSearch] = useState('');

  const { data: dailyData, isLoading: dailyLoading } = useQuery({
    queryKey: ['daily-entries'],
    queryFn: async () => {
      const response = await api.get('/logbook/daily-entries/');
      return response.data.results || response.data;
    },
  });

  const { data: weeklyData, isLoading: weeklyLoading } = useQuery({
    queryKey: ['weekly-summaries'],
    queryFn: async () => {
      const response = await api.get('/logbook/weekly-summaries/');
      return response.data.results || response.data;
    },
  });

  const dailyEntries = useMemo(() => dailyData || [], [dailyData]);
  const weeklySummaries = useMemo(() => weeklyData || [], [weeklyData]);

  const filteredDaily = useMemo(() => {
    let list = dailyEntries;
    if (activeFilter === 'Verified') list = list.filter(e => e.is_endorsed_by_industry);
    else if (activeFilter === 'Flagged') list = list.filter(e => !e.is_endorsed_by_industry && e.industry_comment);
    else if (activeFilter === 'Pending') list = list.filter(e => !e.is_endorsed_by_industry && !e.industry_comment);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        e.activity_description?.toLowerCase().includes(q) ||
        e.date?.includes(q) ||
        e.industry_comment?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [dailyEntries, activeFilter, search]);

  const filteredWeekly = useMemo(() => {
    let list = weeklySummaries;
    if (activeFilter === 'Verified') list = list.filter(s => s.is_endorsed_by_industry);
    else if (activeFilter === 'Flagged') list = list.filter(s => !s.is_endorsed_by_industry && s.industry_comment);
    else if (activeFilter === 'Pending') list = list.filter(s => !s.is_endorsed_by_industry);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        String(s.week_number).includes(q) ||
        s.industry_comment?.toLowerCase().includes(q) ||
        s.academic_comment?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [weeklySummaries, activeFilter, search]);

  const isLoading = view === 'daily' ? dailyLoading : weeklyLoading;
  const visible = view === 'daily' ? filteredDaily : filteredWeekly;
  const filters = ['All Records', 'Verified', 'Flagged', 'Pending'];

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32 px-2 sm:px-0">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 py-2">
        <div className="space-y-3 text-center md:text-left">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight antialiased uppercase">Project Ledger</h2>
          <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Historical Operational Records</p>
        </div>
        <button
          onClick={() => setIsAddLogOpen(true)}
          className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-xl shadow-slate-900/20 hover:bg-indigo-600 hover:shadow-indigo-600/40 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <Plus className="w-5 h-5" />
          New Observation
        </button>
      </header>

      <section className="bg-white rounded-[2rem] border border-slate-200/60 p-4 sm:p-5 shadow-sm space-y-5">
        <div className="flex items-center gap-2 p-1 bg-slate-50 border border-slate-100 rounded-2xl">
          {[
            { id: 'daily', label: 'Daily Entries', icon: ClipboardList },
            { id: 'weekly', label: 'Weekly Summaries', icon: Award },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setView(opt.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                view === opt.id ? "bg-white text-indigo-600 shadow-md border border-slate-200/60" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <opt.icon className="w-3.5 h-3.5" />
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-50 border border-slate-100 rounded-2xl overflow-x-auto">
            {filters.map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all antialiased whitespace-nowrap shrink-0",
                  activeFilter === f ? "bg-white text-indigo-600 shadow-md border border-slate-200/60" : "text-slate-400 hover:text-slate-600"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative group w-full lg:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ledger..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 antialiased"
            />
          </div>
        </div>
      </section>

      <div className="space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center py-32 gap-6 opacity-30">
            <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
          </div>
        ) : visible.length > 0 ? (
          view === 'daily'
            ? visible.map((log, idx) => <DailyLogCard key={log.id} log={log} idx={idx} />)
            : visible.map((s, idx) => <WeeklySummaryCard key={s.id} summary={s} idx={idx} />)
        ) : (
          <div className="bg-slate-50 rounded-[2.5rem] p-16 sm:p-24 border-2 border-dashed border-slate-200 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-slate-100">
              <Archive className="w-8 h-8 text-slate-200" />
            </div>
            <h4 className="text-base font-black text-slate-900 antialiased uppercase tracking-widest mb-2">
              {dailyEntries.length === 0 && view === 'daily' ? 'No records yet' : 'No matches'}
            </h4>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] max-w-xs leading-relaxed">
              {dailyEntries.length === 0 && view === 'daily'
                ? 'Begin your industrial journey by recording your first technical observation.'
                : 'Try a different filter or search term.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentLogs;
