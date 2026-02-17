
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, FileCheck, DollarSign, List, Plus } from 'lucide-react';
import { DBService } from '../../services/db';
import { TreatmentPlan, PlannedProcedure, ToothStatus } from '../../types';
import { useToast } from '../UI/ToastProvider';

interface AddToPlanModalProps {
  patientId: string;
  toothNumber: number;
  surface?: string;
  diagnosis: ToothStatus;
  onClose: () => void;
}

const AddToPlanModal: React.FC<AddToPlanModalProps> = ({ patientId, toothNumber, surface, diagnosis, onClose }) => {
  const { showToast } = useToast();
  const [plans, setPlans] = useState<TreatmentPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('');
  const [procedure, setProcedure] = useState<Partial<PlannedProcedure>>({
    code: '',
    description: '',
    cost: 0
  });

  useEffect(() => {
    const patientPlans = DBService.getTreatmentPlans(patientId);
    setPlans(patientPlans);
    if (patientPlans.length > 0) {
      setSelectedPlanId(patientPlans[0].id);
      if (patientPlans[0].phases.length > 0) {
        setSelectedPhaseId(patientPlans[0].phases[0].id);
      } else {
        // If the first plan has no phases, create one
        const newPhase = { id: `PHASE-${Math.random().toString(36).substr(2,9)}`, name: 'Phase 1', order: 1, procedures: [] };
        patientPlans[0].phases.push(newPhase);
        setSelectedPhaseId(newPhase.id);
      }
    }

    // Suggest procedure based on diagnosis
    switch (diagnosis) {
      case ToothStatus.CARIES:
        setProcedure({ code: 'D2331', description: 'Resin-based composite - two surfaces, anterior', cost: 280 });
        break;
      case ToothStatus.PLANNED: // Assuming this is a placeholder for a crown or other major work
        setProcedure({ code: 'D2740', description: 'Crown - porcelain/ceramic substrate', cost: 1400 });
        break;
      default:
        setProcedure({ code: '', description: `Treatment for ${diagnosis}`, cost: 0 });
    }

  }, [patientId, diagnosis]);

  const handleSave = () => {
    if (!selectedPlanId || !selectedPhaseId || !procedure.code || !procedure.description) {
        showToast("Please select a plan, phase, and fill procedure details.", "error");
        return;
    }
    
    const plan = plans.find(p => p.id === selectedPlanId);
    if (!plan) return;

    const phase = plan.phases.find(ph => ph.id === selectedPhaseId);
    if(!phase) {
        showToast("Selected plan has no phases to add to.", "error");
        return;
    }

    const newProcedure: PlannedProcedure = {
        id: `PROC-${Math.random().toString(36).substr(2, 9)}`,
        code: procedure.code!,
        description: procedure.description!,
        tooth: toothNumber,
        surface: surface,
        cost: procedure.cost!,
        status: 'planned',
        datePlanned: new Date().toISOString().split('T')[0]
    };
    
    phase.procedures.push(newProcedure);
    plan.totalCost += newProcedure.cost;

    DBService.saveTreatmentPlan(patientId, plan);
    showToast(`Procedure added to ${plan.name}.`, "success");
    onClose();
  };

  const selectedPlan = plans.find(p => p.id === selectedPlanId);

  return (
    <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-2xl bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-[#2b2b2b] shrink-0">
          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><FileCheck className="text-[#0078d4]"/> Add to Treatment Plan</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-sm">
            <p className="text-[10px] font-black uppercase text-blue-500 tracking-widest">Clinical Finding</p>
            <p className="font-bold">Tooth #{toothNumber} ({surface || 'Overall'}): <span className="text-red-500">{diagnosis}</span></p>
          </div>

          {plans.length === 0 ? (
             <div className="text-center p-8 border-2 border-dashed rounded-sm">
                <p className="font-bold text-slate-500">No treatment plans exist for this patient.</p>
                <button className="mt-4 text-xs font-bold text-blue-600">Create a New Plan</button>
             </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Plan</label>
                  <select value={selectedPlanId} onChange={e => setSelectedPlanId(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold">
                    {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Phase</label>
                  <select value={selectedPhaseId} onChange={e => setSelectedPhaseId(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold">
                    {selectedPlan?.phases.map(ph => <option key={ph.id} value={ph.id}>{ph.name}</option>)}
                    {selectedPlan?.phases.length === 0 && <option value="">No phases found</option>}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Procedure Details</h4>
                <div className="grid grid-cols-12 gap-4">
                    <div className="space-y-1.5 col-span-3">
                        <label className="text-[10px] font-bold text-slate-400">ADA Code</label>
                        <input value={procedure.code} onChange={e => setProcedure({...procedure, code: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm"/>
                    </div>
                    <div className="space-y-1.5 col-span-6">
                        <label className="text-[10px] font-bold text-slate-400">Description</label>
                        <input value={procedure.description} onChange={e => setProcedure({...procedure, description: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm"/>
                    </div>
                    <div className="space-y-1.5 col-span-3">
                        <label className="text-[10px] font-bold text-slate-400">Cost ($)</label>
                        <input type="number" value={procedure.cost} onChange={e => setProcedure({...procedure, cost: parseFloat(e.target.value) || 0})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm"/>
                    </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#2b2b2b] shrink-0 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={plans.length === 0 || !selectedPhaseId}
            className="px-8 py-3 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-2 disabled:opacity-50"
          >
            <Plus size={16}/> Add to Plan
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AddToPlanModal;
