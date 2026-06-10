import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, Clock, Calendar, 
  MapPin, ChevronRight, Briefcase, 
  GraduationCap, TrendingUp,
  FileText, History, Loader2,
  Activity, ArrowUpRight, Zap, Plus,
  ShieldCheck, MoreHorizontal,
  Bookmark, Award, ClipboardList, Camera
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/Avatar';

const MainMetric = ({ icon: Icon, title, value, detail, color, trend }) => (
  <div className="bg-white rounded-2xl p-7 border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-slate-200/40 transition-all duration-300 group">
    <div className="flex items-start justify-between mb-6">
       <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0", color)}>
          <Icon className="w-5.5 h-5.5" />
       </div>
       <button className="text-slate-300 hover:text-slate-500 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
       </button>
    </div>
    <div>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 antialiased">{title}</p>
       <div className="flex items-end gap-3">
          <h3 className="text-3xl font-black text-slate-900 leading-none antialiased">{value}</h3>
          {trend && (
             <span className="text-[10px] font-bold text-green-500 bg-green-50 px-2 py-0.5 rounded-md mb-0.5">
                {trend}
             </span>
          )}
       </div>
       <p className="mt-4 text-xs font-bold text-slate-400 opacity-80 leading-relaxed uppercase tracking-tighter">{detail}</p>
    </div>
  </div>
);

const QuickAction = ({ icon: Icon, title, label, color, onClick }) => (
  <motion.button 
    onClick={onClick}
    whileHover={{ y: -2, scale: 1.01 }}
    whileTap={{ scale: 0.98 }}
    className="w-full p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 transition-all flex items-center gap-4 group text-left"
  >
    <div className={cn("w-11 h-11 rounded-lg flex items-center justify-center shrink-0 shadow-sm", color)}>
       <Icon className="w-5 h-5 text-white" />
    </div>
    <div className="flex-1 min-w-0">
       <h4 className="text-sm font-bold text-slate-800 antialiased leading-none mb-1.5">{title}</h4>
       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
  </motion.button>
);

