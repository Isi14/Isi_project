import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plane, MapPin, Search, Calendar, ShieldCheck,
  Loader2, MoreVertical, Plus, CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import ScheduleVisitModal from './ScheduleVisitModal';

const STATUS_STYLES = {
  SCHEDULED: { label: 'SCHEDULED', color: 'text-amber-600 bg-amber-50 border-amber-100' },
  PENDING_EVIDENCE: { label: 'PENDING EVIDENCE', color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
  VERIFIED: { label: 'VERIFIED', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  CANCELLED: { label: 'CANCELLED', color: 'text-slate-400 bg-slate-50 border-slate-100' },
};

const VisitationCard = ({ visit, idx, onVerify, isVerifying }) => {
  const status = STATUS_STYLES[visit.status] || STATUS_STYLES.SCHEDULED;
  const dateLabel = visit.scheduled_date
    ? new Date(visit.scheduled_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'TBD';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/60 transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 group relative overflow-hidden"
    >
      <div className="flex items-start gap-4 sm:gap-6">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-slate-50 text-indigo-500 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-indigo-50 group-hover:scale-105 transition-all">
          <Plane className="w-7 h-7 group-hover:rotate-12 transition-transform" />
        </div>

        <div className="flex-1 min-w-0 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h4 className="text-base sm:text-lg font-black text-slate-900 antialiased truncate leading-none uppercase">{visit.student_name || 'Unknown student'}</h4>
            <div className={cn("px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest border antialiased", status.color)}>
              {status.label}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-300" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest antialiased">{dateLabel}</p>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-slate-300" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest antialiased truncate">
                {visit.location || `${visit.distance_km || 0}km`}{visit.location && visit.distance_km ? ` • ${visit.distance_km}km` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-5 border-t border-slate-50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 opacity-60">
          <ShieldCheck className="w-4 h-4 text-slate-300" />
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] antialiased">
            {visit.status === 'VERIFIED' ? 'Verified Site Log' : 'Awaiting Site Verification'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {visit.status !== 'VERIFIED' && (
            <button
              onClick={() => onVerify(visit.id)}
              disabled={isVerifying}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all antialiased active:scale-95 disabled:opacity-50 flex items-center gap-2"
            >
              {isVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
              Document Visit
            </button>
          )}
          <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all active:scale-90">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const AcademicVisits = () => {
  const [activeFilter, setActiveFilter] = useState('Scheduled');
  const [search, setSearch] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['academic-visits'],
    queryFn: async () => {
      const response = await api.get('/logbook/visits/');
      return response.data.results || response.data;
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.post(`/logbook/visits/${id}/verify/`, {});
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-visits'] });
      queryClient.invalidateQueries({ queryKey: ['academic-stats'] });
    },
  });

  const visits = useMemo(() => data || [], [data]);
  const filtered = useMemo(() => {
    let list = visits;
    if (activeFilter === 'Scheduled') list = list.filter(v => v.status === 'SCHEDULED');
    else if (activeFilter === 'Pending Evidence') list = list.filter(v => v.status === 'PENDING_EVIDENCE');
    else if (activeFilter === 'Verified History') list = list.filter(v => v.status === 'VERIFIED');
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(v => v.student_name?.toLowerCase().includes(q) || v.location?.toLowerCase().includes(q));
    }
    return list;
  }, [visits, activeFilter, search]);

  const filters = ['Scheduled', 'Pending Evidence', 'Verified History'];

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 py-2">
        <div className="space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">Visitation Engine</h2>
          <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Logistical Monitoring & Site Audits</p>
        </div>
        <button
          onClick={() => setShowSchedule(true)}
          className="btn-primary group"
        >
          <Plus className="w-5 h-5 group-hover:scale-110 active:scale-95 transition-all" />
          <span className="hidden sm:inline">New Site Assignment</span>
          <span className="sm:hidden">Schedule</span>
        </button>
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
              placeholder="Search student or location..."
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
          filtered.map((visit, idx) => (
            <VisitationCard
              key={visit.id}
              visit={visit}
              idx={idx}
              onVerify={(id) => verifyMutation.mutate(id)}
              isVerifying={verifyMutation.isPending}
            />
          ))
        ) : (
          <div className="bg-white rounded-[2rem] p-16 border border-dashed border-slate-200 text-center">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">No visits in this category yet.</p>
          </div>
        )}
      </div>

      <ScheduleVisitModal key={showSchedule ? 'open' : 'closed'} isOpen={showSchedule} onClose={() => setShowSchedule(false)} />
    </div>
  );
};

export default AcademicVisits;
