import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ClipboardCheck, Loader2, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react';
import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * Reusable endorsement modal for both daily entries and weekly summaries.
 *
 * Props:
 *   isOpen, onClose
 *   target: { id, kind: 'daily' | 'weekly', label, snippet }
 */
const EndorsementModal = ({ isOpen, onClose, target }) => {
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setComment('');
      setError('');
    }
  }, [isOpen]);

  const mutation = useMutation({
    mutationFn: async () => {
      const url = target.kind === 'daily'
        ? `/logbook/daily-entries/${target.id}/industry-endorse/`
        : `/logbook/weekly-summaries/${target.id}/industry-endorse/`;
      const body = {
        is_endorsed_by_industry: true,
        industry_comment: comment || 'Acknowledged.',
      };
      const response = await api.patch(url, body);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['industrial-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['pending-summaries'] });
      queryClient.invalidateQueries({ queryKey: ['industry-stats'] });
      queryClient.invalidateQueries({ queryKey: ['weekly-summaries'] });
      onClose();
    },
    onError: (err) => {
      const data = err.response?.data;
      const msg = (data && (data.detail || Object.values(data).flat()[0])) || 'Endorsement failed.';
      setError(msg);
    },
  });

  if (!isOpen || !target) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
        <motion.div initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 30 }}
                    className="relative w-full max-w-xl bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200">
          <header className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 antialiased tracking-tight">Endorse {target.kind === 'daily' ? 'Daily Entry' : 'Weekly Summary'}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{target.label}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="p-8 space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-[11px] font-bold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {target.snippet && (
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Submission excerpt</p>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">{target.snippet}</p>
              </div>
            )}

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5" />
                Supervisor Commentary
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional feedback for the student..."
                rows={5}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all resize-none"
              />
            </div>

            <button
              type="button"
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-2xl shadow-emerald-500/20 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Confirm Endorsement
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EndorsementModal;
