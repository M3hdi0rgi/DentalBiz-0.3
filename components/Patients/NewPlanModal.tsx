
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileCheck, Plus, Trash2, DollarSign, Layers, Save } from 'lucide-react';
import { DBService } from '../../services/db';
import { TreatmentPlan, PlanPhase, PlannedProcedure } from '../../types';

interface NewPlanModalProps {
  patientId: string;
  onClose: () => void;
  onSave: () => void;
}

const NewPlanModal: React.FC<NewPlanModalProps> = ({ patientId, onClose, onSave }) => {
  const [planName, setPlanName] = useState('');
  const [phases, setPhases] = useState<PlanPhase[]>([
    { id: 'PH-1', name: 'Primary Phase', order: 1, procedures: [] }
  ]);

  const addPhase = () => {
    const nextOrder = phases.length + 1;
    setPhases([...phases, { id: `PH-${nextOrder}`, name: `Phase ${nextOrder}`, order: nextOrder, procedures: [] }]);
  };

  const removePhase = (phaseId: string) => {
    setPhases(phases.filter(p => p.id !== phaseId));
  };

  const addProcedure = (phaseId: string) => {
    const newProc: PlannedProcedure = {
      id: `PROC-${Math.random().toString(36).substr(2, 9)}`,
      code: 'D0120',
      description: 'New Procedure',
      cost: 0,
      status: 'planned',
      datePlanned: new Date().toISOString().split('T')[0]
    };

    setPhases(phases.map(p => {
      if (p.id === phaseId) {
        return { ...p, procedures: [...p.procedures, newProc] };
      }
      return p;
    }));
  };

  const updateProcedure = (phaseId: string, procId: string, updates: Partial<PlannedProcedure>) => {
    setPhases(phases.map(p => {
      if (p.id === phaseId) {
        return {
          ...p,
          procedures: p.procedures.map(proc => proc.id === procId ? { ...proc, ...updates } : proc)
        };
      }
      return p;
    }));
  };

  const removeProcedure = (phaseId: string, procId: string) => {
    setPhases(phases.map(p => {
      if (p.id === phaseId) {
        return { ...p, procedures: p.procedures.filter(proc => proc.id !== procId) };
      }
      return p;
    }));
  };

  const totalCost = phases.reduce((acc, p) => acc + p.procedures.reduce((pa, pr) => pa + pr.cost, 0), 0);

  const handleSave = () => {
    if (!planName.trim()) return;

    const newPlan: TreatmentPlan = {
      id: `TP-${Math.random().toString(36).substr(2, 9)}`,
      name: planName,
      dateCreated: new Date().toISOString().split('T')[0],
      status: 'draft',
      phases: phases,
      totalCost: totalCost
    };

    DBService.saveTreatmentPlan(patientId, newPlan);
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-4xl bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-slate-800 rounded-lg shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-[#252525]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-[#0078d4] text-white flex items-center justify-center shadow-lg"><FileCheck size={20} /></div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight">Treatment Planner</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mt-1">Design patient phases & financial estimates</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/10 text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Plan Name / Objective</label>
              <input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="e.g. Full Mouth Rehabilitation - Phase 1"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-6 py-4 text-sm font-bold focus:ring-2 focus:ring-[#0078d4] outline-none transition-all"
              />
            </div>
            <div className="flex justify-end pt-5">
              <div className="text-right px-8 py-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 rounded-sm min-w-[200px]">
                <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest mb-1">Total Plan Estimate</p>
                <p className="text-2xl font-mono font-black text-emerald-700 dark:text-emerald-400">${totalCost.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2"><Layers size={14} /> Clinical Phases</h4>
              <button onClick={addPhase} className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-sm text-[10px] font-black uppercase flex items-center gap-2 hover:brightness-110 shadow-md"><Plus size={14} /> Add Phase</button>
            </div>

            <div className="space-y-4">
              {phases.map((phase, idx) => (
                <div key={phase.id} className="win-card overflow-hidden border-l-4 border-l-[#0078d4]">
                  <div className="px-6 py-4 bg-slate-50 dark:bg-white/5 flex justify-between items-center border-b dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black uppercase text-[#0078d4]">#{phase.order}</span>
                      <input
                        value={phase.name}
                        onChange={e => setPhases(phases.map(p => p.id === phase.id ? { ...p, name: e.target.value } : p))}
                        className="bg-transparent font-black uppercase text-sm outline-none border-b border-transparent hover:border-slate-300 focus:border-[#0078d4]"
                      />
                    </div>
                    <button onClick={() => removePhase(phase.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                  <div className="p-6">
                    <table className="w-full text-left text-xs mb-4">
                      <thead className="text-[9px] font-black uppercase text-slate-400">
                        <tr>
                          <th className="pb-3 w-16 text-center">Tooth</th>
                          <th className="pb-3">CDT Code</th>
                          <th className="pb-3">Description</th>
                          <th className="pb-3 text-right">Fee ($)</th>
                          <th className="pb-3 w-10"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y dark:divide-slate-800">
                        {phase.procedures.map(proc => (
                          <tr key={proc.id} className="group">
                            <td className="py-2">
                              <input
                                type="number"
                                value={proc.tooth || ''}
                                min={1} max={32}
                                onChange={e => updateProcedure(phase.id, proc.id, { tooth: parseInt(e.target.value) })}
                                className="w-full bg-slate-50 dark:bg-slate-800 p-2 font-mono font-bold text-center rounded-sm outline-none focus:ring-1 focus:ring-primary"
                                placeholder="#"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                value={proc.code}
                                onChange={e => updateProcedure(phase.id, proc.id, { code: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-800 p-2 font-mono uppercase font-bold rounded-sm outline-none"
                                placeholder="D0120"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                value={proc.description}
                                onChange={e => updateProcedure(phase.id, proc.id, { description: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-800 p-2 font-bold rounded-sm outline-none"
                                placeholder="Procedure description..."
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                type="number"
                                value={proc.cost || ''}
                                onChange={e => updateProcedure(phase.id, proc.id, { cost: parseFloat(e.target.value) || 0 })}
                                className="w-full bg-slate-50 dark:bg-slate-800 p-2 font-mono font-black text-right rounded-sm outline-none text-emerald-600"
                                placeholder="0.00"
                              />
                            </td>
                            <td className="py-2 text-right">
                              <button onClick={() => removeProcedure(phase.id, proc.id)} className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><X size={14} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button onClick={() => addProcedure(phase.id)} className="w-full py-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-sm text-[9px] font-black uppercase text-slate-400 hover:text-primary hover:border-primary transition-all flex items-center justify-center gap-2"><Plus size={12} /> Add Treatment Item</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t dark:border-slate-800 bg-slate-50 dark:bg-[#252525] flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-3 text-slate-500 font-black text-[11px] uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-800 rounded-sm">Discard</button>
          <button
            onClick={handleSave}
            disabled={!planName.trim()}
            className="px-8 py-3 bg-[#0078d4] text-white font-black text-[11px] uppercase tracking-widest rounded-sm shadow-xl hover:brightness-110 disabled:opacity-50 flex items-center gap-3"
          >
            <Save size={16} /> Finalize Plan
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default NewPlanModal;
