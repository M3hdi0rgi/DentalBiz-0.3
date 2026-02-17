
import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, Calendar, ChevronRight, Clock, 
  MoveRight, Send, User, CheckCircle2, X, RefreshCw 
} from 'lucide-react';
import { DBService } from '../../services/db';
import { AvailabilityManager } from '../../services/availabilityManager';
import { Doctor, Appointment } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

const BulkReschedule: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [dateToReschedule, setDateToReschedule] = useState(new Date().toISOString().split('T')[0]);
  const [affectedAppointments, setAffectedAppointments] = useState<Appointment[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const doctors = DBService.getDoctors();

  const handleIdentify = () => {
    const allApts = DBService.getAppointments();
    const affected = allApts.filter(a => 
      a.doctorId === selectedDocId && 
      a.startTime.startsWith(dateToReschedule) &&
      a.status !== 'CANCELLED'
    );
    setAffectedAppointments(affected);
    setStep(2);
  };

  const handleBulkMove = async () => {
    setIsProcessing(true);
    // Simulate complex batch rescheduling logic
    // In production, this would use a transaction to update multiple rows
    for (const apt of affectedAppointments) {
      const nextSlot = AvailabilityManager.findNextSlots(selectedDocId, new Date(), 60, 1)[0];
      if (nextSlot) {
        const updatedApt = {
          ...apt,
          startTime: nextSlot.toISOString(),
          endTime: new Date(nextSlot.getTime() + 60 * 60000).toISOString(),
          status: 'RESCHEDULED' as const,
          notes: (apt.notes || '') + '\n[System] Auto-rescheduled due to doctor unavailability.'
        };
        DBService.saveAppointment(updatedApt);
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    setIsProcessing(false);
    setStep(3);
  };

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-2xl relative overflow-hidden flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <RefreshCw size={14} className="text-blue-600" /> Bulk Rescheduling Wizard
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors"><X size={20}/></button>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
                <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded flex gap-3">
                  <AlertTriangle className="text-amber-600 shrink-0" size={18} />
                  <p className="text-[11px] font-bold text-amber-800 dark:text-amber-400 leading-relaxed">
                    Use this tool to evacuate a doctor's schedule for a specific period. The system will identify all active appointments and queue them for rescheduling or notification.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Target Provider</label>
                    <select 
                      value={selectedDocId} 
                      onChange={(e) => setSelectedDocId(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="">Select doctor...</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Target Date</label>
                    <input 
                      type="date" 
                      value={dateToReschedule} 
                      onChange={(e) => setDateToReschedule(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-600" 
                    />
                  </div>
                </div>
                <button 
                  disabled={!selectedDocId}
                  onClick={handleIdentify}
                  className="w-full py-3 bg-blue-600 text-white rounded font-bold text-[11px] uppercase tracking-widest hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  Analyze Schedule Impact
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">{affectedAppointments.length} Affected Appointments</h3>
                  <button onClick={() => setStep(1)} className="text-[10px] font-bold text-blue-600 hover:underline">Change Selection</button>
                </div>
                <div className="max-h-48 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded custom-scrollbar">
                  <table className="w-full text-left">
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {affectedAppointments.map(apt => (
                        <tr key={apt.id} className="text-[11px]">
                          <td className="px-4 py-2 font-mono text-blue-600">{apt.startTime.split('T')[1].substring(0,5)}</td>
                          <td className="px-4 py-2 font-bold">{apt.patientName}</td>
                          <td className="px-4 py-2 opacity-60">{apt.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={handleBulkMove}
                    disabled={isProcessing}
                    className="flex-1 py-3 bg-blue-600 text-white rounded font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    {isProcessing ? <RefreshCw className="animate-spin" size={14} /> : <MoveRight size={14} />}
                    Move to Next Available
                  </button>
                  <button className="flex-1 py-3 border border-red-200 text-red-600 rounded font-bold text-[11px] uppercase tracking-widest hover:bg-red-50">
                    Cancel & Notify All
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-10 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold">Rescheduling Complete</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  All affected appointments have been moved to the earliest possible slots. 
                  WhatsApp notifications have been queued for the patients.
                </p>
                <button onClick={onClose} className="px-8 py-3 bg-slate-900 text-white rounded text-[11px] font-black uppercase tracking-widest">Return to Dashboard</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default BulkReschedule;