const StudentDashboard = () => {
  const { setIsAddLogOpen, setIsAddWeeklyOpen } = useOutletContext();
  let user = {};
  try {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== "undefined") user = JSON.parse(userStr);
  } catch (err) { console.error(err); }

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['student-stats'],
    queryFn: async () => {
      const response = await api.get('/logbook/stats/');
      return response.data;
    }
  });

  const { data: entries, isLoading: entriesLoading } = useQuery({
    queryKey: ['daily-entries'],
    queryFn: async () => {
      const response = await api.get('/logbook/daily-entries/');
      const data = response.data.results || response.data;
      return Array.isArray(data) ? data.slice(0, 3) : [];
    }
  });

  const { data: milestones, isLoading: milestonesLoading } = useQuery({
    queryKey: ['upcoming-milestones'],
    queryFn: async () => {
      const response = await api.get('/logbook/milestones/');
      const data = response.data.results || response.data;
      return Array.isArray(data) ? data.filter(m => !m.is_completed).slice(0, 3) : [];
    }
  });

  const { data: visits } = useQuery({
    queryKey: ['student-visits'],
    queryFn: async () => {
      const response = await api.get('/logbook/visits/');
      const data = response.data.results || response.data;
      if (!Array.isArray(data)) return [];
      return data
        .filter(v => v.status !== 'VERIFIED' && v.status !== 'CANCELLED')
        .sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date))
        .slice(0, 3);
    }
  });

  const studentName = user.full_name || user.username || "Alex";
  const studentProfile = user.student_profile || {};
  const placement = studentProfile.company_name || "Unassigned Placement";

  return (
    <div className="space-y-12">
      {/* PROFESSIONAL HERO */}
      <section className="flex flex-col lg:flex-row items-center justify-between gap-10">
         <div className="space-y-5 flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border border-indigo-100">
               <ShieldCheck className="w-3.5 h-3.5" />
               SIWES Certification Track
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] antialiased">
               Empower your career,<br/>
               <span className="text-indigo-600">{studentName.split(' ')[0]}</span>.
            </h2>
            <p className="text-slate-500 text-lg font-medium max-w-lg leading-relaxed antialiased mx-auto lg:mx-0 opacity-80">
               Track your industrial performance, manage daily logbook entries, and achieve your certification milestones with precision.
            </p>
         </div>

         <div className="shrink-0 relative group">
            <div className="absolute -inset-4 bg-indigo-100/50 rounded-[2.5rem] blur-2xl group-hover:bg-indigo-200/50 transition-all duration-700" />
            <div className="relative w-44 h-44 md:w-56 md:h-56 bg-white rounded-[2rem] p-3 shadow-xl border border-slate-100">
               <div className="w-full h-full rounded-[1.5rem] overflow-hidden bg-slate-50 shadow-inner">
                  <Avatar
                    src={studentProfile.profile_image}
                    name={studentName}
                    rounded="rounded-[1.5rem]"
                    size="xl"
                  />
               </div>
               <div className="absolute -bottom-3 -right-3 w-14 h-14 bg-brand text-white rounded-2xl flex items-center justify-center shadow-lg ring-8 ring-white group-hover:scale-110 transition-transform">
                  <Award className="w-7 h-7" />
               </div>
            </div>
         </div>
      </section>

      {/* PRIMARY METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         <MainMetric 
            icon={Activity} 
            title="Logbook Status" 
            value={statsLoading ? '...' : String(stats?.total_daily_entries || 0).padStart(2, '0')} 
            detail="Total confirmed daily entries"
            color="bg-indigo-600"
            trend="+12%"
         />
         <MainMetric 
            icon={TrendingUp} 
            title="Progress Level" 
            value={`${Math.round(((stats?.total_weekly_summaries || 0) / 24) * 100)}%`} 
            detail={`Week ${stats?.total_weekly_summaries || 0} of 24 Overall`}
            color="bg-slate-900"
         />
         <MainMetric 
            icon={Bookmark} 
            title="Pending Tasks" 
            value={statsLoading ? '...' : String(stats?.pending_milestones || 0).padStart(2, '0')} 
            detail="Active milestones awaiting completion"
            color="bg-indigo-400"
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
         {/* ACTIVITY FEED (LEFT SPAN 2) */}
         <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-xl font-black text-slate-900 antialiased tracking-tight">Recent Activity Feed</h3>
               <Link to="/student/logs" className="text-indigo-600 text-xs font-black uppercase tracking-widest hover:text-indigo-700 transition-colors flex items-center gap-2 group">
                  Detailed logs
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
               </Link>
            </div>

            <div className="space-y-4">
               {entriesLoading ? (
                  <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 text-slate-300 text-xs font-bold uppercase tracking-widest">Refreshing activity...</div>
               ) : entries?.length > 0 ? (
                  entries.map((log, idx) => (
                    <motion.div 
                      key={log.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-indigo-100 hover:shadow-xl hover:shadow-slate-200/40 transition-all cursor-pointer group flex items-center gap-6"
                    >
                       <div className="w-14 h-14 bg-slate-50 text-indigo-500 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-indigo-50 transition-colors">
                          <Calendar className="w-6 h-6 border border-black/5 rounded" />
                       </div>
                       <div className="min-w-0 flex-1">
                          <h4 className="text-lg font-bold text-slate-800 antialiased truncate mb-1">
                             {log.activity_description?.split('\n')[0] || 'Unrecorded Activity'}
                          </h4>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Clock className="w-3.5 h-3.5" />
                             {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                       </div>
                       <button className="px-5 py-2.5 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-indigo-600 hover:text-white transition-all group-hover:shadow-lg">
                          Details
                       </button>
                    </motion.div>
                  ))
               ) : (
                  <div className="p-20 text-center border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50">
                     <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em]">Begin your industrial journey today</p>
                  </div>
               )}
            </div>
         </div>

         {/* SIDEBAR WIDGETS (RIGHT) */}
         <div className="space-y-12">
            <div className="space-y-6">
               <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] px-2">Operational Hub</h3>
               <div className="space-y-3">
                  <QuickAction onClick={() => setIsAddLogOpen(true)} icon={Plus} title="Daily Log Entry" label="Record achievements" color="bg-indigo-600" />
                  <QuickAction onClick={() => setIsAddWeeklyOpen(true)} icon={Camera} title="Weekly Narrative & Sketch" label="Upload technical evidence" color="bg-slate-900" />
                  <QuickAction icon={History} title="Archive Search" label="Historical data" color="bg-slate-400" />
               </div>
            </div>

            {visits && visits.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.15em] antialiased">Upcoming Visits</h3>
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-md text-[9px] font-black uppercase tracking-widest border border-indigo-100">
                    {visits.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {visits.map(v => {
                    const date = v.scheduled_date ? new Date(v.scheduled_date) : null;
                    return (
                      <div key={v.id} className="flex items-center gap-4 p-3 bg-slate-50/60 border border-slate-100 rounded-xl">
                        <div className="flex flex-col items-center justify-center w-12 h-12 bg-white rounded-lg border border-slate-100 shrink-0">
                          <span className="text-[9px] font-black uppercase text-slate-400 leading-none">{date?.toLocaleDateString('en-US', { month: 'short' }) || 'TBD'}</span>
                          <span className="text-lg font-black text-slate-900 leading-none mt-0.5">{date?.getDate() || '?'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-slate-900 antialiased truncate">{v.supervisor_name || 'Academic Supervisor'}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 truncate">
                            {v.location || `${v.distance_km || 0}km`} • {v.status}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-indigo-900 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16" />
               <div className="relative z-10 space-y-6">
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300 mb-2 antialiased">Target Placement</p>
                     <h4 className="text-xl font-black antialiased leading-tight">{placement}</h4>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="flex items-center -space-x-2">
                        {(studentProfile.industry_supervisor_name ? [studentProfile.industry_supervisor_name] : ['Industry']).map((label, i) => (
                           <div key={i} className="w-8 h-8 rounded-full overflow-hidden border-2 border-slate-900 ring-1 ring-white/10">
                              <Avatar name={label} rounded="rounded-full" size="xs" />
                           </div>
                        ))}
                     </div>
                     <span className="text-[10px] font-bold text-[#C2A355] antialiased uppercase">Industry Supervisor</span>
                  </div>
                  <button className="w-full py-3 bg-white text-indigo-900 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-50 transition-all antialiased mb-[-10px]">
                     Contact Desk
                  </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
