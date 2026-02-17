
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2, X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Patient } from '../../types';
import { InsuranceService } from '../../services/insurance';
import { DBService } from '../../services/db';

interface InsuranceVerificationProps {
  patient: Patient;
  onClose: () => void;
}

const InsuranceVerification: React.FC<InsuranceVerificationProps> = ({ patient, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleVerify = async () => {
    setIsLoading(true);
    const res = await InsuranceService.verifyEligibility(patient);
    setResults(res);
    setIsLoading(false);

    if (res.eligible && patient.insurance) {
        // Update patient record with last verified date
        const updatedPatient: Patient = {
            ...patient,
            insurance: {
                ...patient.insurance,
                lastVerified: new Date().toISOString().split('T')[0],
                coverageDetails: 'Verified via Gateway'
            }
        };
        DBService.savePatient(updatedPatient);
    }
  };

  useEffect(() => {
    handleVerify();
  }, []);

  return (
    <div className="fixed inset-0 z-[4000] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative"
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-[#2b2b2b]">
           <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-blue-600" />
              <h3 className="text-lg font-bold tracking-tight">Insurance Eligibility</h3>
           </div>
           <button onClick={onClose} className="text-slate-500 hover:text-red-500"><X size={20}/></button>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="loading" exit={{ opacity: 0 }} className="text-center py-16 space-y-4">
                <Loader2 size={32} className="mx-auto text-blue-600 animate-spin" />
                <p className="text-xs font-black uppercase text-slate-500 tracking-widest">Contacting Payer Gateway...</p>
              </motion.div>
            ) : results ? (
              <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {results.eligible ? (
                  <>
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-sm text-center">
                       <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest mb-1">Coverage Status: Active</p>
                       <p className="text-[9px] text-emerald-500 opacity-80">Verification logged to patient record.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-800">
                          <p className="text-[9px] font-black text-slate-400 uppercase">Deductible Remaining</p>
                          <p className="text-xl font-black">${results.deductibleRemaining.toFixed(2)}</p>
                       </div>
                       <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-800">
                          <p className="text-[9px] font-black text-slate-400 uppercase">Annual Max Remaining</p>
                          <p className="text-xl font-black">${results.annualMaxRemaining.toFixed(2)}</p>
                       </div>
                    </div>
                    {results.warnings.length > 0 && (
                      <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-sm flex gap-3 text-amber-700 dark:text-amber-300">
                         <AlertTriangle size={16} className="shrink-0" />
                         <p className="text-xs font-bold">{results.warnings[0]}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-sm text-center">
                     <p className="text-sm font-bold text-red-600">{results.warnings[0]}</p>
                  </div>
                )}
                <button onClick={onClose} className="w-full py-3 bg-slate-900 dark:bg-slate-700 text-white rounded-sm text-xs font-black uppercase tracking-widest">Close</button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default InsuranceVerification;
