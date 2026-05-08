import React from 'react';
import { motion } from 'framer-motion';
import { Wrench, ShieldAlert, ChevronLeft, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FabricationPage = ({ title, desc }) => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-32 space-y-8 max-w-md mx-auto text-center">
       <div className="relative">
          <div className="absolute -inset-4 bg-indigo-100 rounded-full blur-2xl animate-pulse" />
          <div className="relative w-24 h-24 bg-white border border-slate-100 rounded-3xl shadow-2xl flex items-center justify-center">
             <Wrench className="w-12 h-12 text-indigo-500 animate-bounce" />
          </div>
       </div>
       <div className="space-y-4">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight antialiased uppercase">{title || 'Engine Under Construction'}</h2>
          <p className="text-slate-400 text-sm font-bold leading-relaxed uppercase tracking-widest antialiased">
             {desc || 'Our engineering team is finalizing the data verification logic for this module. Please check back shortly.'}
          </p>
       </div>
       <button 
         onClick={() => navigate(-1)}
         className="flex items-center gap-3 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-indigo-600 transition-all antialiased group"
       >
          <ChevronLeft className="w-4 h-4" />
          Return to Hub
          <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
       </button>
    </div>
  );
};

export default FabricationPage;
