import React from 'react';
import {
  Settings, User, GraduationCap, Building2, Mail, Lock, Bell, LogOut,
  HelpCircle, ChevronRight, Camera, ShieldCheck, Hash, BookOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ProfileHeader = ({ user, profile }) => (
  <div className="bg-slate-900 rounded-[2.5rem] p-6 sm:p-10 text-white relative overflow-hidden mb-12">
    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px] -mr-32 -mt-32" />
    <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 sm:gap-10">
      <div className="relative shrink-0">
        <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[2rem] p-1.5 bg-gradient-to-tr from-indigo-500 to-indigo-300 shadow-2xl shadow-indigo-900/50">
          <img
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.full_name || user.username || 'Academic'}`}
            className="w-full h-full rounded-[1.8rem] object-cover bg-white shadow-inner"
            alt="Profile"
          />
        </div>
        <button className="absolute -bottom-2 -right-2 p-3 bg-white text-slate-900 rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all ring-8 ring-slate-900">
          <Camera className="w-5 h-5" />
        </button>
      </div>

      <div className="text-center md:text-left space-y-3 flex-1 min-w-0">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest opacity-80 backdrop-blur-md antialiased border border-white/5">
          <ShieldCheck className="w-3.5 h-3.5" />
          Academic Faculty Lead
        </div>
        <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-none antialiased break-words">{user.full_name || user.username}</h2>
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
          {profile?.institution && (
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-widest">
              <BookOpen className="w-4 h-4" />
              {profile.institution}
            </div>
          )}
          {profile?.department && (
            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
              <Building2 className="w-4 h-4" />
              {profile.department}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

const InfoSection = ({ title, children }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-4 px-2">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] antialiased whitespace-nowrap">{title}</h3>
      <div className="h-px bg-slate-100 flex-1" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {children}
    </div>
  </div>
);

const DetailCard = ({ icon: Icon, title, desc, label }) => (
  <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm flex items-start gap-4 group hover:border-indigo-100 hover:shadow-xl hover:shadow-slate-200/40 transition-all">
    <div className="w-12 h-12 bg-slate-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-indigo-50 transition-colors border border-slate-100">
      <Icon className="w-5 h-5" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 antialiased">{label}</p>
      <h4 className="text-sm font-bold text-slate-900 tracking-tight antialiased mb-1 break-words">{title}</h4>
      <p className="text-xs font-bold text-indigo-500 opacity-80 antialiased truncate">{desc}</p>
    </div>
  </div>
);

const SettingItem = ({ icon: Icon, title, isDanger, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200/60 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 transition-all group"
  >
    <div className="flex items-center gap-4">
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center transition-all border border-transparent",
        isDanger ? "bg-rose-50 text-rose-500 border-rose-100" : "bg-slate-50 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white"
      )}>
        <Icon className="w-4.5 h-4.5" />
      </div>
      <span className={cn(
        "text-[10px] font-black uppercase tracking-widest antialiased text-left",
        isDanger ? "text-rose-600" : "text-slate-600 group-hover:text-slate-900"
      )}>{title}</span>
    </div>
    <ChevronRight className={cn(
      "w-4 h-4 transition-all opacity-0 group-hover:opacity-100 group-hover:translate-x-1",
      isDanger ? "text-rose-300" : "text-indigo-400"
    )} />
  </button>
);

const AcademicProfile = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const profile = user.academic_profile || {};

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/auth/login';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <header className="flex items-center justify-between px-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight antialiased">Academic Identity</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mt-1 antialiased">Faculty account & preferences</p>
        </div>
        <button className="p-3 bg-white border border-slate-200 text-slate-400 rounded-xl hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm">
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <ProfileHeader user={user} profile={profile} />

      <InfoSection title="Faculty Affiliation">
        <DetailCard icon={BookOpen} label="Institution" title={profile.institution || 'Not set'} desc="University" />
        <DetailCard icon={Building2} label="Department" title={profile.department || 'Not set'} desc="Faculty Unit" />
        <DetailCard icon={Hash} label="Staff ID" title={profile.institutional_id || 'Unassigned'} desc="Institutional Identifier" />
      </InfoSection>

      <InfoSection title="Account">
        <DetailCard icon={User} label="Full Name" title={user.full_name || user.username} desc="Display name" />
        <DetailCard icon={Mail} label="Email" title={user.email || user.username} desc="Login identifier" />
        <DetailCard icon={GraduationCap} label="Role" title="Academic Supervisor" desc="Faculty access" />
      </InfoSection>

      <section className="space-y-6 pb-32">
        <div className="flex items-center gap-4 px-2">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] antialiased whitespace-nowrap">Security & Access</h3>
          <div className="h-px bg-slate-100 flex-1" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <SettingItem icon={Mail} title="Primary Contact Email" />
          <SettingItem icon={Lock} title="Reset Account Credentials" />
          <SettingItem icon={Bell} title="Notification Preferences" />
          <SettingItem icon={HelpCircle} title="Support Knowledge Base" />
          <div className="md:col-span-2">
            <SettingItem icon={LogOut} title="Sign Out" isDanger onClick={handleLogout} />
          </div>
        </div>
      </section>
    </div>
  );
};

export default AcademicProfile;
