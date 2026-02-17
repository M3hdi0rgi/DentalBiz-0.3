
import React, { useState, useEffect } from 'react';
import {
  FileText, Save, X, User, ShieldAlert, Heart,
  MessageSquare, Stethoscope, Microscope, Activity, FileSignature, DollarSign, Zap, Plus, Package, Calendar, CheckSquare, Wallet, FileCheck, Layers, CheckCircle2, AlertCircle, Trash2, LayoutList
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Patient, Appointment, ClinicalEncounter, TreatmentPlan, PlannedProcedure, BillingRecord, LabCase } from '../../types';
import { PROCEDURE_MACROS } from '../../services/procedures';
import { DBService } from '../../services/db';
import Odontogram from '../Odontogram/Odontogram';
import NewPlanModal from './NewPlanModal';
import LabRequisitionForm from '../Lab/LabRequisitionForm';

interface EncounterWorkflowProps {
  patient: Patient;
  appointment: Appointment;
  onComplete: (data: Omit<ClinicalEncounter, 'id' | 'status' | 'patientId'> & {
    billingTotal: number,
    labRequest?: any,
    procedures: ProcedureItem[]
  }) => void;
  onCancel: () => void;
}

interface ProcedureItem {
  id: string;
  code: string;
  label: string;
  price: number;
  origin: 'macro' | 'plan';
}

