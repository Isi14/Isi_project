import React, { useRef, useState } from 'react';
import {
  Settings, User, GraduationCap, Building2, MapPin,
  Mail, Lock, Bell, LogOut, Briefcase, HelpCircle,
  ChevronRight, Camera, LayoutGrid, ShieldCheck,
  Building, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Avatar from '@/components/Avatar';
import api from '@/lib/api';

const ProfileHeader = ({ user, studentProfile, onImageUploaded }) => {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5MB.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const data = new FormData();
      data.append('profile_image', file);
      const response = await api.post('/auth/me/profile-image/', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updated = response.data;
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...stored, ...updated }));
      onImageUploaded?.(updated);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-[2.5rem] p-6 sm:p-10 text-white relative overflow-hidden mb-12">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand/30 rounded-full blur-[80px] -mr-32 -mt-32" />
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 sm:gap-10">
        <div className="relative shrink-0">
          <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[2rem] p-1.5 bg-gradient-to-tr from-[#C2A355] to-[#3B5067] shadow-2xl shadow-black/40">
            <div className="w-full h-full rounded-[1.6rem] overflow-hidden bg-white shadow-inner">
              <Avatar
                src={studentProfile?.profile_image}
                name={user.full_name || user.username || 'Student'}
                rounded="rounded-[1.6rem]"
                size="xl"
              />
            </div>
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-2 -right-2 p-3 bg-white text-slate-900 rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all ring-8 ring-slate-900 disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
        </div>

        <div className="text-center md:text-left space-y-3 flex-1 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest opacity-80 backdrop-blur-md antialiased border border-white/5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Student Identity
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-none antialiased break-words">{user.full_name || user.username}</h2>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <div className="flex items-center gap-2 text-[#C2A355] font-bold text-xs uppercase tracking-widest">
              <GraduationCap className="w-4 h-4" />
              Matric: {user.username}
            </div>
            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
              <Building2 className="w-4 h-4" />
              {studentProfile?.department || 'No Department Set'}
            </div>
          </div>
          {error && <p className="text-xs font-bold text-rose-300">{error}</p>}
        </div>
      </div>
    </div>
  );
};

const InfoSection = ({ title, children }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-4 px-2">
       <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] antialiased whitespace-nowrap">{title}</h3>
       <div className="h-px bg-slate-100 flex-1" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
       {children}
    </div>
  </div>
);

const DetailCard = ({ icon: Icon, title, desc, label }) => (
  <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm flex items-start gap-5 group hover:border-indigo-100 hover:shadow-xl hover:shadow-slate-200/40 transition-all cursor-pointer">
    <div className="w-12 h-12 bg-slate-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-indigo-50 transition-colors border border-slate-100">
       <Icon className="w-5.5 h-5.5" />
    </div>
    <div className="flex-1 min-w-0 py-0.5">
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 antialiased">{label}</p>
       <h4 className="text-sm font-bold text-slate-900 tracking-tight leading-4 antialiased mb-1.5">{title}</h4>
       <p className="text-xs font-bold text-indigo-500 opacity-80 antialiased truncate">{desc}</p>
    </div>
  </div>
);

const SettingItem = ({ icon: Icon, title, isDanger, onClick }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200/60 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 transition-all group group"
  >
    <div className="flex items-center gap-4">
       <div className={cn(
         "w-10 h-10 rounded-lg flex items-center justify-center transition-all border border-transparent",
         isDanger ? "bg-rose-50 text-rose-500 border-rose-100" : "bg-slate-50 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white"
       )}>
          <Icon className="w-4.5 h-4.5" />
       </div>
       <span className={cn(
         "text-[10px] font-black uppercase tracking-widest antialiased transition-colors",
         isDanger ? "text-rose-600" : "text-slate-600 group-hover:text-slate-900"
       )}>{title}</span>
    </div>
    <ChevronRight className={cn(
      "w-4 h-4 transition-all opacity-0 group-hover:opacity-100 group-hover:translate-x-1",
      isDanger ? "text-rose-300" : "text-indigo-400"
    )} />
  </button>
);

const StudentProfile = () => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const studentProfile = user.student_profile || {};

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/auth/login';
  };

  const handleImageUploaded = (updated) => {
    setUser(prev => ({ ...prev, ...updated }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <header className="flex items-center justify-between px-2">
         <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight antialiased">Account Settings</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mt-1 antialiased">Control center and profile identity</p>
         </div>
         <button className="p-3 bg-white border border-slate-200 text-slate-400 rounded-xl hover:text-brand hover:border-brand-border transition-all shadow-sm">
            <Settings className="w-5 h-5" />
         </button>
      </header>

      <ProfileHeader user={user} studentProfile={studentProfile} onImageUploaded={handleImageUploaded} />

      <InfoSection title="Industry & Placement Details">
         <DetailCard icon={Briefcase} label="Host Organization" title={studentProfile.company_name || "Syncing Placement..."} desc="Official SIWES Partner" />
         <DetailCard icon={LayoutGrid} label="Work Department" title={studentProfile.department || "Core Technical"} desc="Assigned Unit" />
         <DetailCard icon={User} label="Reporting Supervisor" title={studentProfile.industry_supervisor_name || "Awaiting Assignment"} desc="Industry Mentor" />
         <DetailCard icon={MapPin} label="State of Placement" title={studentProfile.state || "Not specified"} desc="Regional Location" />
      </InfoSection>

      <InfoSection title="Academic Information">
         <DetailCard icon={Building} label="Academic Institution" title={studentProfile.institution_name || "Redeemer's University"} desc="Verified Partner" />
         <DetailCard icon={GraduationCap} label="Course of Study" title={studentProfile.course || "General Engineering"} desc="Academic Path" />
         <DetailCard icon={MapPin} label="Placement Location" title={studentProfile.company_address || "TBD - Lagos, Nigeria"} desc="Primary Worksite" />
      </InfoSection>

      <section className="space-y-6 pb-24">
         <div className="flex items-center gap-4 px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] antialiased whitespace-nowrap">Security & Access</h3>
            <div className="h-px bg-slate-100 flex-1" />
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SettingItem icon={Mail} title="Primary Contact Email" />
            <SettingItem icon={Lock} title="Reset Account Credentials" />
            <SettingItem icon={Bell} title="Notification Preferences" />
            <SettingItem icon={HelpCircle} title="Support Knowledge Base" />
            <div className="md:col-span-2">
               <SettingItem icon={LogOut} title="Terminate Current Session" isDanger onClick={handleLogout} />
            </div>
         </div>
      </section>
    </div>
  );
};

export default StudentProfile;
