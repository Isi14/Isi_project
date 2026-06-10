import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, GraduationCap, Building2, MapPin, 
  ChevronRight, ChevronLeft, CheckCircle2,
  BookOpen, Globe, Laptop, Loader2, AlertCircle,
  Briefcase, Mail, Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '@/lib/api';
import { NG_STATES } from '@/lib/states';

const ProgressBar = ({ progress }) => (
  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden relative border border-slate-200/50">
    <motion.div 
      initial={{ width: 0 }}
      animate={{ width: `${progress}%` }}
      className="absolute top-0 left-0 h-full bg-brand shadow-[0_0_12px_rgba(98,0,238,0.4)]"
    />
  </div>
);

const FeatureBadge = ({ label }) => (
  <span className="inline-flex items-center px-3 py-1 bg-brand-muted text-brand text-[10px] uppercase font-bold tracking-wider rounded-lg border border-brand-border">
    {label}
  </span>
);

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    matric_number: '',
    institution: '',
    department: '',
    company_name: '',
    company_address: '',
    state: '',
    industry_supervisor_id: '',
    password: '',
    confirm_password: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateStep = () => {
    if (step === 1) {
      if (!formData.full_name || !formData.matric_number) return "Please fill in all basic info";
    } else if (step === 2) {
      if (!formData.institution || !formData.department) return "Institution details are required";
    }
    return null;
  };

  const handleNext = () => {
    const errorMsg = validateStep();
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setError('');
    setStep(step + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < totalSteps) {
      handleNext();
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await authApi.registerStudent({
        matric_number: formData.matric_number,
        password: formData.password,
        full_name: formData.full_name,
        institution: formData.institution,
        department: formData.department,
        company_name: formData.company_name,
        company_address: formData.company_address,
        state: formData.state,
        industry_supervisor_id: formData.industry_supervisor_id
      });

      const { access, refresh, role: userRole, user: userData } = response.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user_role', userRole);
      localStorage.setItem('user', JSON.stringify(userData));

      navigate('/student/dashboard');

    } catch (err) {
      console.error(err);
      const data = err.response?.data;
      if (typeof data === 'object') {
         const firstError = Object.values(data).flat()[0];
         setError(firstError || 'Registration failed');
      } else {
         setError('Connection failed. Is the server running?');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 px-4">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-brand text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20 text-center">
                <BookOpen className="w-6 h-6 inline" />
             </div>
             <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">SIWES E-Logbook</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Student Enrollment</p>
             </div>
          </div>
          <Link to="/auth/login" className="px-5 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-all">Sign In</Link>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden relative"
        >
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#6200EE 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

          <form className="p-5 sm:p-8 md:p-14 relative z-10" onSubmit={handleSubmit}>
            <div className="mb-10 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-between mb-4">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Create Student Account</h2>
                <div className="hidden md:block"><FeatureBadge label={`${Math.round(progress)}% Complete`} /></div>
              </div>
              <p className="text-slate-500 text-lg">Track your industrial experience progress and stay connected with supervisors.</p>
            </div>

            <div className="mb-12">
               <ProgressBar progress={progress} />
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3">
                 <AlertCircle className="w-5 h-5 shrink-0" />
                 {error}
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <span className="w-8 h-8 bg-brand-muted text-brand rounded-lg flex items-center justify-center text-sm font-black">1</span>
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                       <input type="text" name="full_name" required value={formData.full_name} onChange={handleChange} placeholder="e.g. John Doe" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Matric Number</label>
                       <input type="text" name="matric_number" required value={formData.matric_number} onChange={handleChange} placeholder="e.g. RUN/CSC/20/1234" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <span className="w-8 h-8 bg-brand-muted text-brand rounded-lg flex items-center justify-center text-sm font-black">2</span>
                    Placement Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Institution</label>
                       <select name="institution" value={formData.institution} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium">
                          <option value="">Select University</option>
                          <option value="Redeemer's University">Redeemer's University</option>
                          <option value="Univeristy of Lagos">University of Lagos</option>
                          <option value="Federal University of Technology Akure">Federal University of Technology Akure</option>
                          <option value="Olabisi Onabanjo University">Olabisi Onabanjo University</option>
                          <option value="University of Ibadan">University of Ibadan</option>
                          <option value="Ogun State University">Ogun State University</option>
                          <option value="Obafemi Awolowo University">Obafemi Awolowo University</option>
                          <option value="University of Ilorin">University of Ilorin</option>
                          <option value="Ekiti State University">Ekiti State University</option>
                          <option value="Federal University of Agriculture, Abeokuta">Federal University of Agriculture, Abeokuta</option>
                          <option value="Lead City University">Lead City University</option>
                          <option value="Afe Babalola University">Afe Babalola University</option>
                          <option value="Covenant University">Covenant University</option>
                          <option value="Tai Solarin University of Education">Tai Solarin University of Education</option>
                          <option value="Benson Idahosa University">Benson Idahosa University</option>
                          <option value="Other">Other</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Department</label>
                       <input type="text" name="department" value={formData.department} onChange={handleChange} placeholder="e.g. Computer Science" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">IT Placement Name</label>
                       <input type="text" name="company_name" value={formData.company_name} onChange={handleChange} placeholder="e.g. Google Nigeria" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Placement Address</label>
                       <input type="text" name="company_address" value={formData.company_address} onChange={handleChange} placeholder="e.g. 12 Plot A, Lekki" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">State of Placement</label>
                       <select name="state" value={formData.state} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium">
                          <option value="">Select State</option>
                          {NG_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                       </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <span className="w-8 h-8 bg-brand-muted text-brand rounded-lg flex items-center justify-center text-sm font-black">3</span>
                    Account Security
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Set Password</label>
                       <input type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="••••••••" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Confirm Password</label>
                       <input type="password" name="confirm_password" required value={formData.confirm_password} onChange={handleChange} placeholder="••••••••" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                       <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Industry Supervisor ID (Optional)</label>
                       <input type="text" name="industry_supervisor_id" value={formData.industry_supervisor_id} onChange={handleChange} placeholder="e.g. SUP-90210" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all font-medium" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-8 pt-10 border-t border-slate-100">
               <button type="button" onClick={() => step > 1 ? setStep(step - 1) : navigate('/auth/login')} className="w-full md:w-auto px-10 py-4 bg-white text-slate-500 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all border border-slate-200">
                  <ChevronLeft className="w-5 h-5" />
                  {step === 1 ? 'Cancel' : 'Back'}
               </button>
               <button type="submit" disabled={isLoading} className="w-full md:w-auto px-12 py-4 bg-brand text-white rounded-2xl font-bold shadow-xl shadow-brand/20 hover:bg-brand-hover active:scale-95 transition-all flex items-center justify-center gap-3">
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 
                   step === totalSteps ? 'Complete Registration' : 'Continue Enrollment'}
                  {!isLoading && step < totalSteps && <ChevronRight className="w-5 h-5" />}
                  {!isLoading && step === totalSteps && <CheckCircle2 className="w-5 h-5" />}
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

export default RegisterPage;
