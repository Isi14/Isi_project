import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, Loader2, AlertCircle, CheckCircle2, Hash } from 'lucide-react';
import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const AddInternModal = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const [matric, setMatric] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const mutation = useMutation({
    mutationFn: async (matric_number) => {
      const response = await api.post('/auth/students/claim/', { matric_number });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['industry-students'] });
      queryClient.invalidateQueries({ queryKey: ['industry-stats'] });
      setSuccess(`${data.full_name} has been linked to your supervision.`);
      setMatric('');
      setTimeout(() => {
        setSuccess('');
        onClose();
      }, 1400);
    },
    onError: (err) => {
      const msg = err.response?.data?.detail || 'Could not claim this student.';
      setError(msg);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!matric.trim()) {
      setError('Matric number is required.');
      return;
    }
    mutation.mutate(matric.trim());
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200"
        >
          <header className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight antialiased">Add New Intern</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Link a student by matric number</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </header>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-[11px] font-bold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}
            {success && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-[11px] font-bold flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="leading-relaxed">{success}</span>
              </div>
            )}

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Hash className="w-3.5 h-3.5" />
                Student Matric Number
              </label>
              <input
                type="text"
                value={matric}
                onChange={(e) => setMatric(e.target.value)}
                placeholder="e.g. STU/2026/001"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                autoFocus
              />
              <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
                The student must already have a registered SIWES account. They will appear under your assigned interns once claimed.
              </p>
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-2xl shadow-slate-900/20 hover:bg-indigo-600 hover:shadow-indigo-600/40 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Link Intern'}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AddInternModal;
