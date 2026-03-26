import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Activity, Plus, X, Printer, CreditCard, Camera, FileText, LayoutList,
  Loader2, ClipboardList, CheckCircle2, Phone, Mail, Clock, ShieldCheck, AlertCircle, ShieldAlert,
  FileSignature, Ruler, ChevronRight, Zap, Wallet, XCircle, Share2, Smartphone, MessageCircle,
  FileCheck, ListChecks, DollarSign, MapPin, Edit3, MessageSquare, StickyNote, Calendar, Lock, Package
} from 'lucide-react';
import Odontogram from '../Odontogram/Odontogram';
import PerioCharting from '../Odontogram/PerioCharting';
import ImagingVault from '../Imaging/ImagingVault';
import PaymentWizard from '../Billing/PaymentWizard';
import { DBService, HistoryEvent } from '../../services/db';
import { generateWhatsAppLink } from '../../utils/phone';
import { Patient, BillingRecord, TreatmentPlan, PlannedProcedure, ToothStatus } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';
import { motion, AnimatePresence } from 'framer-motion';
import InsuranceVerification from '../Billing/InsuranceVerification';
import NewPlanModal from './NewPlanModal';
import EditPatientModal from './EditPatientModal';
import ReferralModal from './ReferralModal';
import WhatsAppButton from '../UI/WhatsAppButton';
import { useToast } from '../UI/ToastProvider';
import {
  ArrowIcon3D, ActivityIcon3D, PlusIcon3D, CloseIcon3D,
  ReportsIcon3D, CommsIcon3D, WarningIcon3D, CheckIcon3D,
  EditIcon3D, CalendarIcon3D, SearchIcon3D, FileIcon3D, SaveIcon3D,
  WaitListIcon3D, AnalyticsIcon3D, SettingsIcon3D
} from '../UI/Icons3D';
import GlareHover from '../UI/Animations/GlareHover';
import { cn } from '../../lib/utils';

const PatientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentLang } = useLanguage();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'odontogram' | 'perio' | 'history' | 'billing' | 'imaging' | 'plans' | 'labwork'>('odontogram');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePaymentInvoice, setActivePaymentInvoice] = useState<BillingRecord | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showInsuranceModal, setShowInsuranceModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [newAlert, setNewAlert] = useState('');
  const [showPaymentsHistory, setShowPaymentsHistory] = useState(false);

  const refreshPatient = () => {
    if (!id) return;
    const data = DBService.getPatientById(id);
    if (data) setPatient(data);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    refreshPatient();

    // Auto-sync for patient detail
    const unsubscribe = DBService.onChange((event) => {
      // Refresh on many types of updates that affect patient detail
      if (['PATIENTS_UPDATED', 'BILLING_UPDATED', 'ENCOUNTERS_UPDATED', 'LAB_CASES_UPDATED'].includes(event)) {
        refreshPatient();
      }
    });

    const timer = setTimeout(() => setLoading(false), 400);
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [id]);

  const historyEntries = useMemo(() => id ? DBService.getClinicalHistory(id) : [], [id, patient]);
  const billingRecords = useMemo(() => id ? DBService.getBillingRecords().filter(r => r.patientId === id) : [], [id, patient]);
  const transactions = useMemo(() => id ? DBService.getTransactions().filter(t => t.patientId === id) : [], [id, patient]);
  const treatmentPlans = useMemo(() => id ? DBService.getTreatmentPlans(id) : [], [id, patient]);
  const labs = useMemo(() => id ? DBService.getLabCases().filter(l => l.patientId === id) : [], [id, patient]);

  const toggleAlert = (alert: string) => {
    if (!patient) return;
    const current = [...patient.medicalAlerts];
    const index = current.indexOf(alert);
    if (index >= 0) current.splice(index, 1); else current.push(alert);
    DBService.updateMedicalAlerts(patient.id, current);
  };

  const handleAddCustomAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAlert.trim() && patient) {
      toggleAlert(newAlert.trim());
      setNewAlert('');
    }
  };

  const handleAddNote = () => {
    if (!patient || !newNote.trim()) return;
    DBService.addClinicalNote(patient.id, {
      date: new Date().toISOString().split('T')[0],
      provider: 'Manual Entry', // In a real app, get current user
      note: newNote
    });
    setNewNote('');
    setShowNoteModal(false);
    showToast("Clinical note added to timeline.", "success");
  };

  const handleBookAppointment = () => {
    if (patient) {
      navigate('/calendar', { state: { patientId: patient.id } });
    }
  };

  const executeProcedureBilling = (plan: TreatmentPlan, proc: PlannedProcedure) => {
    // Create bill
    const billing: BillingRecord = {
      id: `B-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      appointmentId: 'PLAN-EXEC',
      patientId: patient!.id,
      patientName: `${patient!.firstName} ${patient!.lastName}`,
      procedureName: proc.description,
      date: new Date().toISOString().split('T')[0],
      totalAmount: proc.cost,
      insurancePortion: proc.cost * 0.8,
      patientPortion: proc.cost * 0.2,
      paidAmount: 0,
      status: 'pending',
      dueDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    DBService.saveBillingRecord(billing);

    // Update plan status
    const updatedPlan = { ...plan };
    updatedPlan.phases.forEach(ph => {
      ph.procedures.forEach(p => {
        if (p.id === proc.id) p.status = 'completed';
      });
    });
    DBService.saveTreatmentPlan(patient!.id, updatedPlan);

    refreshPatient();
    showToast("Procedure billed and marked complete.", "success");
  };

  const isNoteLocked = (dateStr: string) => {
    const noteDate = new Date(dateStr);
    const now = new Date();
    // Lock if older than 24 hours
    return (now.getTime() - noteDate.getTime()) > (24 * 60 * 60 * 1000);
  };

  const handlePrint = (type: string, data: any) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      showToast("Popup blocked during printing", "error");
      return;
    }

    const style = `
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #333; max-width: 800px; mx-auto: 0; }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #000; padding-bottom: 20px; }
        .logo { font-size: 24px; font-weight: 900; text-transform: uppercase; letter-spacing: 2px; }
        .meta { display: flex; justify-content: space-between; margin-bottom: 40px; border: 1px solid #eee; padding: 20px; border-radius: 4px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th { background: #f9f9f9; text-transform: uppercase; font-size: 10px; letter-spacing: 1px; padding: 10px; text-align: left; }
        td { border-bottom: 1px solid #eee; padding: 10px; font-size: 12px; }
        .total { text-align: right; font-weight: 900; font-size: 16px; margin-top: 20px; }
        .footer { margin-top: 60px; text-align: center; font-size: 10px; color: #888; border-top: 1px solid #eee; padding-top: 20px; }
      </style>
    `;

    const content = `
      <html>
        <head><title>NexusBiz Print</title>${style}</head>
        <body>
            <div class="header">
                <div class="logo">Nexus Dental Maroc</div>
                <p>150 Boulevard d'Anfa, Casablanca • +212 522-998877</p>
            </div>
            <h2 style="text-transform: uppercase; font-weight: 900; margin-bottom: 20px;">${type}</h2>
            
            <div class="meta">
                <div>
                    <strong style="display:block; font-size:10px; text-transform:uppercase; color:#888;">Patient</strong>
                    ${patient?.firstName} ${patient?.lastName}<br/>
                    <small>PAT-${patient?.id}</small>
                </div>
                <div style="text-align:right">
                    <strong style="display:block; font-size:10px; text-transform:uppercase; color:#888;">Date</strong>
                    ${new Date().toLocaleDateString()}<br/>
                    <small>${new Date().toLocaleTimeString()}</small>
                </div>
            </div>

            ${type === 'statement' ? `
                <table>
                    <thead><tr><th>Date</th><th>Item</th><th style="text-align:right">Amount</th></tr></thead>
                    <tbody>
                        ${data.billingRecords.map((r: any) => `
                            <tr>
                                <td>${r.date}</td>
                                <td>${r.procedureName}<br/><small style="color:#888">INV-${r.id}</small></td>
                                <td style="text-align:right">${r.totalAmount.toFixed(2)} DH</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <div class="total">Total Balance: ${data.billingRecords.reduce((acc: any, r: any) => acc + (r.totalAmount - r.paidAmount), 0).toFixed(2)} DH</div>
            ` : type === 'invoice' ? `
                <table>
                    <thead><tr><th>Description</th><th style="text-align:right">Values</th></tr></thead>
                    <tbody>
                        <tr><td>Procedure</td><td style="text-align:right">${data.procedureName}</td></tr>
                        <tr><td>Date of Service</td><td style="text-align:right">${data.date}</td></tr>
                        <tr><td>Invoice #</td><td style="text-align:right">${data.id}</td></tr>
                        <tr><td><strong>Total cost</strong></td><td style="text-align:right"><strong>${data.totalAmount.toFixed(2)} DH</strong></td></tr>
                        <tr><td>Insurance Portion</td><td style="text-align:right">${data.insurancePortion.toFixed(2)} DH</td></tr>
                        <tr><td>Patient Portion</td><td style="text-align:right">${data.patientPortion.toFixed(2)} DH</td></tr>
                        <tr><td>Paid To Date</td><td style="text-align:right">${data.paidAmount.toFixed(2)} DH</td></tr>
                    </tbody>
                </table>
                <div class="total">Outstanding: ${(data.totalAmount - data.paidAmount).toFixed(2)} DH</div>
            ` : `
                <table>
                   <thead><tr><th>Receipt Details</th><th style="text-align:right">Value</th></tr></thead>
                   <tbody>
                      <tr><td>Transaction ID</td><td style="text-align:right">${data.id}</td></tr>
                      <tr><td>Method</td><td style="text-align:right">${data.method.toUpperCase()}</td></tr>
                      <tr><td>Reference</td><td style="text-align:right">${data.reference || 'N/A'}</td></tr>
                   </tbody>
                </table>
                <div class="total">Amount Paid: ${data.amount.toFixed(2)} DH</div>
            `}

            <div class="footer">
                <p>Generated by NexusBiz Dental Edition • Professional Practice Management</p>
            </div>
            <script>setTimeout(() => window.print(), 500);</script>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-full space-y-4">
      <Loader2 className="animate-spin text-primary" size={40} />
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Retrieving Clinical Repository...</p>
    </div>
  );

  if (!patient) return <div className="p-10 text-center font-bold">Access Refused: Record Missing</div>;

  return (
    <div className="h-full w-full space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-20 px-4">
      {patient.medicalAlerts.length > 0 && (
        <div className="medical-instrument-panel border-red-500/20 bg-red-600 text-white px-8 py-5 flex items-center justify-between rounded-xl shadow-2xl border-l-8 border-l-red-900 animate-pulse w-full">
          <div className="flex items-center gap-6">
            <WarningIcon3D size={40} />
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Life-Safety Alert</h3>
              <p className="text-xl font-black uppercase">{patient.medicalAlerts.join(' • ')}</p>
            </div>
          </div>
          <button onClick={() => setShowAlertModal(true)} className="px-5 py-2 bg-white/20 rounded-md text-[10px] font-black uppercase hover:bg-white/30">Modify Protocol</button>
        </div>
      )}

      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 no-print medical-instrument-panel p-8 w-full shadow-2xl rounded-[2.5rem] border-t-4 border-t-primary relative overflow-hidden bg-white dark:bg-slate-900/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />

        <div className="flex items-center gap-8 relative z-10">
          <button onClick={() => navigate('/patients')} className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-primary hover:text-white transition-all border border-slate-200 dark:border-slate-700 shadow-inner group">
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          </button>

          <div>
            <div className="flex items-center gap-4">
              <h1 className="text-4xl font-black tracking-tight uppercase text-slate-900 dark:text-white leading-none">{patient.firstName} {patient.lastName}</h1>
              <div className={cn(
                "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                patient.status === 'active'
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  : "bg-slate-500/10 text-slate-500 border-slate-500/20"
              )}>
                {patient.status} Subject
              </div>
            </div>

            <div className="flex flex-wrap gap-6 mt-3 items-center">
              <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                <ShieldCheck size={14} className="text-primary" />
                UID: #RE-{patient.id}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{patient.gender}</div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">DOB: {patient.birthDate}</div>

              <div className="flex gap-4 border-l pl-6 border-slate-200 dark:border-slate-800 lg:ml-4">
                <div className="text-right">
                  <p className="text-[9px] uppercase text-slate-400 font-bold tracking-widest">Patient Due</p>
                  <p className={cn("text-lg font-black font-mono leading-none", patient.balance && patient.balance > 0 ? 'text-red-500' : 'text-emerald-500')}>
                    {patient.balance?.toLocaleString() || '0.00'} DH
                  </p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-[9px] uppercase text-slate-400 font-bold tracking-widest">Carrier Coverage</p>
                  <p className="text-lg font-black text-slate-700 dark:text-slate-300 font-mono leading-none">
                    {patient.insurance?.planName ? '100%' : 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 relative z-10">
          <div className="flex bg-white/50 dark:bg-slate-800/50 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            {[
              {
                icon: <MessageSquare size={16} />,
                onClick: () => {
                  const msg = `Hello ${patient.firstName}, this is a reminder from your dental clinic regarding your upcoming appointment.`;
                  window.open(generateWhatsAppLink(patient.phone, msg), '_blank');
                },
                color: "hover:bg-emerald-500 hover:text-white"
              },
              { icon: <StickyNote size={16} />, onClick: () => setShowNoteModal(true), color: "hover:bg-primary hover:text-white" },
              { icon: <Share2 size={16} />, onClick: () => setShowReferralModal(true), color: "hover:bg-blue-500 hover:text-white" },
              { icon: <Edit3 size={16} />, onClick: () => setShowEditModal(true), color: "hover:bg-amber-500 hover:text-white" }
            ].map((action, i) => (
              <button
                key={i}
                onClick={action.onClick}
                className={cn("p-2.5 rounded-xl transition-all text-slate-500", action.color)}
              >
                {action.icon}
              </button>
            ))}
          </div>
          <button
            onClick={handleBookAppointment}
            className="px-6 py-3 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-primary/30 flex items-center gap-3 hover:scale-105 transition-all"
          >
            <CalendarIcon3D size={18} /> Book Appointment
          </button>
        </div>
      </header>

      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-12 overflow-x-auto pb-px">
        {[
          { id: 'odontogram', icon: <ActivityIcon3D size={20} />, label: 'Map' },
          { id: 'history', icon: <WaitListIcon3D size={20} />, label: 'History' },
          { id: 'billing', icon: <AnalyticsIcon3D size={20} />, label: 'Ledger' },
          { id: 'plans', icon: <ReportsIcon3D size={20} />, label: 'Plans' },
          { id: 'labwork', icon: <WaitListIcon3D size={20} />, label: 'Labs' },
          { id: 'imaging', icon: <SettingsIcon3D size={20} />, label: 'Imaging' },
          { id: 'perio', icon: <PlusIcon3D size={20} />, label: 'Perio' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center gap-3 pb-5 text-[11px] font-black uppercase tracking-widest relative transition-all ${activeTab === tab.id ? 'text-primary' : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}>
            {tab.icon} {tab.label}
            {activeTab === tab.id && <motion.div layoutId="tabUnder" className="absolute bottom-0 inset-x-0 h-1 bg-primary" />}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-9 space-y-8">
          {activeTab === 'odontogram' && <Odontogram patientId={patient.id} />}
          {activeTab === 'plans' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center p-6 medical-instrument-panel mt-4">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-500">Treatment Planner</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Manage Phases & Insurance Estimations</p>
                </div>
                <button onClick={() => setShowPlanModal(true)} className="px-4 py-2 bg-primary text-white rounded-sm text-[10px] font-black uppercase flex items-center gap-2 hover:brightness-110 shadow-lg"><Plus size={14} /> New Treatment Plan</button>
              </div>
              {treatmentPlans.length === 0 ? (
                <div className="p-20 text-center medical-instrument-panel text-slate-400 font-bold uppercase text-xs flex flex-col items-center gap-4">
                  <FileCheck size={40} className="opacity-20" />
                  <span>No active treatment plans.</span>
                </div>
              ) : (
                <div className="space-y-8">
                  {treatmentPlans.map(plan => (
                    <div key={plan.id} className="medical-instrument-panel overflow-hidden border-l-4 border-l-primary shadow-xl">
                      <div className="p-6 bg-slate-50 dark:bg-[#252525] border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-sm bg-primary text-white flex items-center justify-center font-black text-lg shadow-md">{plan.name.charAt(0)}</div>
                          <div>
                            <h4 className="font-black text-lg">{plan.name}</h4>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Created: {new Date().toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex gap-6 text-right">
                          <div>
                            <p className="text-[9px] uppercase font-bold text-slate-400">Total</p>
                            <p className="font-black font-mono text-lg">{plan.totalCost.toLocaleString()} DH</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-slate-400">Est. Ins</p>
                            <p className="font-black font-mono text-lg text-slate-500">{(plan.totalCost * 0.8).toLocaleString()} DH</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-slate-400">Pat. Portion</p>
                            <p className="font-black font-mono text-lg text-emerald-600">{(plan.totalCost * 0.2).toLocaleString()} DH</p>
                          </div>
                          <button className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 rounded-sm text-[10px] font-black uppercase"><Printer size={14} /></button>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {plan.phases.map((phase, phi) => (
                          <div key={phi} className="p-6">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="px-2 py-1 bg-slate-900 text-white text-[9px] font-black uppercase rounded-sm tracking-widest">Phase {phi + 1}</div>
                              <h5 className="text-xs font-black uppercase text-slate-500 tracking-widest">{phase.name || 'Unspecified Phase'}</h5>
                            </div>
                            <table className="w-full text-left">
                              <thead className="text-[9px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                <tr>
                                  <th className="p-3 w-16">Tooth</th>
                                  <th className="p-3">Code / Description</th>
                                  <th className="p-3 text-right">Fee</th>
                                  <th className="p-3 text-right">Ins %</th>
                                  <th className="p-3 text-right">Pat. Due</th>
                                  <th className="p-3 text-right">Status</th>
                                  <th className="p-3 text-right">Action</th>
                                </tr>
                              </thead>
                              <tbody className="text-xs font-medium">
                                {phase.procedures.map(proc => {
                                  const insPerc = 80;
                                  const patDue = proc.cost * (1 - (insPerc / 100));
                                  return (
                                    <tr key={proc.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                      <td className="p-3 font-mono font-black text-slate-500">#{proc.tooth}</td>
                                      <td className="p-3">
                                        <p className="font-bold text-slate-900 dark:text-slate-200">{proc.description}</p>
                                        <p className="text-[9px] text-slate-400 font-mono">CDC-{Math.floor(Math.random() * 9000) + 1000}</p>
                                      </td>
                                      <td className="p-3 text-right font-mono text-slate-500">{proc.cost}</td>
                                      <td className="p-3 text-right font-mono text-slate-400">{insPerc}%</td>
                                      <td className="p-3 text-right font-mono font-black text-slate-900 dark:text-white">{patDue.toFixed(0)}</td>
                                      <td className="p-3 text-right font-bold uppercase text-[9px]">
                                        <span className={`px-2 py-1 rounded-sm ${proc.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-500'}`}>
                                          {proc.status}
                                        </span>
                                      </td>
                                      <td className="p-3 text-right">
                                        {proc.status !== 'completed' && (
                                          <button onClick={() => executeProcedureBilling(plan, proc)} className="px-3 py-1.5 bg-primary text-white hover:brightness-110 rounded-sm text-[9px] font-black uppercase shadow-sm transition-all transform hover:scale-105">Execute</button>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {activeTab === 'labwork' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Package className="text-amber-500" /> Lab Requisitions</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {labs.length === 0 && (
                  <div className="col-span-full py-20 win-card text-center border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <Package size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-400 font-bold uppercase text-[10px]">No active lab cases for this patient</p>
                  </div>
                )}
                {labs.map(lab => (
                  <div key={lab.id} className="win-card bg-white dark:bg-[#1e1e1e] flex flex-col border-l-4 border-l-amber-500">
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-2 py-1 rounded-sm text-[8px] font-black uppercase ${lab.status === 'production' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}>{lab.status}</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400">#{lab.id}</span>
                      </div>
                      <h4 className="font-black text-lg uppercase tracking-tight leading-none mb-1">
                        <span className="text-blue-500 mr-2">[{lab.itemType}]</span>
                        {lab.item}
                      </h4>
                      <p className="text-xs text-slate-500 font-bold uppercase">{lab.labName}</p>

                      <div className="mt-6 space-y-3">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400 font-bold uppercase">Sent Date</span>
                          <span className="font-mono font-bold">{lab.sentDate}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400 font-bold uppercase">Due Date</span>
                          <span className="font-mono font-black text-amber-600">{lab.dueDate}</span>
                        </div>
                        {lab.shade && (
                          <div className="flex justify-between text-[10px]">
                            <span className="text-slate-400 font-bold uppercase">Shade</span>
                            <span className="font-bold px-2 py-0.5 bg-white dark:bg-slate-800 rounded">{lab.shade}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-[#252525] border-t dark:border-slate-800 flex justify-end gap-2">
                      <button className="px-3 py-1.5 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800">Tracking</button>
                      <button className="px-3 py-1.5 text-[9px] font-black uppercase text-blue-600 hover:underline">Mark Delivered</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'billing' && (
            <div className="medical-instrument-panel h-full">
              <div className="p-6 bg-slate-50 dark:bg-[#2a2a2a] border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <h3 className="text-xs font-black uppercase text-slate-500">Financial Ledger</h3>
                  <div className="flex bg-slate-200 dark:bg-slate-800 rounded-sm p-1">
                    <button onClick={() => setShowPaymentsHistory(false)} className={`px-3 py-1 text-[9px] font-black uppercase rounded-sm transition-all ${!showPaymentsHistory ? 'bg-white dark:bg-slate-600 shadow-sm text-primary' : 'text-slate-400'}`}>Invoices</button>
                    <button onClick={() => setShowPaymentsHistory(true)} className={`px-3 py-1 text-[9px] font-black uppercase rounded-sm transition-all ${showPaymentsHistory ? 'bg-white dark:bg-slate-600 shadow-sm text-primary' : 'text-slate-400'}`}>Payments</button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 px-3 py-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-sm" onClick={() => handlePrint('statement', { billingRecords, transactions })}>
                    <Printer size={14} /> Full Statement
                  </button>
                </div>
              </div>

              {!showPaymentsHistory ? (
                // INVOICES TABLE
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-[#252525] text-[9px] font-black uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr><th className="p-4">Date</th><th className="p-4">Description</th><th className="p-4 text-right">Charges</th><th className="p-4 text-right">Credits</th><th className="p-4 text-right">Balance</th><th className="p-4 text-right">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs bg-white dark:bg-[#1e1e1e]">
                    {billingRecords.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="p-4 font-mono text-slate-500">{r.date}</td>
                        <td className="p-4">
                          <p className="font-bold uppercase text-slate-700 dark:text-slate-200">{r.procedureName}</p>
                          <p className="text-[9px] font-mono text-slate-400">INV-{r.id.split('-')[1]}</p>
                        </td>
                        <td className="p-4 text-right font-mono text-slate-900 dark:text-slate-200">{r.totalAmount.toFixed(2)}</td>
                        <td className="p-4 text-right font-mono text-emerald-600">
                          {r.paidAmount > 0 ? r.paidAmount.toFixed(2) : '-'}
                        </td>
                        <td className="p-4 text-right font-mono font-black">
                          {(r.totalAmount - r.paidAmount) > 0 ? (
                            <span className="text-red-600">{(r.totalAmount - r.paidAmount).toFixed(2)}</span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="p-4 text-right flex justify-end gap-2">
                          <button onClick={() => handlePrint('invoice', r)} className="group p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-sm transition-all" title="Print Invoice">
                            <ReportsIcon3D size={18} className="group-hover:scale-110 transition-transform" />
                          </button>
                          {r.status !== 'paid' && <button onClick={() => setActivePaymentInvoice(r)} className="px-3 py-1 bg-blue-600/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-sm text-[9px] font-black uppercase shadow-sm hover:bg-blue-50 transition-all">PAY</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                // PAYMENTS TABLE
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-[#252525] text-[9px] font-black uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr><th className="p-4">Date</th><th className="p-4">Reference</th><th className="p-4">Method</th><th className="p-4 text-right">Amount</th><th className="p-4 text-right">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs bg-white dark:bg-[#1e1e1e]">
                    {transactions.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="p-4 font-mono text-slate-500">{t.date}</td>
                        <td className="p-4">
                          <p className="font-bold uppercase text-slate-700 dark:text-slate-200">{t.reference || 'Payment'}</p>
                          <p className="text-[9px] font-mono text-slate-400">{t.id}</p>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-white dark:bg-slate-800 rounded-sm text-[10px] font-black uppercase text-slate-600 dark:text-slate-400">{t.method}</span>
                        </td>
                        <td className="p-4 text-right font-mono font-black text-emerald-600">{t.amount.toFixed(2)} DH</td>
                        <td className="p-4 text-right">
                          <button onClick={() => handlePrint('receipt', t)} className="px-3 py-1.5 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-sm text-[9px] font-black uppercase flex items-center gap-2 ml-auto">
                            <ReportsIcon3D size={16} /> Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr><td colSpan={5} className="p-10 text-center text-slate-400 font-bold uppercase text-xs">No payment recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              )}

              <div className="p-4 bg-slate-50 dark:bg-[#252525] border-t border-slate-100 dark:border-slate-800 flex justify-end gap-10">
                <div className="text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400">Total Billed</p>
                  <p className="text-lg font-mono font-black">{billingRecords.reduce((acc, r) => acc + r.totalAmount, 0).toFixed(2)} DH</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400">Total Paid</p>
                  <p className="text-lg font-mono font-black text-emerald-600">{billingRecords.reduce((acc, r) => acc + r.paidAmount, 0).toFixed(2)} DH</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400">Net Due</p>
                  <p className="text-lg font-mono font-black text-red-600">{billingRecords.reduce((acc, r) => acc + (r.totalAmount - r.paidAmount), 0).toFixed(2)} DH</p>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'history' && (
            <div className="win-card p-10 space-y-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5"><ClipboardList size={200} /></div>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-4">
                <h3 className="text-xs font-black uppercase text-slate-400">Integrated Clinical Timeline</h3>
                <button onClick={() => setShowNoteModal(true)} className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-sm text-[10px] font-black uppercase flex items-center gap-2">
                  <PlusIcon3D size={16} /> Add Quick Note
                </button>
              </div>
              <div className="space-y-6">
                {/* Timeline Line */}
                <div className="absolute left-9 top-20 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800"></div>
                {historyEntries.map((e, i) => {
                  const locked = isNoteLocked(e.date);
                  return (
                    <div key={i} className="relative pl-16 group">
                      {/* Timeline Dot */}
                      <div className={`absolute left-5 top-0 w-8 h-8 rounded-full border-4 border-white dark:border-[#1e1e1e] flex items-center justify-center shrink-0 z-10 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm shadow-sm transition-transform hover:scale-110`}>
                        {e.type === 'billing' && <AnalyticsIcon3D size={18} />}
                        {e.type === 'appointment' && <CalendarIcon3D size={18} />}
                        {e.type === 'note' && <FileIcon3D size={18} />}
                        {e.type === 'encounter' && <EditIcon3D size={18} />}
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-[#252525] border border-slate-200 dark:border-slate-800 rounded-sm hover:border-[#0078d4] transition-colors relative">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-[10px] font-black uppercase text-slate-900 dark:text-white">{e.title}</p>
                            <p className="text-[9px] font-bold uppercase text-slate-400">{e.date} • {e.type}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => { setNewNote(`Ref: ${e.title} (${e.date}) - \n`); setShowNoteModal(true); }} className="p-1.5 hover:scale-110 transition-transform" title="Annotate Event">
                              <EditIcon3D size={16} />
                            </button>
                            {locked && <WarningIcon3D size={14} className="mt-1" />}
                          </div>
                        </div>
                        <p className="text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-wrap">{e.description}</p>
                      </div>
                    </div>
                  )
                })}
                {historyEntries.length === 0 && (
                  <div className="text-center py-12 text-slate-400 font-bold uppercase text-xs">No historical events found.</div>
                )}
              </div>
            </div>
          )}
          {activeTab === 'perio' && <PerioCharting patientId={patient.id} />}
          {activeTab === 'imaging' && <ImagingVault patientId={patient.id} />}
        </div>

        <div className="xl:col-span-3 space-y-6">
          <div className="win-card p-6 text-center space-y-4">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${patient.firstName}`} className="w-24 h-24 mx-auto rounded-sm border-2 shadow-lg bg-white dark:bg-slate-800" />
            <button onClick={handleBookAppointment} className="w-full py-3 bg-primary text-white rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 hover:brightness-110">Book Appointment</button>
          </div>
          <div className="win-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-[10px] font-black uppercase text-slate-400">Identification</h4>
              <button onClick={() => setShowAlertModal(true)} className="text-[10px] font-black uppercase text-blue-600 hover:underline">Update History</button>
            </div>
            <div className="space-y-4 text-xs font-bold">
              <div className="flex justify-between items-center"><span className="text-slate-400">CNIC</span><span className="font-mono text-slate-700 dark:text-slate-200">{patient.cnic || 'N/A'}</span></div>
              <div className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-slate-400">Phone</span><span className="font-mono text-slate-700 dark:text-slate-200">{patient.phone}</span></div>
                <WhatsAppButton
                  phone={patient.phone}
                  patientName={patient.firstName}
                  size="sm"
                  className="w-full justify-center"
                />
              </div>
              <div className="flex justify-between items-center gap-2"><span className="text-slate-400">Email</span><span className="truncate flex-1 text-right text-slate-700 dark:text-slate-200">{patient.email}</span></div>
            </div>
          </div>
          <div className="win-card p-6 space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">Insurance</h4>
            {patient.insurance ? (
              <div className="space-y-2 text-center">
                <p className="font-black text-sm">{patient.insurance.provider}</p>
                <p className="text-xs font-mono text-slate-500">{patient.insurance.memberId}</p>
                {patient.insurance.lastVerified ? (
                  <div className="py-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-sm mt-2 flex items-center justify-center gap-2">
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    <span className="text-[9px] font-black text-emerald-600 uppercase">Verified {patient.insurance.lastVerified}</span>
                  </div>
                ) : (
                  <button onClick={() => setShowInsuranceModal(true)} className="w-full py-2 bg-white dark:bg-slate-800 text-xs font-bold uppercase rounded-sm mt-2 hover:bg-slate-200 dark:hover:bg-slate-700">Check Eligibility</button>
                )}
              </div>
            ) : (
              <p className="text-center text-xs text-slate-400 italic">No payer on file.</p>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activePaymentInvoice && (
          <PaymentWizard invoice={activePaymentInvoice} onClose={() => setActivePaymentInvoice(null)} onComplete={refreshPatient} />
        )}
        {showInsuranceModal && (
          <InsuranceVerification patient={patient} onClose={() => { setShowInsuranceModal(false); refreshPatient(); }} />
        )}
        {showPlanModal && (
          <NewPlanModal patientId={patient.id} onClose={() => setShowPlanModal(false)} onSave={refreshPatient} />
        )}
        {showEditModal && (
          <EditPatientModal patient={patient} onClose={() => setShowEditModal(false)} onSave={refreshPatient} />
        )}
        {showReferralModal && (
          <ReferralModal onClose={() => setShowReferralModal(false)} onGenerate={(spec, reason) => { console.log(spec, reason); showToast("Referral generated"); }} />
        )}
        {showNoteModal && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowNoteModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-md bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative p-8">
              <div className="flex justify-between items-center mb-6 border-b pb-4 dark:border-slate-800">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><StickyNote className="text-primary" /> Quick Clinical Note</h3>
                <button onClick={() => setShowNoteModal(false)} className="text-slate-400 hover:text-red-500"><X size={24} /></button>
              </div>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Enter clinical observations, phone call details, or ad-hoc updates..."
                className="w-full h-32 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 text-sm font-medium mb-6 focus:ring-1 focus:ring-primary outline-none resize-none"
              />
              <button onClick={handleAddNote} disabled={!newNote.trim()} className="w-full py-4 bg-primary text-white rounded-sm font-black text-[11px] uppercase tracking-widest shadow-xl disabled:opacity-50 hover:brightness-110">Save Note to Timeline</button>
            </motion.div>
          </div>
        )}
        {showAlertModal && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAlertModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-md bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative p-8">
              <div className="flex justify-between items-center mb-8 border-b pb-4 dark:border-slate-800">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><ShieldAlert className="text-red-600" /> Clinical Risks</h3>
                <button onClick={() => setShowAlertModal(false)} className="text-slate-400 hover:text-red-500"><X size={24} /></button>
              </div>
              <div className="grid grid-cols-1 gap-2 mb-6">
                {['Penicillin Allergy', 'Latex Allergy', 'Blood Thinners', 'Heart Condition', 'Diabetes', 'Hypertension'].map(alert => (
                  <button
                    key={alert}
                    onClick={() => toggleAlert(alert)}
                    className={`w-full p-4 rounded-sm border text-left flex justify-between items-center transition-all ${patient.medicalAlerts.includes(alert) ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'}`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">{alert}</span>
                    {patient.medicalAlerts.includes(alert) && <XCircle size={16} />}
                  </button>
                ))}
              </div>
              <form onSubmit={handleAddCustomAlert} className="flex gap-2">
                <input
                  value={newAlert}
                  onChange={(e) => setNewAlert(e.target.value)}
                  placeholder="Add custom alert..."
                  className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2 text-xs font-bold"
                />
                <button type="submit" className="px-4 bg-slate-900 dark:bg-slate-700 text-white rounded-sm font-black text-xs uppercase"><Plus size={14} /></button>
              </form>
              <button onClick={() => setShowAlertModal(false)} className="w-full mt-8 py-4 bg-primary text-white rounded-sm font-black text-[11px] uppercase tracking-widest shadow-xl hover:brightness-110">Update Subject Record</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PatientDetail;