const EncounterWorkflow: React.FC<EncounterWorkflowProps> = ({ patient, appointment, onComplete, onCancel }) => {
  const [encounter, setEncounter] = useState<Partial<Omit<ClinicalEncounter, 'id' | 'status' | 'patientId'>>>({});
  const [step, setStep] = useState(1);
  const [selectedProcedures, setSelectedProcedures] = useState<ProcedureItem[]>([]);
  const [labRequest, setLabRequest] = useState<LabCase | null>(null);
  const [activePlans, setActivePlans] = useState<TreatmentPlan[]>([]);
  const [patientBilling, setPatientBilling] = useState<BillingRecord[]>([]);
  const [patientLabs, setPatientLabs] = useState<any[]>([]);
  const [sideTab, setSideTab] = useState<'none' | 'plans' | 'ledger' | 'labs'>('none');
  const [showPlanModal, setShowPlanModal] = useState(false);

  useEffect(() => {
    setEncounter({
      date: new Date().toISOString().split('T')[0],
      providerId: appointment.doctorId,
      medicalHistory: patient.medicalAlerts.join(', '),
      clinicalExamination: '', diagnosis: '', treatmentPlan: ''
    });
    setActivePlans(DBService.getTreatmentPlans(patient.id));
    setPatientBilling(DBService.getBillingRecords().filter(r => r.patientId === patient.id));
    setPatientLabs(DBService.getLabCases().filter(l => l.patientId === patient.id));
  }, [patient, appointment]);

  const applyMacro = (macro: any) => {
    const newItem: ProcedureItem = {
      id: `PROC-${Math.random().toString(36).substr(2, 9)}`,
      label: macro.labelEn,
      code: macro.code,
      price: macro.price,
      origin: 'macro'
    };
    setSelectedProcedures(prev => [...prev, newItem]);

    setEncounter(prev => ({
      ...prev,
      treatmentPlan: (prev.treatmentPlan || '') + `\n- ${macro.labelEn} (${macro.code})`,
      clinicalExamination: (prev.clinicalExamination || '') + `\n- ${macro.defaultNoteEn}`
    }));
  };

  const [customProc, setCustomProc] = useState({ label: '', code: 'CUSTOM', price: '' });

  const addCustomProcedure = () => {
    if (!customProc.label || !customProc.price) return;
    const newItem: ProcedureItem = {
      id: `PROC-${Math.random().toString(36).substr(2, 9)}`,
      label: customProc.label,
      code: customProc.code || 'CUSTOM',
      price: parseFloat(customProc.price),
      origin: 'macro'
    };
    setSelectedProcedures(prev => [...prev, newItem]);
    setCustomProc({ label: '', code: 'CUSTOM', price: '' });
  };

  const executePlannedProcedure = (plan: TreatmentPlan, procedure: PlannedProcedure) => {
    const newItem: ProcedureItem = {
      id: procedure.id, // Keep original ID to mark as complete later if needed
      label: procedure.description,
      code: procedure.code,
      price: procedure.cost,
      origin: 'plan'
    };
    setSelectedProcedures(prev => [...prev, newItem]);

    // Update local plan state optimistically
    const updatedPlan = { ...plan };
    updatedPlan.phases.forEach(ph => {
      ph.procedures.forEach(proc => {
        if (proc.id === procedure.id) {
          proc.status = 'completed';
        }
      });
    });
    // In a real app we might wait to save this until "Complete", but for UX we save now to show progress
    DBService.saveTreatmentPlan(patient.id, updatedPlan);
    setActivePlans(DBService.getTreatmentPlans(patient.id));

    setEncounter(prev => ({
      ...prev,
      treatmentPlan: (prev.treatmentPlan || '') + `\n- COMPLETED: ${procedure.description} (Plan: ${plan.name})`
    }));
  };

  const removeProcedure = (id: string) => {
    setSelectedProcedures(prev => prev.filter(p => p.id !== id));
  };

  const handleComplete = () => {
    const billingTotal = selectedProcedures.reduce((a, b) => a + b.price, 0);

    onComplete({
      date: encounter.date!,
      providerId: encounter.providerId!,
      medicalHistory: encounter.medicalHistory || '',
      dentalHistory: encounter.dentalHistory || '',
      chiefComplaint: encounter.chiefComplaint || '',
      clinicalExamination: encounter.clinicalExamination || '',
      diagnosis: encounter.diagnosis || '',
      treatmentPlan: encounter.treatmentPlan || '',
      patientSignature: '',
      doctorSignature: '',
      billingTotal,
      labRequest,
      procedures: selectedProcedures
    });
  };

  const steps = [
    { num: 1, label: "History", icon: ShieldAlert },
    { num: 2, label: "Exam & Chart", icon: Stethoscope },
    { num: 3, label: "Treatment", icon: Zap },
    { num: 4, label: "Review", icon: LayoutList },
    { num: 5, label: "Checkout", icon: CheckCircle2 },
  ];

  return (
    <div className="flex h-full animate-in fade-in duration-500 bg-[#f3f3f3] dark:bg-[#1a1a1a]">
      <aside className="w-64 win-card border-r flex flex-col p-4 shrink-0 bg-white dark:bg-[#2b2b2b]">
        <div className="mb-6">
          <h2 className="text-lg font-black tracking-tight">{patient.firstName} {patient.lastName}</h2>
          <span className="text-[10px] font-black uppercase text-red-500 animate-pulse tracking-widest">Active Encounter</span>
        </div>

        <div className="flex-1 space-y-1">
          {steps.map(s => (
            <button key={s.num} onClick={() => setStep(s.num)} className={`w-full flex items-center gap-4 p-3 rounded-sm text-left text-xs font-bold border transition-all ${step === s.num ? 'bg-blue-600 text-white border-blue-700 shadow-lg' : 'bg-transparent text-slate-500 border-transparent hover:bg-slate-100 dark:hover:bg-white/5'}`}>
              <s.icon size={16} /> {s.label}
            </button>
          ))}
        </div>

        <div className="pt-6 border-t dark:border-slate-800 space-y-2">
          <button onClick={onCancel} className="w-full py-3 bg-red-50 dark:bg-red-900/10 text-red-600 font-black text-[10px] uppercase border border-red-100 dark:border-red-900/30 rounded-sm">Abort Session</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 relative">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
            <header className="flex justify-between items-center border-b pb-4 dark:border-slate-800">
              <h1 className="text-2xl font-black uppercase tracking-widest text-slate-400">Step {step}: <span className="text-slate-900 dark:text-white">{steps[step - 1].label}</span></h1>

              {(step >= 3) && (
                <div className="flex gap-2">
                  <button onClick={() => setSideTab(sideTab === 'plans' ? 'none' : 'plans')} className={`px-4 py-2 rounded-sm text-[10px] font-black uppercase flex items-center gap-2 border ${sideTab === 'plans' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 border-purple-200' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                    <FileCheck size={14} /> Plans
                  </button>
                  <button onClick={() => setSideTab(sideTab === 'labs' ? 'none' : 'labs')} className={`px-4 py-2 rounded-sm text-[10px] font-black uppercase flex items-center gap-2 border ${sideTab === 'labs' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 border-amber-200' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                    <Package size={14} /> Labs
                  </button>
                  <button onClick={() => setSideTab(sideTab === 'ledger' ? 'none' : 'ledger')} className={`px-4 py-2 rounded-sm text-[10px] font-black uppercase flex items-center gap-2 border ${sideTab === 'ledger' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 border-emerald-200' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                    <Wallet size={14} /> Ledger
                  </button>
                </div>
              )}
            </header>

            {step === 1 && (
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Medical History Review</h3>
                  <textarea placeholder="Medical Alert Review..." value={encounter.medicalHistory} onChange={e => setEncounter({ ...encounter, medicalHistory: e.target.value })} className="w-full h-48 win-card p-6 text-sm font-medium focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Dental History & Complaints</h3>
                  <textarea placeholder="Subjective Dental History..." value={encounter.dentalHistory} onChange={e => setEncounter({ ...encounter, dentalHistory: e.target.value })} className="w-full h-48 win-card p-6 text-sm font-medium focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <Odontogram patientId={patient.id} />
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Examination Notes</h3>
                  <textarea placeholder="Clinical Examination Findings..." value={encounter.clinicalExamination} onChange={e => setEncounter({ ...encounter, clinicalExamination: e.target.value })} className="w-full h-40 win-card p-6 text-sm font-medium" />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-12 gap-8">
                <div className={`${sideTab !== 'none' ? 'col-span-8' : 'col-span-12'} space-y-8`}>
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Clinical Diagnosis</h3>
                    <input
                      value={encounter.diagnosis}
                      onChange={e => setEncounter({ ...encounter, diagnosis: e.target.value })}
                      placeholder="Enter primary clinical diagnosis (e.g. Chronic Apical Periodontitis #14)..."
                      className="w-full p-4 win-card border-blue-200 focus:ring-1 focus:ring-blue-500 font-bold text-sm bg-blue-50/20"
                    />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Quick Procedure Macros</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {PROCEDURE_MACROS.map(m => (
                        <button key={m.id} onClick={() => applyMacro(m)} className="p-4 win-card text-left hover:border-blue-500 group transition-all flex items-center justify-between">
                          <div>
                            <p className="font-black text-sm uppercase tracking-tight">{m.labelEn}</p>
                            <p className="text-[9px] font-mono text-slate-400 mt-1">{m.code}</p>
                          </div>
                          <span className="font-mono font-black text-emerald-600">${m.price}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Custom Treatment & Pricing Generator</h3>
                    <div className="win-card p-6 flex flex-col md:flex-row gap-4 items-end bg-slate-50 dark:bg-white/5">
                      <div className="flex-1 space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-400">Procedure Description</label>
                        <input
                          value={customProc.label}
                          onChange={e => setCustomProc({ ...customProc, label: e.target.value })}
                          placeholder="Enter treatment description..."
                          className="w-full p-3 text-sm font-bold win-card border-slate-200 dark:border-slate-800"
                        />
                      </div>
                      <div className="w-32 space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-400">Price ($)</label>
                        <input
                          type="number"
                          value={customProc.price}
                          onChange={e => setCustomProc({ ...customProc, price: e.target.value })}
                          placeholder="0.00"
                          className="w-full p-3 text-sm font-bold win-card border-slate-200 dark:border-slate-800"
                        />
                      </div>
                      <button
                        onClick={addCustomProcedure}
                        className="px-6 py-3 bg-[#0078d4] text-white font-black text-xs uppercase tracking-widest rounded-sm shadow-lg hover:brightness-110"
                      >
                        Add Procedure
                      </button>
                    </div>
                  </div>

                  <div className="win-card p-6 bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
                    <h3 className="text-xs font-black uppercase text-blue-600 mb-4 flex items-center gap-2"><Activity size={14} /> Current Session Procedures</h3>
                    <div className="space-y-2">
                      {selectedProcedures.length === 0 && <p className="text-xs text-slate-400 italic">No procedures added yet.</p>}
                      {selectedProcedures.map((p, i) => (
                        <div key={p.id} className="flex justify-between items-center text-xs font-bold border-b border-blue-100 dark:border-blue-900/30 pb-2 group">
                          <div className="flex-1">
                            <span>{p.label}</span>
                            <span className="text-[9px] text-slate-400 ml-2 font-mono">{p.code}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-mono">${p.price}</span>
                            <button onClick={() => removeProcedure(p.id)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      ))}
                      <div className="pt-4 flex justify-between font-black text-lg text-blue-900 dark:text-blue-400 border-t border-blue-200 dark:border-blue-800 mt-4">
                        <span>Total Estimate</span>
                        <span>${selectedProcedures.reduce((a, b) => a + b.price, 0)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="win-card p-8 space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 border-b pb-2">Clinical Findings Summary</h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-black uppercase text-blue-600">Diagnosis</p>
                        <p className="text-sm font-bold mt-1">{encounter.diagnosis || 'No specific diagnosis recorded'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-blue-600">Examination Notes</p>
                        <p className="text-sm text-slate-500 italic mt-1">{encounter.clinicalExamination || 'No notes'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="win-card p-8 space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 border-b pb-2">Procedures Logged</h3>
                    <div className="space-y-2">
                      {selectedProcedures.map(p => (
                        <div key={p.id} className="flex justify-between items-center text-xs">
                          <span className="font-bold">{p.label} <span className="text-[10px] text-slate-400">({p.code})</span></span>
                          <span className="font-mono font-black">${p.price}</span>
                        </div>
                      ))}
                      <div className="pt-4 border-t flex justify-between items-center font-black text-emerald-600">
                        <span>Total Session Value</span>
                        <span>${selectedProcedures.reduce((a, b) => a + b.price, 0)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="win-card p-8 border-l-4 border-l-amber-500">
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4">
                    <Package size={16} /> Labwork Required?
                  </h3>
                  {labRequest ? (
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded flex items-center justify-between border border-amber-200 dark:border-amber-800">
                      <div>
                        <p className="font-black text-sm text-amber-700 dark:text-amber-400 uppercase">{labRequest.itemType}: {labRequest.item}</p>
                        <p className="text-xs text-amber-600">Due: {labRequest.dueDate} at {labRequest.labName}</p>
                      </div>
                      <button onClick={() => setLabRequest(null)} className="text-amber-600"><X size={20} /></button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No lab cases created for this session. Add one in the next step if needed.</p>
                  )}
                </div>

                <div className="flex justify-end gap-4">
                  <button onClick={() => setStep(3)} className="px-6 py-3 border border-slate-200 text-slate-500 text-[10px] font-black uppercase rounded-sm hover:bg-slate-100">Back to Treatment</button>
                  <button onClick={() => setStep(5)} className="px-10 py-3 bg-[#0078d4] text-white text-[10px] font-black uppercase rounded-sm shadow-xl hover:brightness-110">Proceed to Checkout</button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left: Financial Summary */}
                <div className="space-y-6">
                  <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2"><DollarSign size={14} /> Invoice Preview</h3>
                  <div className="win-card rounded-sm overflow-hidden bg-white dark:bg-[#1e1e1e] shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800 border-b dark:border-slate-700 font-bold text-slate-500">
                        <tr>
                          <th className="p-4">Code</th>
                          <th className="p-4">Procedure</th>
                          <th className="p-4 text-right">Fee</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y dark:divide-slate-800">
                        {selectedProcedures.map((p, i) => (
                          <tr key={i}>
                            <td className="p-4 font-mono text-slate-400">{p.code}</td>
                            <td className="p-4 font-medium">{p.label}</td>
                            <td className="p-4 text-right font-mono">${p.price}</td>
                          </tr>
                        ))}
                        {selectedProcedures.length === 0 && (
                          <tr><td colSpan={3} className="p-8 text-center text-slate-400 italic font-bold">No procedures logged for this session.</td></tr>
                        )}
                      </tbody>
                      <tfoot className="bg-slate-50 dark:bg-slate-800 font-black border-t dark:border-slate-700">
                        <tr>
                          <td colSpan={2} className="p-4 text-right uppercase text-slate-500">Total Due</td>
                          <td className="p-4 text-right text-emerald-600 text-lg">${selectedProcedures.reduce((a, b) => a + b.price, 0)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Right: Lab & Finalize */}
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2"><Package size={14} /> Lab Requisition (Optional)</h3>
                    <div className="win-card p-6">
                      {labRequest ? (
                        <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded border border-emerald-200 dark:border-emerald-800">
                          <div>
                            <p className="font-black text-sm text-emerald-700 dark:text-emerald-400 capitalize">{labRequest.itemType}: {labRequest.item}</p>
                            <p className="text-xs text-emerald-600 dark:text-emerald-500">{labRequest.labName} • Due: {labRequest.dueDate}</p>
                          </div>
                          <button onClick={() => setLabRequest(null)} className="text-emerald-600 dark:text-emerald-400"><X size={18} /></button>
                        </div>
                      ) : (
                        <LabRequisitionForm
                          patient={patient}
                          onSave={(newCase) => setLabRequest(newCase)}
                          onCancel={() => { }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-sm">
                    <h3 className="text-xs font-black uppercase text-blue-600 mb-4 flex items-center gap-2"><AlertCircle size={14} /> Session Conclusion</h3>
                    <p className="text-[11px] text-slate-500 mb-6 leading-relaxed">
                      By finalizing, you confirm all chart notes are accurate. Financial ledger will be updated and invoice generated immediately.
                    </p>
                    <button onClick={handleComplete} className="w-full py-4 bg-[#0078d4] text-white font-black text-sm uppercase tracking-widest rounded-sm shadow-xl flex items-center justify-center gap-3 hover:bg-[#005a9e] transition-all">
                      <CheckSquare size={18} /> Post Charges & Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Side Context Panel */}
        <AnimatePresence>
          {sideTab !== 'none' && (
            <motion.div
              initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 300, opacity: 0 }}
              className="absolute top-0 right-0 bottom-0 w-80 bg-white dark:bg-[#202020] border-l border-slate-200 dark:border-slate-800 shadow-2xl z-20 flex flex-col"
            >
              <div className="p-4 border-b dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-[#2b2b2b]">
                <h3 className="text-xs font-black uppercase tracking-widest">{sideTab === 'plans' ? 'Treatment Plans' : 'Patient Ledger'}</h3>
                <button onClick={() => setSideTab('none')}><X size={16} className="text-slate-400" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {sideTab === 'plans' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Available Plans</p>
                      <button
                        onClick={() => setShowPlanModal(true)}
                        className="text-[9px] font-black uppercase text-blue-600 flex items-center gap-1 hover:underline"
                      >
                        <Plus size={10} /> Create New
                      </button>
                    </div>
                    {activePlans.length === 0 && (
                      <div className="text-center py-8 bg-slate-50 dark:bg-white/5 rounded-sm border border-dashed border-slate-200 dark:border-slate-800">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">No active plans found</p>
                        <button
                          onClick={() => setShowPlanModal(true)}
                          className="mt-2 px-3 py-1.5 bg-blue-600 text-white text-[9px] font-black uppercase rounded-sm shadow-md"
                        >
                          Create One Now
                        </button>
                      </div>
                    )}
                    {activePlans.map(plan => (
                      <div key={plan.id} className="border border-purple-200 dark:border-purple-800 rounded-sm overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 border-b border-purple-100 dark:border-purple-800/50 flex justify-between items-center">
                          <p className="font-bold text-xs uppercase text-purple-700 dark:text-purple-300">{plan.name}</p>
                          <span className="text-[8px] font-black uppercase bg-purple-100 dark:bg-purple-900/40 px-1.5 py-0.5 rounded text-purple-600">{plan.status}</span>
                        </div>
                        <div className="p-2 space-y-1 bg-white dark:bg-slate-900">
                          {plan.phases.flatMap(ph => ph.procedures).filter(p => p.status !== 'completed').map(proc => (
                            <button
                              key={proc.id}
                              onClick={() => executePlannedProcedure(plan, proc)}
                              className="w-full text-left p-2.5 hover:bg-purple-50 dark:hover:bg-purple-900/10 rounded flex justify-between items-center group border border-transparent hover:border-purple-200 dark:hover:border-purple-800 transition-all"
                            >
                              <div>
                                <p className="text-[10px] font-black group-hover:text-purple-600 transition-colors uppercase">{proc.description}</p>
                                <p className="text-[8px] font-bold text-slate-400 mt-0.5 tracking-tighter">TOOTH #{proc.tooth} | {proc.code} | ${proc.cost}</p>
                              </div>
                              <Plus size={14} className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          ))}
                          {plan.phases.flatMap(ph => ph.procedures).filter(p => p.status !== 'completed').length === 0 && (
                            <p className="text-[9px] text-slate-400 italic p-2 text-center uppercase font-bold">All items completed</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {sideTab === 'labs' && (
                  <div className="space-y-4">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Patient Lab History</p>
                    {patientLabs.length === 0 && <p className="text-xs text-slate-400 text-center py-4">No lab history found.</p>}
                    {patientLabs.map(lab => (
                      <div key={lab.id} className="p-3 border rounded-sm bg-amber-50/50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/30">
                        <div className="flex justify-between mb-1">
                          <span className="text-[9px] font-black uppercase text-amber-600">{lab.status}</span>
                          <span className="text-[9px] font-mono text-slate-400">Due: {lab.dueDate}</span>
                        </div>
                        <p className="text-xs font-black uppercase truncate">{lab.item}</p>
                        <p className="text-[10px] text-slate-500 mt-1">{lab.labName}</p>
                      </div>
                    ))}
                  </div>
                )}
                {sideTab === 'ledger' && (
                  <div className="space-y-2">
                    {patientBilling.length === 0 && <p className="text-xs text-slate-400 text-center py-4">No billing history.</p>}
                    {patientBilling.map(rec => (
                      <div key={rec.id} className="p-3 border rounded-sm bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex justify-between mb-1">
                          <span className="text-[10px] font-bold uppercase">{rec.date}</span>
                          <span className={`text-[9px] font-black uppercase px-1.5 rounded ${rec.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>{rec.status}</span>
                        </div>
                        <p className="text-xs font-medium truncate">{rec.procedureName}</p>
                        <p className="text-xs font-mono font-black text-right mt-1">${rec.totalAmount}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showPlanModal && (
            <NewPlanModal
              patientId={patient.id}
              onClose={() => setShowPlanModal(false)}
              onSave={() => setActivePlans(DBService.getTreatmentPlans(patient.id))}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default EncounterWorkflow;
