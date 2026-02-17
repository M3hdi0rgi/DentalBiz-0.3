
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Edit3, Save, ShieldCheck } from 'lucide-react';
import { Patient } from '../../types';
import { DBService } from '../../services/db';

interface EditPatientModalProps {
  patient: Patient;
  onClose: () => void;
  onSave: () => void;
}

const EditPatientModal: React.FC<EditPatientModalProps> = ({ patient, onClose, onSave }) => {
  const [formData, setFormData] = useState<Patient>(() => ({
    ...patient,
    insurance: patient.insurance || { provider: '', memberId: '', groupNumber: '' }
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    DBService.savePatient(formData);
    onSave();
    onClose();
  };

  const updateInsurance = (field: string, value: string) => {
    setFormData(prev => ({
        ...prev,
        insurance: {
            ...prev.insurance!,
            [field]: value
        }
    }));
  };

  return (
    <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-2xl bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative p-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-8 border-b pb-4 dark:border-slate-800">
          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Edit3 className="text-[#0078d4]"/> Update Master Record</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Demographics Section */}
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">Personal Demographics</h4>
            <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">First Name</label>
                    <input value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Last Name</label>
                    <input value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Date of Birth</label>
                    <input type="date" value={formData.birthDate} onChange={e => setFormData({...formData, birthDate: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Gender</label>
                    <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold">
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                    </select>
                </div>
            </div>
          </section>

          {/* Contact Section */}
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">Contact Matrix</h4>
            <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mobile Phone</label>
                    <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-mono" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Email Address</label>
                    <input value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" />
                </div>
                <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Home Address</label>
                    <input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" />
                </div>
            </div>
          </section>

          {/* Insurance Section */}
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2"><ShieldCheck size={14} /> Payer Information</h4>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Insurance Provider</label>
                    <input value={formData.insurance?.provider} onChange={e => updateInsurance('provider', e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold" placeholder="e.g. Delta Dental" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Member ID</label>
                        <input value={formData.insurance?.memberId} onChange={e => updateInsurance('memberId', e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-mono" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Number</label>
                        <input value={formData.insurance?.groupNumber} onChange={e => updateInsurance('groupNumber', e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-mono" />
                    </div>
                </div>
            </div>
          </section>
          
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
             <button type="submit" className="px-8 py-3 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-2 hover:bg-[#005a9e]">
               <Save size={16}/> Save Record
             </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditPatientModal;
