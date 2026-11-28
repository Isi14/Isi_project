import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search, MapPin, ArrowUpRight, Activity, History,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/Avatar';

const formatRelative = (iso, now) => {
  if (!iso) return 'No submissions yet';
  const diffMs = now - new Date(iso).getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const deriveStatus = (s, now) => {
  if (!s.last_log_date) return { label: 'INACTIVE', color: 'text-rose-500 bg-rose-50 border-rose-100' };
  const days = (now - new Date(s.last_log_date).getTime()) / 86400000;
  if (days > 3) return { label: 'CRITICAL ATTENDANCE', color: 'text-rose-500 bg-rose-50 border-rose-100' };
  if (s.endorsed_weeks > 0 && s.reviewed_weeks < s.endorsed_weeks) {
    return { label: 'NEEDS REVIEW', color: 'text-amber-600 bg-amber-50 border-amber-100' };
  }
  if (s.progress_percent >= 100) return { label: 'COMPLETED', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' };
  return { label: 'ACTIVE', color: 'text-indigo-600 bg-indigo-50 border-indigo-100' };
};

const AcademicStudentCard = ({ student, idx, onAudit, currentTime }) => {
  const status = deriveStatus(student, currentTime);
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/60 transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/40 group relative cursor-pointer"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-5 pb-5 border-b border-slate-50">
        <div className="relative shrink-0 pt-0.5">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shadow-inner border border-slate-100 ring-4 ring-brand/5 group-hover:rotate-3 transition-transform">
            <Avatar src={student.profile_image} name={student.full_name} rounded="rounded-xl" size="md" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
            <div className="min-w-0">
              <h4 className="text-base sm:text-lg font-black text-slate-900 antialiased truncate leading-none mb-1 group-hover:text-indigo-600 transition-colors uppercase">{student.full_name}</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">{student.matric_number} • Training Week {student.current_week}</p>
              <div className="flex flex-wrap items-center gap-2">
                <div className={cn("px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border", status.color)}>
                  {status.label}
                </div>
                {student.company_name && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase tracking-widest rounded whitespace-nowrap">
                    <MapPin className="w-2.5 h-2.5" />
                    {student.company_name}
                  </div>
                )}
                {student.state && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-widest rounded whitespace-nowrap">
                    {student.state}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-5 sm:min-w-[140px] pt-1 md:pt-0">
              <div className="text-right flex-1 min-w-0">
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-none mb-2">{student.progress_percent}% PROGRESS</p>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${student.progress_percent}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="w-3.5 h-3.5 text-slate-400" />
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest antialiased">
            Last log: {formatRelative(student.last_log_date, currentTime)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAudit(student)}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all antialiased active:scale-95 shadow-lg shadow-indigo-600/10 whitespace-nowrap"
          >
            Audit Performance
          </button>
          <button
            onClick={() => onAudit(student)}
            className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all active:scale-90"
          >
            <ArrowUpRight className="w-5 h-5 pointer-events-none" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const AcademicStudents = () => {
  const [activeTab, setActiveTab] = useState('All Students');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['academic-students'],
    queryFn: async () => {
      const response = await api.get('/auth/students/');
      return Array.isArray(response.data) ? response.data : (response.data.results || []);
    },
  });

  const [currentTime] = useState(() => Date.now());
  const students = useMemo(() => data || [], [data]);

  const filtered = useMemo(() => {
    let list = students;
    if (activeTab === 'Needs Review') {
      list = list.filter(s => s.endorsed_weeks > s.reviewed_weeks);
    } else if (activeTab === 'Critical Attendance') {
      list = list.filter(s => {
        if (!s.last_log_date) return true;
        const days = (currentTime - new Date(s.last_log_date).getTime()) / 86400000;
        return days > 3;
      });
    } else if (activeTab === 'Completed') {
      list = list.filter(s => (s.progress_percent || 0) >= 100);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.full_name?.toLowerCase().includes(q) ||
        s.matric_number?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q) ||
        s.company_name?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [students, activeTab, search, currentTime]);

  const handleAudit = (student) => {
    navigate(`/academic/logs?student=${student.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 py-2">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400 antialiased shadow-sm">
            <Activity className="w-3.5 h-3.5" />
            Faculty Oversight active
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">Managed Students</h2>
          <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased leading-none">Internal Compliance & Analytical Control</p>
        </div>
      </header>

      <section className="bg-white rounded-[2rem] border border-slate-200/60 p-4 sm:p-6 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-2xl border border-slate-100 overflow-x-auto">
            {['All Students', 'Needs Review', 'Critical Attendance', 'Completed'].map(t => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all antialiased whitespace-nowrap shrink-0",
                  activeTab === t ? "bg-white text-indigo-600 shadow-xl shadow-indigo-600/5 border border-indigo-100" : "text-slate-400 hover:text-slate-600"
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
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search student identity..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 antialiased"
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
          filtered.map((student, idx) => (
            <AcademicStudentCard key={student.id} student={student} idx={idx} onAudit={handleAudit} />
          ))
        ) : (
          <div className="bg-white rounded-[2rem] p-16 border border-dashed border-slate-200 text-center">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">No students match this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AcademicStudents;
