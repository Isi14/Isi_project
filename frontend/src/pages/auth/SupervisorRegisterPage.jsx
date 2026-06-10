import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, GraduationCap, Building2, Mail, 
  ChevronRight, ChevronLeft, CheckCircle2,
  BookOpen, ShieldCheck, Briefcase, Loader2, AlertCircle,
  Lock, Eye, EyeOff
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '@/lib/api';
import { NG_STATES } from '@/lib/states';

const FeatureBadge = ({ label }) => (
  <span className="inline-flex items-center px-3 py-1 bg-brand-muted text-brand text-[10px] uppercase font-bold tracking-wider rounded-lg border border-brand-border">
    {label}
  </span>
);

const FormField = ({ label, icon: Icon, type = "text", placeholder, value, onChange, name, required = true }) => (
  <div className="space-y-2">
    <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">{label}</label>
    <div className="relative group">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand transition-colors" />
      <input 
        type={type} 
        name={name}
        required={required}
        placeholder={placeholder} 
        value={value}
        onChange={onChange}
        className="w-full pl-12 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" 
      />
    </div>
  </div>
);

const SupervisorRegisterPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: '',
    institutional_id: '',
    email: '',
    department: '',
    institution: '',
    assigned_state: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await authApi.registerAcademic({
        full_name: formData.full_name,
        institutional_id: formData.institutional_id,
        email: formData.email,
        department: formData.department,
        institution: formData.institution,
        assigned_state: formData.assigned_state,
        password: formData.password
      });

      const { access, refresh, role: userRole, user: userData } = response.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user_role', userRole);
      localStorage.setItem('user', JSON.stringify(userData));

      navigate('/academic/dashboard');
    } catch (err) {
      console.error(err);
      const data = err.response?.data;
      if (typeof data === 'object') {
        const firstError = Object.values(data).flat()[0];
        setError(firstError || 'Registration failed');
      } else {
        setError('Connection failed. Please ensure the backend is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-brand text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
                <ShieldCheck className="w-6 h-6" />
             </div>
             <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">SIWES Academic Portal</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Academic Supervisor</p>
             </div>
          </div>
          <Link to="/auth/login" className="px-5 py-2 bg-white border-2 border-slate-100 text-slate-600 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-all">Back to Login</Link>
        </header>

        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden relative"
        >
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#6200EE 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-8 md:p-14 relative z-10">
            <div className="mb-12">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Supervisor Registration</h2>
                <FeatureBadge label="Institution Access" />
              </div>
              <p className="text-slate-500 text-lg">Register as an academic supervisor to monitor and assess student performance.</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3">
                 <AlertCircle className="w-5 h-5 shrink-0" />
                 {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
               {/* Section: Professional Identity */}
               <div className="md:col-span-2">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                     <span className="w-8 h-8 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center text-sm font-bold">01</span>
                     Professional Identity
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <FormField label="Full Name & Title" name="full_name" value={formData.full_name} onChange={handleChange} icon={User} placeholder="e.g. Prof. Jane Smith" />
                     <FormField label="Institutional ID / Staff No." name="institutional_id" value={formData.institutional_id} onChange={handleChange} icon={ShieldCheck} placeholder="e.g. RUI/STAFF/102" />
                     <FormField label="Work Email Address" name="email" value={formData.email} onChange={handleChange} icon={Mail} type="email" placeholder="jane.smith@university.edu.ng" />
                     <FormField label="Department" name="department" value={formData.department} onChange={handleChange} icon={Building2} placeholder="e.g. Engineering" />
                  </div>
               </div>

               {/* Section: Account & Affiliation */}
               <div className="md:col-span-2 mt-4">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                     <span className="w-8 h-8 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center text-sm font-bold">02</span>
                     Account & Affiliation
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">University / Institution</label>
                      <div className="relative">
                        <select 
                          name="institution"
                          required
                          value={formData.institution}
                          onChange={handleChange}
                          className="w-full px-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium appearance-none"
                        >
                          <option value="">Select Institution</option>
                          <option value="Redeemer's University">Redeemer's University</option>
                          <option value="University of Lagos">University of Lagos</option>
                          <option value="Benson Idahosa University">Benson Idahosa University</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <ChevronRight className="w-5 h-5 rotate-90" />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Assigned State / Region</label>
                       <div className="relative">
                         <select
                           name="assigned_state"
                           value={formData.assigned_state}
                           onChange={handleChange}
                           className="w-full px-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium appearance-none"
                         >
                           <option value="">Select State of Coverage</option>
                           {NG_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                         <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                           <ChevronRight className="w-5 h-5 rotate-90" />
                         </div>
                       </div>
                       <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
                          Set by the SIWES Coordinator — you will only see students placed in this state.
                       </p>
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Set Account Password</label>
                       <div className="relative group">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand transition-colors" />
                          <input 
                            type={showPassword ? "text" : "password"}
                            name="password"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••" 
                            className="w-full pl-12 pr-12 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" 
                          />
                          <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                       </div>
                    </div>
                  </div>
               </div>
            </div>

            <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-8 pt-10 border-t border-slate-100">
               <p className="max-w-md text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest text-center md:text-left">
                  Your account will be pending verification by your institutional coordinator before you can access student logs.
               </p>
               
               <button 
                 type="submit" 
                 disabled={isLoading}
                 className="w-full md:w-auto px-12 py-4 bg-brand text-white rounded-2xl font-bold shadow-xl shadow-brand/20 hover:bg-brand-hover active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-70"
               >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Complete Registration'}
                  {!isLoading && <CheckCircle2 className="w-5 h-5" />}
               </button>
            </div>
          </form>
        </motion.div>
        
        <p className="mt-10 text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
          © {new Date().getFullYear()} Penguins Can Code. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default SupervisorRegisterPage;
