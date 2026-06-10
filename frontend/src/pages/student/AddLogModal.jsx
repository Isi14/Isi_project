import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Plus, Calendar, FileText, 
  Loader2, CheckCircle2, AlertCircle, Info,
  Activity
} from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const AddLogModal = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    activity_description: '',
  });
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: async (newLog) => {
      const response = await api.post('/logbook/daily-entries/', newLog);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['recent-entries']);
      queryClient.invalidateQueries(['daily-entries']);
      queryClient.invalidateQueries(['student-stats']);
      onClose();
      // Reset form
      setFormData({
        date: new Date().toISOString().split('T')[0],
        activity_description: '',
      });
      setError('');
    },
    onError: (err) => {
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const firstError = Object.values(data).flat()[0];
        setError(firstError || 'Technical transmission failure.');
      } else {
        setError('Failed to reach the ledger server.');
      }
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.activity_description.trim()) {
      setError('Operational narrative is required.');
      return;
    }

    const year = parseInt(formData.date.split('-')[0]);
    if (year < 2024 || year > 2030) {
      setError('Date out of valid training range (2024-2030).');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    if (formData.date > today) {
      setError('You cannot log an activity for a future date.');
      return;
    }

    mutation.mutate(formData);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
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
            className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 flex flex-col"
          >
            {/* STICKY HEADER */}
            <header className="shrink-0 px-6 sm:px-10 py-6 sm:py-8 border-b border-slate-100 flex items-center justify-between bg-white z-10">
               <div>
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                        <Plus className="w-5 h-5" />
                     </div>
                     <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight antialiased">New Ledger Record</h3>
                  </div>
                  <p className="hidden sm:block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 antialiased">Document your industrial progress</p>
               </div>
               <button 
                 onClick={onClose}
                 className="p-2 sm:p-3 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all active:scale-95"
               >
                  <X className="w-6 h-6" />
               </button>
            </header>

            {/* SCROLLABLE CONTENT AREA */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 sm:space-y-10 custom-scrollbar">
               
               {error && (
                 <motion.div 
                   initial={{ opacity: 0, x: -10 }}
                   animate={{ opacity: 1, x: 0 }}
                   className="p-4 sm:p-5 bg-rose-50 border border-rose-100/50 text-rose-600 rounded-2xl text-[11px] font-bold flex items-center gap-4 antialiased shadow-sm"
                 >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span className="leading-relaxed">{error}</span>
                 </motion.div>
               )}

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        Engagement Date
                     </label>
                     <input
                        type="date"
                        required
                        max={new Date().toISOString().split('T')[0]}
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all antialiased hover:bg-slate-100/50"
                     />
                  </div>
                  
                  <div className="space-y-3 flex flex-col justify-end">
                     <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-start gap-4 h-full">
                        <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] sm:text-[11px] font-bold text-indigo-700 antialiased leading-relaxed">
                           Detailed logs provide mentors with objective evidence of your training achievements.
                        </p>
                     </div>
                  </div>
               </div>

               <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none flex items-center gap-2 text-indigo-600">
                     <Activity className="w-3.5 h-3.5" />
                     Technical Narrative
                  </label>
                  <textarea 
                     required
                     value={formData.activity_description}
                     onChange={(e) => setFormData({...formData, activity_description: e.target.value})}
                     placeholder="Detail the technical tasks performed today..."
                     rows={8}
                     className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all antialiased resize-none placeholder:text-slate-300 min-h-[200px]"
                  />
               </div>
            </div>

            {/* STICKY FOOTER */}
            <footer className="shrink-0 px-6 sm:px-10 py-6 sm:py-8 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-8 z-10">
               <p className="hidden sm:block text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] antialiased">
                  Verified Record Submission
               </p>
               
               <button 
                 type="button"
                 onClick={handleSubmit}
                 disabled={mutation.isPending}
                 className="w-full sm:w-auto px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-2xl shadow-slate-900/20 hover:bg-indigo-600 hover:shadow-indigo-600/40 active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
               >
                  {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Commit to Ledger'}
                  {!mutation.isPending && <CheckCircle2 className="w-5 h-5 text-indigo-400" />}
               </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AddLogModal;
