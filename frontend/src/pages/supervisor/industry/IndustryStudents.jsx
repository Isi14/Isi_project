import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search, ChevronRight, Calendar, ExternalLink, UserPlus, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/Avatar';
import AddInternModal from './AddInternModal';

const StudentRow = ({ student, idx }) => {
  const status = student.pending_daily_entries > 0
    ? 'Pending Review'
    : student.last_log_date ? 'Active' : 'Inactive';

  const statusColors = {
    'Active': 'text-emerald-600 bg-emerald-50 border-emerald-100',
    'Pending Review': 'text-amber-600 bg-amber-50 border-amber-100',
    'Inactive': 'text-slate-400 bg-slate-50 border-slate-100',
  };

  return (
    <motion.tr
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.04 }}
      className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
    >
      <td className="py-5 px-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg overflow-hidden group-hover:scale-105 transition-transform border border-slate-100">
            <Avatar src={student.profile_image} name={student.full_name} rounded="rounded-lg" size="sm" />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900 antialiased leading-none mb-1">{student.full_name}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{student.matric_number}</p>
          </div>
        </div>
      </td>
      <td className="py-5 px-4">
        <p className="text-xs font-bold text-slate-500 truncate max-w-[180px]">{student.department}</p>
        {student.state && <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{student.state}</p>}
      </td>
      <td className="py-5 px-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-xs font-black text-slate-600">Week {student.current_week}</span>
        </div>
      </td>
      <td className="py-5 px-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 min-w-[80px] bg-slate-100 rounded-full overflow-hidden border border-slate-50">
            <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${student.progress_percent}%` }} />
          </div>
          <span className="text-[10px] font-black text-indigo-600">{student.progress_percent}%</span>
        </div>
      </td>
      <td className="py-5 px-4">
        <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border", statusColors[status])}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {status}
        </div>
      </td>
      <td className="py-5 px-4 text-right">
        <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
          <ExternalLink className="w-4 h-4" />
        </button>
      </td>
    </motion.tr>
  );
};

const IndustryStudents = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['industry-students'],
    queryFn: async () => {
      const response = await api.get('/auth/students/');
      return Array.isArray(response.data) ? response.data : (response.data.results || []);
    },
  });

  const students = useMemo(() => data || [], [data]);

  const filtered = useMemo(() => {
    let list = students;
    if (activeFilter === 'Active') list = list.filter(s => s.pending_daily_entries === 0 && s.last_log_date);
    if (activeFilter === 'Pending Review') list = list.filter(s => s.pending_daily_entries > 0);
    if (activeFilter === 'Critical') list = list.filter(s => !s.last_log_date);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.full_name?.toLowerCase().includes(q) ||
        s.matric_number?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [students, activeFilter, search]);

  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 py-2">
        <div className="space-y-3">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">Personnel Inventory</h2>
          <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] opacity-80 antialiased">Intern Compliance & Performance Tracking</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <UserPlus className="w-5 h-5" />
          Add New Intern
        </button>
      </header>

      <section className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 p-1 bg-slate-50 border border-slate-100 rounded-xl">
          {['All', 'Active', 'Pending Review', 'Critical'].map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                activeFilter === filter ? "bg-white text-indigo-600 shadow-sm border border-slate-200/60" : "text-slate-400 hover:text-slate-600"
              )}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="relative group w-full lg:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter by name, matric, or course..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 antialiased"
          />
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 uppercase tracking-[0.15em] text-[10px] font-black text-slate-400">
                <th className="py-4 px-4 font-black">Student Profile</th>
                <th className="py-4 px-4 font-black">Departmental Course</th>
                <th className="py-4 px-4 font-black">Current Week</th>
                <th className="py-4 px-4 font-black">Performance</th>
                <th className="py-4 px-4 font-black">Verification Status</th>
                <th className="py-4 px-4 font-black text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto opacity-40" />
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((student, idx) => (
                  <StudentRow key={student.id} student={student} idx={idx} />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    No interns match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="p-6 bg-slate-50/30 border-t border-slate-50 flex items-center justify-between">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Showing {filtered.length} of {students.length} Total Interns
          </p>
        </footer>
      </section>

      <AddInternModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
    </div>
  );
};

export default IndustryStudents;
