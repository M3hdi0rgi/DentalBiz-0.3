import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Armchair, User, Clock, ChevronRight, CheckCircle, Calendar, ArrowDownCircle } from 'lucide-react';
import { DBService } from '../../services/db';
import { Appointment, Patient, Service, ClinicalEncounter, BillingRecord } from '../../types';
import EncounterWorkflow from '../Patients/EncounterWorkflow';
import { useToast } from '../UI/ToastProvider';
import { useLanguage } from '../../hooks/useLanguage';
import { motion, AnimatePresence } from 'framer-motion';
import GlareHover from '../UI/Animations/GlareHover';

const Chairside: React.FC = () => {
  const [inChair, setInChair] = useState<(Appointment & { patient?: Patient })[]>([]);
  const [waitingRoom, setWaitingRoom] = useState<(Appointment & { patient?: Patient })[]>([]);
  const [activeEncounter, setActiveEncounter] = useState<Appointment & { patient?: Patient } | null>(null);

  // Store context for post-op actions (Patient ID, Doctor ID)
  const [postOpContext, setPostOpContext] = useState<{ patientName: string, patientId: string, doctorId: string } | null>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const refreshChairside = () => {
    const allApts = DBService.getAppointments();

    // Active in Chair
    const active = allApts.filter(a => a.status === 'IN_CHAIR');
    setInChair(active.map(a => ({ ...a, patient: DBService.getPatientById(a.patientId) })));

    // Waiting Room (Arrived but not in chair)
    const waiting = allApts.filter(a => a.status === 'ARRIVED');
    setWaitingRoom(waiting.map(a => ({ ...a, patient: DBService.getPatientById(a.patientId) })));
  };

  useEffect(() => {
    refreshChairside();
    const interval = setInterval(refreshChairside, 3000);
    return () => clearInterval(interval);
  }, []);

  const pullToChair = (apt: Appointment) => {
    DBService.updateAppointmentStatus(apt.id, 'IN_CHAIR');
    refreshChairside();
    showToast(`${apt.patientName} moved to Operatory.`, 'success');
  };

  const handleCheckout = (apt: Appointment, patient: Patient, billingTotal: number, procedures?: any[], labRequest?: any) => {
    // 1. Log to journal
    DBService.addClinicalNote(patient.id, {
      date: new Date().toISOString().split('T')[0],
      provider: apt.doctorId,
      note: `Chairside encounter completed. Odontogram updated. Total Billed: $${billingTotal}`
    });

    // 2. Generate Billing Records (Detailed Ledger)
    if (procedures && procedures.length > 0) {
      procedures.forEach(proc => {
        const insurancePortion = Number((proc.price * 0.8).toFixed(2));
        const patientPortion = Number((proc.price * 0.2).toFixed(2));

        const billing: BillingRecord = {
          id: `B-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
          appointmentId: apt.id,
          patientId: patient.id,
          patientName: `${patient.firstName} ${patient.lastName}`,
          procedureName: proc.label,
          date: new Date().toISOString().split('T')[0],
          totalAmount: proc.price,
          insurancePortion: insurancePortion,
          patientPortion: patientPortion,
          paidAmount: 0,
          status: 'pending',
          dueDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        };
        DBService.saveBillingRecord(billing);
      });
    } else if (billingTotal > 0) {
      // Fallback for single total if no detailed list (shouldn't happen with new workflow)
      const insurancePortion = Number((billingTotal * 0.8).toFixed(2));
      const patientPortion = Number((billingTotal * 0.2).toFixed(2));

      const billing: BillingRecord = {
        id: `B-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        appointmentId: apt.id,
        patientId: patient.id,
        patientName: `${patient.firstName} ${patient.lastName}`,
        procedureName: 'Chairside Clinical Services',
        date: new Date().toISOString().split('T')[0],
        totalAmount: billingTotal,
        insurancePortion: insurancePortion,
        patientPortion: patientPortion,
        paidAmount: 0,
        status: 'pending',
        dueDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
      DBService.saveBillingRecord(billing);
    }

    // 3. Handle Lab Request
    if (labRequest) {
      DBService.saveLabCase({
        id: `LAB-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        patientName: `${patient.firstName} ${patient.lastName}`,
        patientId: patient.id,
        item: labRequest.item,
        itemType: 'other',
        labId: 'L-001', // Default mock ID
        labName: labRequest.lab,
        sentDate: new Date().toISOString().split('T')[0],
        dueDate: labRequest.date,
        status: 'sent',
        shade: 'N/A'
      });
    }

    // 4. Update status
    DBService.updateAppointmentStatus(apt.id, 'COMPLETED');

    // 5. Update patient last visit
    const updatedPatient = { ...patient, lastVisit: new Date().toISOString().split('T')[0] };
    DBService.savePatient(updatedPatient);

    showToast(`Session finalized for ${patient.firstName}.`, 'success');
    setActiveEncounter(null);
    // Store context for the modal
    setPostOpContext({
      patientName: `${patient.firstName} ${patient.lastName}`,
      patientId: patient.id,
      doctorId: apt.doctorId
    });
    refreshChairside();
  };

  if (activeEncounter && activeEncounter.patient) {
    return (
      <div className="h-full">
        <EncounterWorkflow
          patient={activeEncounter.patient}
          appointment={activeEncounter}
          onCancel={() => setActiveEncounter(null)}
          onComplete={(data) => {
            const encounterData: ClinicalEncounter = {
              id: `ENC-${Math.random().toString(36).substr(2, 9)}`,
              patientId: activeEncounter.patient!.id,
              status: 'completed',
              medicalHistory: data.medicalHistory,
              dentalHistory: data.dentalHistory,
              chiefComplaint: data.chiefComplaint,
              clinicalExamination: data.clinicalExamination,
              diagnosis: data.diagnosis,
              treatmentPlan: data.treatmentPlan,
              patientSignature: data.patientSignature,
              doctorSignature: data.doctorSignature,
              date: data.date,
              providerId: data.providerId
            };
            DBService.saveEncounter(encounterData);
            handleCheckout(activeEncounter, activeEncounter.patient!, data.billingTotal, data.procedures, data.labRequest);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in max-w-5xl mx-auto pb-20">
      <header className="medical-instrument-panel p-8 border-t-4 border-t-red-500 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-4 uppercase">
          <Armchair className="text-red-500" size={32} />
          Chairside Module
        </h1>
        <p className="text-slate-500 mt-2 font-black uppercase text-[10px] tracking-[0.4em]">Active clinical encounters and patient flow.</p>
      </header>

      {/* Waiting Room Section */}
      <section className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <Clock size={14} /> Waiting Room Queue ({waitingRoom.length})
        </h3>
        {waitingRoom.length === 0 ? (
          <div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-sm text-center">
            <p className="text-xs text-slate-400 font-bold uppercase">No patients currently waiting.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {waitingRoom.map(apt => (
              <div key={apt.id} className="medical-instrument-panel p-6 flex justify-between items-center bg-slate-50 dark:bg-[#202020] rounded-xl shadow-lg border-l-4 border-l-blue-500">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center font-bold">
                    {apt.patientName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-sm">{apt.patientName}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">{apt.type}</p>
                  </div>
                </div>
                <button
                  onClick={() => pullToChair(apt)}
                  className="px-6 py-3 bg-emerald-600 text-white rounded-lg text-[10px] font-black uppercase flex items-center gap-2 shadow-xl hover:brightness-110 transition-all"
                >
                  <ArrowDownCircle size={16} /> Pull to Chair
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Operatories */}
      <section className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <Armchair size={14} /> Active Operatories ({inChair.length})
        </h3>

        {inChair.length === 0 ? (
          <div className="text-center py-16 medical-instrument-panel rounded-xl shadow-xl">
            <Armchair size={48} className="mx-auto text-slate-300 mb-6" />
            <p className="font-black text-slate-500 uppercase tracking-widest">All operatories are clear.</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Pull a patient from the waiting list to begin.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inChair.map(apt => (
              <GlareHover key={apt.id} glareOpacity={0.15} borderRadius="4px">
                <button
                  onClick={() => setActiveEncounter(apt)}
                  className="w-full medical-instrument-panel p-8 text-left hover:border-blue-500 transition-all flex items-center justify-between border-l-4 border-l-red-500 shadow-2xl rounded-xl group"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 rounded-full bg-red-100 text-red-500 flex items-center justify-center animate-pulse">
                      <User size={24} />
                    </div>
                    <div>
                      <p className="font-black text-lg">{apt.patient?.firstName} {apt.patient?.lastName}</p>
                      <p className="text-xs text-slate-500 font-bold uppercase">{apt.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase text-slate-400">Session Started</p>
                      <p className="font-mono font-bold text-red-600">{new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <ChevronRight className="text-slate-400" size={16} />
                    </div>
                  </div>
                </button>
              </GlareHover>
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {postOpContext && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setPostOpContext(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md bg-white dark:bg-[#202020] border border-slate-200 dark:border-slate-800 rounded-sm shadow-2xl relative p-10 text-center">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">Session Closed</h3>
              <p className="text-sm text-slate-500 mt-2 font-medium">Record for {postOpContext.patientName} updated successfully.</p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => {
                    const ctx = postOpContext;
                    setPostOpContext(null);
                    navigate('/calendar', { state: { patientId: ctx.patientId, doctorId: ctx.doctorId } });
                  }}
                  className="flex-1 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2"
                >
                  <Calendar size={16} /> Schedule Next
                </button>
                <button onClick={() => setPostOpContext(null)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-sm font-black text-xs uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700">
                  Return to List
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chairside;
