import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Loader2, AlertCircle, CheckCircle2, MessageSquare, Hash } from 'lucide-react';
import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * Grading modal for academic supervisors to score and review weekly summaries.
 *
 * Props:
 *   isOpen, onClose
 *   target: weekly summary object with { id, student_name, week_number, industry_comment, is_endorsed_by_industry }
 */
const GradingModal = ({ isOpen, onClose, target }) => {
  const queryClient = useQueryClient();
  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setScore(target?.academic_score || '');
      setComment(target?.academic_comment || '');
      setError('');
    }
  }, [isOpen, target]);

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.patch(`/logbook/weekly-summaries/${target.id}/academic-grade/`, {
        academic_score: parseInt(score) || 0,
        academic_comment: comment,
        is_reviewed_by_academic: true,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-stats'] });
      queryClient.invalidateQueries({ queryKey: ['academic-assessments'] });
      queryClient.invalidateQueries({ queryKey: ['academic-weekly'] });
      queryClient.invalidateQueries({ queryKey: ['weekly-summaries'] });
      onClose();
    },
    onError: (err) => {
      const data = err.response?.data;
      const msg = (data && (data.detail || Object.values(data).flat()[0])) || 'Grading failed.';
      setError(typeof msg === 'string' ? msg : 'Grading failed.');
    },
  });

  if (!isOpen || !target) return null;

  const canGrade = target.is_endorsed_by_industry !== false;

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
              <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 antialiased tracking-tight">Grade Weekly Summary</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{target.student_name} • Week {target.week_number}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="p-8 space-y-6">
            {!canGrade && (
              <div className="p-4 bg-amber-50 border border-amber-100 text-amber-700 rounded-2xl text-[11px] font-bold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>The industry supervisor must endorse this summary before it can be academically graded.</span>
              </div>
            )}

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-[11px] font-bold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {target.industry_comment && (
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Industry Supervisor Note</p>
                <p className="text-sm text-slate-600 leading-relaxed italic">"{target.industry_comment}"</p>
              </div>
            )}

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Hash className="w-3.5 h-3.5" />
                Academic Score (0–100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="e.g. 85"
                disabled={!canGrade}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5" />
                Academic Commentary
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Provide constructive feedback..."
                rows={5}
                disabled={!canGrade}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all resize-none disabled:opacity-50"
              />
            </div>

            <button
              type="button"
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || !canGrade}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-2xl shadow-indigo-500/20 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Submit Grade
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default GradingModal;
