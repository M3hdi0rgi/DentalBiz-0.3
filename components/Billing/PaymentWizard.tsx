
import React, { useState, useEffect } from 'react';
import {
   CreditCard, DollarSign, CheckCircle2, X,
   ArrowRight, Landmark, Receipt, Wallet,
   Calendar, ShieldCheck, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BillingRecord, Patient } from '../../types';
import { DBService } from '../../services/db';
import { InsuranceService } from '../../services/insurance';

interface PaymentWizardProps {
   invoice: BillingRecord;
   onClose: () => void;
   onComplete: () => void;
}

const PaymentWizard: React.FC<PaymentWizardProps> = ({ invoice, onClose, onComplete }) => {
   const [patient, setPatient] = useState<Patient | undefined>(undefined);
   const [amount, setAmount] = useState<number>(invoice.patientPortion - invoice.paidAmount);
   const [method, setMethod] = useState<'card' | 'cash' | 'check' | 'transfer'>('card');
   const [isProcessing, setIsProcessing] = useState(false);
   const [step, setStep] = useState(1);
   const [insuranceAlert, setInsuranceAlert] = useState<string | null>(null);

   useEffect(() => {
      const p = DBService.getPatientById(invoice.patientId);
      setPatient(p);

      // Intelligent Insurance Logic
      if (p && p.insurance) {
         InsuranceService.verifyEligibility(p).then(res => {
            if (res.eligible) {
               // If patient has met max, they pay 100%
               if (res.annualMaxRemaining <= 0) {
                  setInsuranceAlert("Patient has exceeded annual maximum. Full payment required.");
                  // In a real app, this would recalculate the split. Here we just warn.
               } else if (res.deductibleRemaining > 0) {
                  setInsuranceAlert(`Patient has $${res.deductibleRemaining} deductible remaining.`);
               }
            }
         });
      }
   }, [invoice.patientId]);

   const remaining = invoice.patientPortion - invoice.paidAmount;

   const handleProcess = async () => {
      setIsProcessing(true);
      // Simulate payment gateway handshake
      await new Promise(r => setTimeout(r, 1500));

      const updatedInvoice: BillingRecord = {
         ...invoice,
         paidAmount: invoice.paidAmount + amount,
         status: (invoice.paidAmount + amount) >= invoice.patientPortion ? 'paid' : 'partial'
      };

      DBService.saveBillingRecord(updatedInvoice);

      // Save Transaction Record
      DBService.saveTransaction({
         id: `TXN-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
         date: new Date().toISOString().split('T')[0],
         patientId: invoice.patientId,
         amount: amount,
         method: method,
         reference: `Payment for INV-${invoice.id.split('-')[1]}`,
         invoiceId: invoice.id
      });

      setIsProcessing(false);
      setStep(2);
   };

   return (
      <div className="fixed inset-0 z-[2500] flex items-center justify-center p-4">
         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
         <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-lg bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative overflow-hidden"
         >
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-[#2b2b2b]">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-sm bg-emerald-600 text-white flex items-center justify-center shadow-lg"><Wallet size={20} /></div>
                  <div><h3 className="text-lg font-bold tracking-tight">Post Payment</h3><p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Financial Reconciliation Engine</p></div>
               </div>
               <button onClick={onClose} className="text-slate-500 hover:text-red-500 transition-colors"><X size={24} /></button>
            </div>

            <div className="p-8">
               <AnimatePresence mode="wait">
                  {step === 1 ? (
                     <motion.div key="entry" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                        <div className="p-4 bg-accent dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-sm">
                           <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">Invoice Balance Due</p>
                           <p className="text-3xl font-black text-slate-900 dark:text-white">{remaining.toFixed(2)} DH</p>
                           <p className="text-[9px] font-bold text-slate-400 mt-2 uppercase tracking-tighter">Reference: #B-{invoice.id}</p>
                        </div>

                        {insuranceAlert && (
                           <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-sm flex gap-3 text-amber-700 dark:text-amber-400">
                              <AlertCircle size={16} className="shrink-0" />
                              <p className="text-xs font-bold">{insuranceAlert}</p>
                           </div>
                        )}

                        <div className="space-y-4">
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Payment Amount</label>
                              <div className="relative">
                                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">DH</span>
                                 <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-10 py-4 text-xl font-black focus:ring-1 focus:ring-primary outline-none"
                                 />
                              </div>
                           </div>

                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Settlement Method</label>
                              <div className="grid grid-cols-2 gap-2">
                                 {[
                                    { id: 'card', icon: CreditCard, label: 'Bank Card' },
                                    { id: 'cash', icon: DollarSign, label: 'Cash / Ledger' },
                                    { id: 'check', icon: Receipt, label: 'Personal Check' },
                                    { id: 'transfer', icon: Landmark, label: 'ACH / Wire' }
                                 ].map(item => (
                                    <button
                                       key={item.id}
                                       onClick={() => setMethod(item.id as any)}
                                       className={`flex items-center gap-3 p-3 border rounded-sm transition-all ${method === item.id ? 'bg-primary text-white border-primary shadow-lg' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 hover:border-primary/50'}`}
                                    >
                                       <item.icon size={16} />
                                       <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                                    </button>
                                 ))}
                              </div>
                           </div>
                        </div>

                        <button
                           onClick={handleProcess}
                           disabled={isProcessing || amount <= 0}
                           className="w-full py-4 bg-emerald-600 text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-600/20 hover:bg-emerald-500 transition-all flex items-center justify-center gap-3"
                        >
                           {isProcessing ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><DollarSign size={18} /></motion.div> : <CheckCircle2 size={18} />}
                           {isProcessing ? 'Authorizing Settlement...' : 'Finalize Payment'}
                        </button>
                     </motion.div>
                  ) : (
                     <motion.div key="success" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-6 space-y-6">
                        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-emerald-600/10">
                           <ShieldCheck size={40} />
                        </div>
                        <div>
                           <h4 className="text-2xl font-black tracking-tight">Ledger Synchronized</h4>
                           <p className="text-xs text-slate-500 mt-2 px-10">Payment of {amount.toFixed(2)} DH successfully posted to clinical record. A digital receipt has been queued.</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-[#2b2b2b] p-4 border-y border-slate-100 dark:border-slate-800 grid grid-cols-2 text-left">
                           <div><p className="text-[9px] font-black text-slate-400 uppercase">Auth Ref</p><p className="text-xs font-mono font-bold uppercase tracking-widest">TXN-{Math.random().toString(36).substr(2, 6)}</p></div>
                           <div className="text-right"><p className="text-[9px] font-black text-slate-400 uppercase">Method</p><p className="text-xs font-bold uppercase tracking-widest">{method}</p></div>
                        </div>
                        <button onClick={() => { onComplete(); onClose(); }} className="w-full py-4 bg-slate-900 dark:bg-slate-700 text-white rounded-sm font-black text-xs uppercase tracking-widest">Return to Profile</button>
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>
         </motion.div>
      </div>
   );
};

export default PaymentWizard;
