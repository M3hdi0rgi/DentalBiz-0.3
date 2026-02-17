
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ShieldAlert, CheckCircle2, ArrowRight, ArrowLeft, Heart, Camera, FileSignature, Smile } from 'lucide-react';
import { DBService } from '../../services/db';
import { Patient, Language } from '../../types';
import SignaturePad from './SignaturePad';

const IntakeForm: React.FC = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Patient> & { chiefComplaint?: string, dentalHistoryNotes?: string }>({
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: 'Male',
    email: '',
    phone: '',
    address: '',
    medicalAlerts: [],
    chiefComplaint: '',
    dentalHistoryNotes: ''
  });
  const [signature, setSignature] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = () => {
    const newPatient: Patient = {
      id: `P-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      firstName: formData.firstName || 'New',
      lastName: formData.lastName || 'Patient',
      birthDate: formData.birthDate || '',
      gender: formData.gender || 'Male',
      email: formData.email || '',
      phone: formData.phone || '',
      address: formData.address || '',
      medicalAlerts: formData.medicalAlerts || [],
      odontogram: [],
      lastVisit: new Date().toISOString().split('T')[0],
      status: 'active',
      balance: 0
    };
    
    // Save patient
    DBService.savePatient(newPatient);
    
    // Log initial clinical note from intake
    if (formData.chiefComplaint || formData.dentalHistoryNotes) {
        DBService.addClinicalNote(newPatient.id, {
            date: new Date().toLocaleDateString(),
            provider: 'Intake Kiosk',
            note: `Initial Intake:\nChief Complaint: ${formData.chiefComplaint}\nDental History: ${formData.dentalHistoryNotes}`
        });
    }

    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-6 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="win-card p-12 max-w-md w-full rounded-sm">
          <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
            <CheckCircle2 size={56} />
          </div>
          <h1 className="text-3xl font-black mb-4 tracking-tight">Registration Secured</h1>
          <p className="text-slate-500 mb-8 font-medium">Your clinical record has been initialized. Please hand the tablet back to the front desk.</p>
          <button onClick={() => window.location.reload()} className="w-full py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl">Next Patient</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-200 p-6 flex items-center justify-center">
      <div className="max-w-xl w-full">
        <header className="mb-10 text-center">
          <div className="w-14 h-14 rounded-sm bg-[#0078d4] flex items-center justify-center shadow-2xl shadow-blue-500/40 mx-auto mb-6">
            <span className="font-black text-white text-2xl italic">N</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">Patient Gateway</h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-3">Practice Node: Primary Operatory</p>
        </header>

        <div className="mb-10 flex justify-between gap-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-700 ${step >= i ? 'bg-[#0078d4] shadow-[0_0_15px_rgba(0,120,212,0.6)]' : 'bg-slate-200 dark:bg-slate-800'}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1" 
              initial={{ x: 30, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              exit={{ x: -30, opacity: 0 }}
              className="win-card p-10 space-y-8 rounded-sm"
            >
              <h2 className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3 text-blue-600 dark:text-blue-400"><User size={18}/> Identity Details</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Legal First Name</label>
                  <input type="text" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold focus:border-blue-500/50 transition-all outline-none" placeholder="John" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Legal Last Name</label>
                  <input type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold focus:border-blue-500/50 transition-all outline-none" placeholder="Doe" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Assigned Gender</label>
                <div className="flex gap-2">
                   {['Male', 'Female', 'Other'].map(g => (
                     <button 
                      key={g}
                      type="button"
                      onClick={() => setFormData({...formData, gender: g})}
                      className={`flex-1 py-3 rounded-sm text-[10px] font-black uppercase tracking-widest border transition-all ${formData.gender === g ? 'bg-[#0078d4] border-[#0078d4] text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'}`}
                     >
                       {g}
                     </button>
                   ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Date of Birth</label>
                <input type="date" value={formData.birthDate} onChange={(e) => setFormData({...formData, birthDate: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold focus:border-blue-500/50 transition-all outline-none" />
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={handleNext} className="flex-1 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3">Continue <ArrowRight size={18}/></button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2" 
              initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
              className="win-card p-10 space-y-8 rounded-sm"
            >
              <h2 className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3 text-red-500"><Heart size={18}/> Clinical Risks</h2>
              <div className="grid grid-cols-1 gap-3">
                {['Diabetes', 'Heart Condition', 'High Blood Pressure', 'Penicillin Allergy', 'Latex Allergy', 'Blood Thinners'].map(item => (
                  <label key={item} className={`flex items-center justify-between p-4 rounded-sm border transition-all cursor-pointer ${formData.medicalAlerts?.includes(item) ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}>
                    <span className="text-xs font-bold">{item}</span>
                    <input 
                      type="checkbox"
                      checked={formData.medicalAlerts?.includes(item)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-red-500 focus:ring-red-500" 
                      onChange={(e) => {
                        const nextAlerts = e.target.checked 
                          ? [...(formData.medicalAlerts || []), item]
                          : (formData.medicalAlerts || []).filter(a => a !== item);
                        setFormData({...formData, medicalAlerts: nextAlerts});
                      }}
                    />
                  </label>
                ))}
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={handleBack} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm font-black text-xs uppercase tracking-widest text-slate-500">Back</button>
                <button onClick={handleNext} className="flex-1 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3">Continue <ArrowRight size={18}/></button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3" 
              initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
              className="win-card p-10 space-y-8 rounded-sm"
            >
              <h2 className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3 text-purple-600 dark:text-purple-400"><Smile size={18}/> Dental History</h2>
              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Chief Complaint (Why are you here?)</label>
                    <textarea 
                        value={formData.chiefComplaint}
                        onChange={e => setFormData({...formData, chiefComplaint: e.target.value})}
                        className="w-full h-24 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 text-sm font-medium focus:border-purple-500/50 transition-all outline-none"
                        placeholder="e.g. I have sensitivity in my upper right tooth when I drink cold water."
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Dental History Notes</label>
                    <textarea 
                        value={formData.dentalHistoryNotes}
                        onChange={e => setFormData({...formData, dentalHistoryNotes: e.target.value})}
                        className="w-full h-24 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 text-sm font-medium focus:border-purple-500/50 transition-all outline-none"
                        placeholder="e.g. Last cleaning was 6 months ago. I have anxiety about needles."
                    />
                 </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={handleBack} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm font-black text-xs uppercase tracking-widest text-slate-500">Back</button>
                <button onClick={handleNext} className="flex-1 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3">Continue <ArrowRight size={18}/></button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4" 
              initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
              className="win-card p-10 space-y-8 rounded-sm"
            >
              <h2 className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3 text-indigo-600 dark:text-indigo-400"><FileSignature size={18}/> HIPAA Consent</h2>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                I authorize NexusBiz Dental to maintain my clinical records electronically. I acknowledge receipt of the privacy policy and consent to diagnostic charting for my initial evaluation.
              </p>
              <SignaturePad onSave={setSignature} />
              <div className="flex gap-4 pt-4">
                <button onClick={handleBack} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm font-black text-xs uppercase tracking-widest text-slate-500">Back</button>
                <button 
                  disabled={!signature}
                  onClick={handleNext} 
                  className="flex-1 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  Confirm Signature <ArrowRight size={18}/>
                </button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div 
              key="step5" 
              initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
              className="win-card p-10 space-y-8 rounded-sm"
            >
              <h2 className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3 text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={18}/> Final Contact</h2>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Mobile Contact</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold focus:border-blue-500/50 transition-all outline-none" placeholder="+1 (555) 000-0000" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Email Address</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold focus:border-blue-500/50 transition-all outline-none" placeholder="patient@example.com" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Mailing Address</label>
                <input type="text" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold focus:border-blue-500/50 transition-all outline-none" placeholder="123 Main St, City, State" />
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={handleBack} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm font-black text-xs uppercase tracking-widest text-slate-500">Back</button>
                <button onClick={handleSubmit} className="flex-1 py-4 bg-emerald-600 text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-2xl">Submit Final Record</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-12 text-center text-[9px] text-slate-400 font-black uppercase tracking-[0.5em]">
          End-to-End Encryption Active • HIPAA Node
        </footer>
      </div>
    </div>
  );
};

export default IntakeForm;
