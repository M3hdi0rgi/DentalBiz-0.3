
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Share2, Send } from 'lucide-react';

interface ReferralModalProps {
  onClose: () => void;
  onGenerate: (specialty: string, reason: string) => void;
}

const ReferralModal: React.FC<ReferralModalProps> = ({ onClose, onGenerate }) => {
  const [specialty, setSpecialty] = useState('Endodontist');
  const [reason, setReason] = useState('');

  const handleSubmit = () => {
    if (reason.trim()) {
      onGenerate(specialty, reason);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-lg bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative p-8">
        <div className="flex justify-between items-center mb-8 border-b pb-4 dark:border-slate-800">
          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Share2 className="text-[#0078d4]"/> Specialist Referral</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
        </div>
        <div className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Specialty</label>
            <select 
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold"
            >
              <option>Endodontist</option>
              <option>Oral Surgeon</option>
              <option>Periodontist</option>
              <option>Orthodontist</option>
              <option>Prosthodontist</option>
              <option>Pediatric Dentist</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Reason for Referral</label>
            <textarea 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., 'Symptomatic apical periodontitis on tooth #14, requires endodontic evaluation.'"
              className="w-full h-32 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 text-sm"
            />
          </div>
          <button 
            onClick={handleSubmit}
            disabled={!reason.trim()}
            className="w-full py-4 bg-[#0078d4] text-white rounded-sm font-black text-[11px] uppercase tracking-widest shadow-xl hover:bg-[#005a9e] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            <Send size={16} /> Generate & Log Letter
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ReferralModal;
