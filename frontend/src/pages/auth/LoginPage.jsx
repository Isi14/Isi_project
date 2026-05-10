import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, ChevronRight, User, GraduationCap, Building2, HelpCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '@/lib/api';

const RoleSelector = ({ activeRole, setRole }) => {
  const roles = [
    { id: 'student', label: 'Student', icon: GraduationCap },
    { id: 'supervisor', label: 'Supervisor', icon: User },
    { id: 'industry', label: 'Industry', icon: Building2 },
  ];

  return (
    <div className="flex p-1 bg-slate-100 rounded-2xl mb-8">
      {roles.map((role) => (
        <button
          key={role.id}
          type="button"
          onClick={() => setRole(role.id)}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300",
            activeRole === role.id 
              ? "bg-white text-brand shadow-sm" 
              : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
          )}
        >
          <role.icon className="w-4 h-4" />
          {role.label}
        </button>
      ))}
    </div>
  );
};

const LoginPage = () => {
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await authApi.login({
        username: identifier,
        password: password
      });

      const { access, refresh, role: userRole, user: userData } = response.data;

      const expectedRole = { student: 'STUDENT', supervisor: 'ACADEMIC', industry: 'INDUSTRY' }[role];
      if (userRole !== expectedRole) {
        const labels = { STUDENT: 'Student', ACADEMIC: 'Supervisor', INDUSTRY: 'Industry' };
        setError(`This account is registered as a ${labels[userRole] || 'different role'}. Please switch to the ${labels[userRole]} tab.`);
        return;
      }

      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user_role', userRole);
      localStorage.setItem('user', JSON.stringify(userData));

      if (userRole === 'STUDENT') navigate('/student/dashboard');
      else if (userRole === 'ACADEMIC') navigate('/academic/dashboard');
      else if (userRole === 'INDUSTRY') navigate('/industry/dashboard');
      else navigate('/');

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-muted text-brand rounded-2xl mb-4">
             <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">SIWES Logbook</h1>
          <p className="text-slate-500">Secure access to your professional electronic logbook</p>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
        >
          <div className="p-5 sm:p-8 md:p-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Universal Login</h2>
              <p className="text-slate-400 text-sm">Select your role to continue</p>
            </div>

            <RoleSelector activeRole={role} setRole={setRole} />

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-center text-sm font-bold flex items-center justify-center gap-2">
                 <HelpCircle className="w-4 h-4" />
                 {error}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleLogin}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  {role === 'student' ? 'Matric Number' : 'Email Address'}
                </label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors">
                    {role === 'student' ? <User className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
                  </div>
                  <input 
                    type="text" 
                    required
                    placeholder={role === 'student' ? "e.g. RUN/2021/001" : "e.g. email@domain.com"}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all placeholder:text-slate-300 font-medium"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-sm font-semibold text-slate-700">Password</label>
                  <button type="button" className="text-xs font-bold text-brand hover:underline">Forgot password?</button>
                </div>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all placeholder:text-slate-300 font-medium tracking-widest"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <div className="flex items-center gap-3 ml-1">
                <button 
                  type="button"
                  onClick={() => setRememberMe(!rememberMe)}
                  className={cn(
                    "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all",
                    rememberMe ? "bg-brand border-brand" : "bg-white border-slate-200"
                  )}
                >
                  {rememberMe && <div className="w-2 h-2 bg-white rounded-full" />}
                </button>
                <span className="text-sm text-slate-500 font-medium cursor-pointer select-none" onClick={() => setRememberMe(!rememberMe)}>Remember me</span>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full py-4 bg-brand text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-brand/20 hover:bg-brand-hover active:scale-[0.98] transition-all text-lg mt-8 group disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    {role === 'student' ? 'Secure Login' : `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-12 pt-8 border-t border-slate-100 text-center space-y-4">
               <p className="text-slate-500 text-sm">
                  {role === 'student' ? "Don't have a student account?" : 
                   role === 'supervisor' ? "Need a supervisor account?" : 
                   "Need an organization account?"}
                  <Link 
                    to={role === 'student' ? "/auth/register" : 
                        role === 'supervisor' ? "/auth/register-supervisor" : 
                        "/auth/register-industry"} 
                    className="ml-2 text-brand font-bold hover:underline"
                  >
                    {role === 'industry' ? "Register your Organization" : "Create Account"}
                  </Link>
               </p>
               <div className="pt-2">
                 <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">Need help accessing your account?</p>
                 <button className="text-brand font-bold hover:underline text-sm">Contact Support</button>
               </div>
            </div>
          </div>
        </motion.div>

        <footer className="mt-12 text-center">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
              © {new Date().getFullYear()} Penguins Can Code. All rights reserved.
            </p>
        </footer>
      </div>
    </div>
  );
};

export default LoginPage;
