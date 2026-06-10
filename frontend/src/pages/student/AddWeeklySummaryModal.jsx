import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Plus, Calendar, FileText, 
  Loader2, CheckCircle2, AlertCircle, Info,
  Image as ImageIcon, Upload, Trash2, Camera,
  Hash, ArrowRight, ClipboardList
} from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const AddWeeklySummaryModal = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    week_number: '',
    start_date: '',
    end_date: '',
  });
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: async (payload) => {
      // We use FormData for multipart submissions (images)
      const data = new FormData();
      data.append('week_number', payload.week_number);
      data.append('start_date', payload.start_date);
      data.append('end_date', payload.end_date);
      if (file) data.append('attached_sketch', file);

      const response = await api.post('/logbook/weekly-summaries/', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['weekly-summaries']);
      queryClient.invalidateQueries(['student-stats']);
      onClose();
      setFormData({ week_number: '', start_date: '', end_date: '' });
      setFile(null);
      setPreviewUrl(null);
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

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('Image must be smaller than 5MB');
        return;
      }
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!formData.week_number || !formData.start_date || !formData.end_date) {
      setError('Week number and date range are required.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    if (formData.start_date > today) {
      setError('The week cannot start in the future.');
      return;
    }
    if (formData.end_date < formData.start_date) {
      setError('End date cannot be before the start date.');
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
            {/* HEADER */}
            <header className="shrink-0 px-8 py-8 border-b border-slate-100 flex items-center justify-between bg-white z-10">
               <div>
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shrink-0">
                        <ClipboardList className="w-5.5 h-5.5" />
                     </div>
                     <h3 className="text-2xl font-black text-slate-900 tracking-tight antialiased">Weekly Summary</h3>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 antialiased">Consolidated Industrial Evidence</p>
               </div>
               <button onClick={onClose} className="p-3 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
                  <X className="w-6 h-6" />
               </button>
            </header>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
               
               {error && (
                 <div className="p-5 bg-rose-50 border border-rose-100/50 text-rose-600 rounded-2xl text-[11px] font-bold flex items-center gap-4 antialiased shadow-sm">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span className="leading-relaxed">{error}</span>
                 </div>
               )}

               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none flex items-center gap-2">
                        <Hash className="w-3.5 h-3.5" />
                        Week No.
                     </label>
                     <input 
                        type="number"
                        min="1"
                        max="24"
                        placeholder="e.g. 1"
                        required
                        value={formData.week_number}
                        onChange={(e) => setFormData({...formData, week_number: e.target.value})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all antialiased"
                     />
                  </div>
                  
                  <div className="md:col-span-2 space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        Weekly Period
                     </label>
                     <div className="flex items-center gap-4">
                        <input
                           type="date"
                           required
                           max={new Date().toISOString().split('T')[0]}
                           value={formData.start_date}
                           onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                           className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all antialiased"
                        />
                        <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                        <input 
                           type="date"
                           required
                           value={formData.end_date}
                           onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                           className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all antialiased"
                        />
                     </div>
                  </div>
               </div>

               {/* IMAGE UPLOAD SECTION */}
               <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none flex items-center gap-2 text-indigo-600">
                     <Camera className="w-3.5 h-3.5" />
                     Technical Sketch / Work Evidence
                  </label>
                  
                  {previewUrl ? (
                    <div className="relative group rounded-[2rem] overflow-hidden border-2 border-indigo-100 shadow-xl">
                       <img src={previewUrl} className="w-full h-64 object-cover" alt="Technical Evidence" />
                       <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button 
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-900 shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all hover:scale-110"
                          >
                             <Upload className="w-5.5 h-5.5" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => { setFile(null); setPreviewUrl(null); }}
                            className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center text-white shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all hover:scale-110"
                          >
                             <Trash2 className="w-5.5 h-5.5" />
                          </button>
                       </div>
                    </div>
                  ) : (
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      className="w-full py-16 border-2 border-dashed border-slate-200 rounded-[2rem] bg-slate-50 hover:bg-indigo-50/30 hover:border-indigo-200 transition-all group flex flex-col items-center gap-4"
                    >
                       <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <ImageIcon className="w-7 h-7 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                       </div>
                       <div className="text-center">
                          <p className="text-sm font-black text-slate-900 antialiased tracking-tight">Upload Technical Sketch</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 opacity-60">PNG, JPG up to 5MB</p>
                       </div>
                    </button>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
               </div>

               <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-start gap-4">
                  <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] font-bold text-indigo-700 antialiased leading-relaxed">
                     Summaries are reviewed by both Industry and Academic supervisors. Ensure your sketch represents a major technical achievement from this period.
                  </p>
               </div>
            </div>

            {/* FOOTER */}
            <footer className="shrink-0 px-8 py-8 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-6 z-10">
               <p className="hidden sm:block text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] antialiased">
                  Certification Workflow Entry
               </p>
               
               <button 
                 type="button"
                 onClick={handleSubmit}
                 disabled={mutation.isPending}
                 className="w-full sm:w-auto px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-2xl shadow-slate-900/20 hover:bg-emerald-600 hover:shadow-emerald-600/40 active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
               >
                  {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Dispatch Summary'}
                  {!mutation.isPending && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
               </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AddWeeklySummaryModal;
