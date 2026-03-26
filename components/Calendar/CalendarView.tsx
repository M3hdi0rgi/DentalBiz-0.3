
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon, Filter,
  Trash2, LogIn, Armchair, CheckCircle, Zap, Clock, MoreVertical,
  MessageCircle, ShieldCheck, Edit3, Smartphone, User, AlertCircle, XCircle, RefreshCw, ClipboardList, Cloud
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { DBService } from '../../services/db';
import { AvailabilityManager } from '../../services/availabilityManager';
import { SchedulingOrchestrator } from '../../services/schedulingOrchestrator';
import { Appointment, Doctor, AppointmentStatus, Patient, Service, BillingRecord, Language } from '../../types';
import { WhatsAppService } from '../../services/whatsapp';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../UI/ToastProvider';
import BulkReschedule from './BulkReschedule';
import PatientSearchInput from './PatientSearchInput';
import AppointmentContextMenu from './AppointmentContextMenu';
import RescheduleModal from './RescheduleModal';
import {
  CalendarIcon3D, PlusIcon3D, RefreshIcon3D, CommsIcon3D,
  WarningIcon3D, CheckIcon3D, SearchIcon3D, ReportsIcon3D,
  EditIcon3D, TrashIcon3D, SaveIcon3D, WaitListIcon3D,
  PatientsIcon3D, ChairsideIcon3D
} from '../UI/Icons3D';
import { generateWhatsAppLink } from '../../utils/phone';
import { cn } from '../../lib/utils';

const CalendarView: React.FC = () => {
  const { t, currentLang } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('DOC1');
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, appointment: Appointment } | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [preSelectedTime, setPreSelectedTime] = useState<{ date: string, time: string } | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showBulkReschedule, setShowBulkReschedule] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay(), diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const gridRef = useRef<HTMLDivElement>(null);

  const hours = Array.from({ length: 13 }, (_, i) => i + 8); // 8 AM to 8 PM
  const SLOT_HEIGHT = 30; // 30px per 15 mins -> 120px per hour

  const refreshData = useCallback(() => {
    const all = DBService.getAppointments();
    setAppointments(all.filter(a => a.doctorId === selectedDocId));
    setDoctors(DBService.getDoctors());
    setPatients(DBService.getPatients());
    setServices(DBService.getServices());
  }, [selectedDocId]);

  useEffect(() => {
    refreshData();
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);

    // Auto-sync across components
    const unsubscribe = DBService.onChange((event) => {
      // Refresh on any relevant data change
      if (['APPOINTMENTS_UPDATED', 'PATIENTS_UPDATED', 'DOCTORS_UPDATED', 'SERVICES_UPDATED'].includes(event)) {
        refreshData();
      }
    });

    if (gridRef.current) {
      const hourPos = (new Date().getHours() - 8) * (SLOT_HEIGHT * 4);
      gridRef.current.scrollTop = hourPos - 100;
    }
    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, [refreshData]);

  useEffect(() => {
    const state = location.state as { patientId?: string, doctorId?: string } | null;
    if (state) {
      if (state.doctorId) setSelectedDocId(state.doctorId);
      if (state.patientId) {
        const patient = patients.find(p => p.id === state.patientId);
        if (patient) {
          setSelectedPatient(patient);
          setShowAddModal(true);
        }
      }
      window.history.replaceState({}, document.title);
    }
  }, [location.state, patients]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(currentWeekStart);
      d.setDate(currentWeekStart.getDate() + i);
      return d;
    });
  }, [currentWeekStart]);

  const navigateWeek = (direction: number) => {
    const next = new Date(currentWeekStart);
    next.setDate(currentWeekStart.getDate() + (direction * 7));
    setCurrentWeekStart(next);
  };

  const jumpToToday = () => {
    const d = new Date();
    const day = d.getDay(), diff = d.getDate() - day + (day === 0 ? -6 : 1);
    setCurrentWeekStart(new Date(d.setDate(diff)));
  };

  const generateInvoiceForCompleted = (apt: Appointment) => {
    const service = services.find(s => s.id === apt.serviceId);
    const price = service ? service.price : 100;

    const billing: BillingRecord = {
      id: `B-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patientName,
      procedureName: apt.type,
      date: new Date().toISOString().split('T')[0],
      totalAmount: price,
      insurancePortion: price * 0.8,
      patientPortion: price * 0.2,
      paidAmount: 0,
      status: 'pending',
      dueDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    DBService.saveBillingRecord(billing);
    showToast("Invoice generated automatically.", "success");
  };

  const updateStatus = (id: string, status: AppointmentStatus) => {
    DBService.updateAppointmentStatus(id, status);
    if (status === 'COMPLETED') {
      const apt = appointments.find(a => a.id === id);
      if (apt && confirm("Appointment Completed. Generate invoice now?")) {
        generateInvoiceForCompleted(apt);
      }
    }
    setContextMenu(null);
    if (status === 'IN_CHAIR') showToast(t('sendToChair'), "info");
    if (status === 'ARRIVED') showToast(t('checkIn'), "success");
  };

  const handleCancellation = async (appointment: Appointment) => {
    const result = await SchedulingOrchestrator.handleCancellationAndNotify(appointment);
    showToast(result.message, result.success ? 'success' : 'info');
    setContextMenu(null);
  };

  const handleEmptyCellClick = (date: Date, hour: number, minute: number) => {
    setPreSelectedTime({
      date: date.toISOString().split('T')[0],
      time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
    });
    setSelectedPatient(null);
    setSelectedAppointment(null); // Ensure not in edit mode
    setError(null);
    setShowAddModal(true);
  };

  // Handle appointment click (left-click to open context menu)
  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
  };

  // Handle reschedule from context menu
  const handleRescheduleClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowRescheduleModal(true);
  };

  // Handle edit from context menu
  const handleEditClick = (appointment: Appointment) => {
    const patient = patients.find(p => p.id === appointment.patientId);
    if (patient) {
      setSelectedPatient(patient);
      setSelectedAppointment(appointment);

      // Set time for the form
      const dateObj = new Date(appointment.startTime);
      setPreSelectedTime({
        date: dateObj.toISOString().split('T')[0],
        time: dateObj.toTimeString().slice(0, 5)
      });

      setShowAddModal(true);
    }
  };

  // Confirm reschedule
  const confirmReschedule = (newStartTime: string, newEndTime: string) => {
    if (!selectedAppointment) return;

    const updatedAppointment: Appointment = {
      ...selectedAppointment,
      startTime: newStartTime,
      endTime: newEndTime,
      status: 'RESCHEDULED'
    };

    DBService.saveAppointment(updatedAppointment);
    showToast('Appointment rescheduled successfully', 'success');
    setShowRescheduleModal(false);
    setSelectedAppointment(null);
    refreshData();
  };

  // Check for appointment conflicts
  const checkConflicts = (startTime: string, endTime: string, excludeAppointmentId?: string): boolean => {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    return appointments.some(apt => {
      if (excludeAppointmentId && apt.id === excludeAppointmentId) return false;
      if (apt.status === 'CANCELLED') return false;

      const aptStart = new Date(apt.startTime).getTime();
      const aptEnd = new Date(apt.endTime).getTime();

      return (start < aptEnd && end > aptStart);
    });
  };

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedPatient) {
      setError('Please select a patient');
      return;
    }

    const formData = new FormData(e.target as HTMLFormElement);
    const serviceId = formData.get('serviceId') as string;
    const service = services.find(s => s.id === serviceId);
    const start = formData.get('startTime') as string;
    const date = formData.get('date') as string;

    if (!service) {
      setError('Please select a service');
      return;
    }

    const startTime = new Date(`${date}T${start}:00`);
    const endTime = new Date(startTime.getTime() + service.duration * 60000);

    // Validate not in past
    if (startTime < new Date()) {
      setError('Cannot create appointment in the past');
      return;
    }

    // Check conflicts (exclude current appointment if editing)
    const check = AvailabilityManager.isAvailable(
      selectedDocId,
      startTime,
      endTime,
      selectedAppointment ? selectedAppointment.id : undefined
    );

    if (!check.available) {
      setError(check.reason || "Slot is occupied.");
      return;
    }

    const newApt: Appointment = {
      id: selectedAppointment ? selectedAppointment.id : Math.random().toString(36).substr(2, 9).toUpperCase(),
      patientId: selectedPatient.id,
      patientName: `${selectedPatient.firstName} ${selectedPatient.lastName}`,
      doctorId: selectedDocId,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      type: service.name,
      serviceId: service.id,
      status: selectedAppointment ? selectedAppointment.status : 'CONFIRMED',
      notes: selectedAppointment?.notes
    };

    DBService.saveAppointment(newApt);

    // Only handle open slots if creating new
    if (!selectedAppointment) {
      const openSlots = DBService.getOpenSlots();
      const filledSlot = openSlots.find(slot => {
        if (slot.doctorId !== selectedDocId) return false;
        const slotStart = new Date(slot.startTime).getTime();
        const slotEnd = new Date(slot.endTime).getTime();
        return startTime.getTime() < slotEnd && endTime.getTime() > slotStart;
      });

      if (filledSlot) {
        DBService.deleteOpenSlot(filledSlot.id);
        showToast('Open slot has been successfully filled.', 'success');
      }
      showToast('Appointment scheduled successfully.', 'success');
    } else {
      showToast('Appointment updated successfully.', 'success');
    }

    refreshData();
    setShowAddModal(false);
    setPreSelectedTime(null);
    setSelectedPatient(null);
    setSelectedAppointment(null);
  };

  const getStatusStyle = (status: AppointmentStatus) => {
    switch (status) {
      case 'COMPLETED': return 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
      case 'IN_CHAIR': return 'bg-red-500/10 border-red-500 text-red-700 shadow-md';
      case 'ARRIVED': return 'bg-blue-500/10 border-blue-500 text-blue-700';
      case 'CONFIRMED': return 'bg-emerald-500/10 border-emerald-500 text-emerald-700';
      case 'CANCELLED': return 'bg-white border-slate-300 opacity-40 line-through';
      default: return 'bg-amber-500/10 border-amber-500 text-amber-700';
    }
  };

  const getLeftStripe = (status: AppointmentStatus) => {
    switch (status) {
      case 'COMPLETED': return 'bg-slate-400';
      case 'IN_CHAIR': return 'bg-red-600';
      case 'ARRIVED': return 'bg-blue-600';
      case 'CONFIRMED': return 'bg-emerald-600';
      case 'CANCELLED': return 'bg-slate-300';
      default: return 'bg-amber-500';
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  return (
    <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-700 max-w-[1700px] mx-auto overflow-hidden p-2">
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white dark:bg-slate-900/50 p-8 shadow-2xl rounded-[2.5rem] border border-slate-200 dark:border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />

        <div className="flex items-center gap-8 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/30 rotate-3">
              <CalendarIcon3D size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter uppercase text-slate-900 dark:text-white leading-none">{t('clinicalSchedule')}</h1>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => navigateWeek(-1)} className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-slate-400"><ChevronLeft size={16} /></button>
                <span className="text-[10px] font-black uppercase text-primary tracking-widest px-2">
                  {weekDays[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – {weekDays[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <button onClick={() => navigateWeek(1)} className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-slate-400"><ChevronRight size={16} /></button>
              </div>
            </div>
          </div>

          <div className="h-12 w-px bg-slate-200 dark:bg-slate-800 mx-2 hidden xl:block" />

          <div className="flex bg-white/50 dark:bg-slate-800/50 p-1.5 rounded-[1.5rem] border border-slate-200 dark:border-slate-800/50">
            {doctors.map(doc => (
              <button
                key={doc.id}
                onClick={() => setSelectedDocId(doc.id)}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  selectedDocId === doc.id
                    ? "bg-white dark:bg-slate-700 text-primary shadow-lg scale-105 border border-slate-200/50 dark:border-slate-600"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                {doc.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <button onClick={jumpToToday} className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-all shadow-xl">{t('today')}</button>
          <button onClick={() => setShowBulkReschedule(true)} className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-all shadow-xl flex items-center gap-3"><RefreshIcon3D size={18} /> {t('reschedule')}</button>
          <button
            onClick={() => { setPreSelectedTime(null); setError(null); setShowAddModal(true); setSelectedPatient(null); }}
            className="px-8 py-3 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 shadow-2xl shadow-primary/30 hover:scale-105 transition-all"
          >
            <PlusIcon3D size={18} /> {t('newVisit')}
          </button>
        </div>
      </header>

      <div className="flex-1 bg-white dark:bg-slate-900/40 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-3xl overflow-hidden flex flex-col relative">
        <div ref={gridRef} className="flex-1 overflow-auto custom-scrollbar relative bg-white dark:bg-[#0a0f1c]/30">
          <div className="min-w-[1000px] relative">
            {/* Week Day Header */}
            <div className="grid grid-cols-[100px_repeat(7,1fr)] bg-slate-50/95 dark:bg-slate-900/95 border-b border-slate-300 dark:border-slate-800 sticky top-0 z-40 backdrop-blur-md">
              <div className="h-20 flex items-center justify-center border-r border-slate-300 dark:border-slate-800 sticky left-0 z-50 bg-slate-50 dark:bg-slate-900">
                <WaitListIcon3D size={24} />
              </div>
              {weekDays.map((date, i) => (
                <div key={i} className={cn(
                  "p-4 text-center border-r border-slate-300 dark:border-slate-800",
                  isToday(date) ? "bg-primary/5" : ""
                )}>
                  <p className={cn("text-[10px] font-black uppercase tracking-[0.2em]", isToday(date) ? 'text-primary' : 'text-slate-400')}>
                    {date.toLocaleDateString(undefined, { weekday: 'short' })}
                  </p>
                  <p className={cn(
                    "text-2xl font-black mt-1",
                    isToday(date) ? 'text-primary' : 'text-slate-800 dark:text-white'
                  )}>
                    {date.getDate()}
                  </p>
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-[100px_repeat(7,1fr)] min-h-[1560px] relative">
              {/* Hour Indicators */}
              <div className="border-r border-slate-300 dark:border-slate-800 bg-slate-50/30 dark:bg-white/[0.01] sticky left-0 z-30 bg-white dark:bg-slate-900">
                {hours.map(h => (
                  <div key={h} className="h-[120px] flex justify-center pt-4 text-[10px] font-black text-slate-400 border-b border-slate-200 dark:border-slate-800/40">
                    {h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`}
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {weekDays.map((dayDate, dIdx) => {
                const dayStr = dayDate.toISOString().split('T')[0];
                return (
                  <div key={dIdx} className={cn(
                    "border-r border-slate-200 dark:border-slate-800/40 relative group",
                    isToday(dayDate) ? "bg-primary/[0.02]" : ""
                  )}>
                    {/* Grid Slots (15-min Granularity) */}
                    {hours.map(h => (
                      <div key={h} className="h-[120px] border-b border-slate-200 dark:border-slate-800/40 relative">
                        {/* 15, 30, 45 min subdivisions */}
                        {[0, 15, 30, 45].map(m => (
                          <div
                            key={m}
                            onClick={() => handleEmptyCellClick(dayDate, h, m)}
                            style={{ height: `${SLOT_HEIGHT}px`, top: `${(m / 15) * SLOT_HEIGHT}px` }}
                            className="absolute w-full border-t border-slate-200/60 dark:border-slate-800/20 hover:bg-primary/20 transition-colors cursor-crosshair group/item"
                          >
                            <span className="absolute left-1 top-0.5 text-[7px] font-black text-slate-300 opacity-0 group-hover/item:opacity-100 uppercase">+ {t('bookSlot')}</span>
                          </div>
                        ))}
                      </div>
                    ))}

                    {/* Appointments */}
                    {appointments
                      .filter(a => a.startTime.startsWith(dayStr))
                      .map(apt => {
                        const start = new Date(apt.startTime);
                        const end = new Date(apt.endTime);
                        const dur = (end.getTime() - start.getTime()) / 60000;
                        const top = (start.getHours() - 8) * (SLOT_HEIGHT * 4) + (start.getMinutes() / 15) * SLOT_HEIGHT;
                        const hHeight = (dur / 15) * SLOT_HEIGHT;

                        return (
                          <motion.div
                            key={apt.id}
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            onClick={() => handleAppointmentClick(apt)}
                            onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, appointment: apt }); }}
                            style={{ top: `${top}px`, height: `${hHeight}px` }}
                            className={cn(
                              "absolute inset-x-2 rounded-2xl p-4 z-10 cursor-pointer shadow-lg overflow-hidden transition-all flex flex-col gap-1 border-l-4 group/apt hover:shadow-2xl hover:scale-[1.02] hover:z-20",
                              getStatusStyle(apt.status),
                              "border-opacity-100"
                            )}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-[11px] font-black tracking-tight uppercase leading-none truncate group-hover/apt:text-slate-900 group-hover/apt:dark:text-white transition-colors">{apt.patientName}</p>
                                <p className="text-[8px] font-black opacity-60 uppercase mt-1 truncate">{apt.type}</p>
                              </div>
                            </div>

                            <div className="mt-auto flex items-center justify-between opacity-80 border-t border-current border-opacity-10 pt-2">
                              <div className="flex items-center gap-1.5 text-[9px] font-black font-mono">
                                <Clock size={10} />
                                {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              <div className="flex items-center gap-1">
                                {apt.status === 'IN_CHAIR' && <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />}
                                <span className="text-[7px] font-black uppercase tracking-widest">{apt.status}</span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                  </div>
                );
              })}

              {/* Current Time Indicator */}
              <div
                className="absolute left-[100px] right-0 border-t-2 border-primary z-30 pointer-events-none flex items-center"
                style={{ top: `${(currentTime.getHours() - 8) * (SLOT_HEIGHT * 4) + (currentTime.getMinutes() / 60) * (SLOT_HEIGHT * 4)}px` }}
              >
                <div className="w-4 h-4 bg-primary rounded-full -ml-2 shadow-2xl shadow-primary ring-4 ring-primary/20" />
                <div className="ml-4 px-3 py-1 bg-primary text-white text-[8px] font-black uppercase rounded-full shadow-lg">{t('currentCommandTime')}: {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showBulkReschedule && <BulkReschedule onClose={() => setShowBulkReschedule(false)} />}
      </AnimatePresence>

      {/* Context Menu (Right Click) */}
      <AnimatePresence>
        {contextMenu && (
          <div className="fixed inset-0 z-[5000] no-print" onClick={() => setContextMenu(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              className="fixed z-[5001] w-80 bg-white dark:bg-[#12161f] border border-slate-200 dark:border-slate-800 shadow-4xl rounded-3xl py-3 overflow-hidden"
              style={{ left: Math.min(contextMenu.x, window.innerWidth - 340), top: Math.min(contextMenu.y, window.innerHeight - 500) }}
            >
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 mb-2">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black">
                    {(contextMenu.appointment.patientName || '?').charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-black uppercase tracking-tight text-slate-800 dark:text-white leading-none">
                      {contextMenu.appointment.patientName || 'Unknown Patient'}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest leading-none">Record ID: #RE-{contextMenu.appointment.patientId?.substring(0, 4) || '???'}</p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-2">
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] mb-3">Scheduling & Actions</p>
                <div className="flex items-center gap-2 mb-3">
                  <button
                    onClick={() => { handleEditClick(contextMenu.appointment); setContextMenu(null); }}
                    className="flex-1 flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-primary/10 hover:text-primary transition-all gap-2 text-slate-500"
                  >
                    <EditIcon3D size={20} />
                    <span className="text-[9px] font-black uppercase">{t('edit')}</span>
                  </button>
                  <button
                    onClick={() => { handleRescheduleClick(contextMenu.appointment); setContextMenu(null); }}
                    className="flex-1 flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-500/10 hover:text-blue-500 transition-all gap-2 text-slate-500"
                  >
                    <RefreshIcon3D size={20} />
                    <span className="text-[9px] font-black uppercase">{t('reschedule')}</span>
                  </button>
                  <button
                    onClick={() => {
                      const patient = patients.find(p => p.id === contextMenu.appointment.patientId);
                      if (patient) {
                        WhatsAppService.triggerReminder(
                          patient.firstName,
                          patient.phone,
                          contextMenu.appointment.startTime,
                          currentLang as Language
                        );
                      } else {
                        showToast("Patient phone not found", "error");
                      }
                      setContextMenu(null);
                    }}
                    className="flex-1 flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-green-500/10 hover:text-green-500 transition-all gap-2 text-slate-500"
                  >
                    <CommsIcon3D size={20} />
                    <span className="text-[9px] font-black uppercase">WhatsApp</span>
                  </button>
                </div>
              </div>

              <div className="h-px bg-white dark:bg-slate-800 my-2 mx-6" />

              <div className="px-6 py-2">
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] mb-3">Clinical Workflow</p>
                <div className="space-y-1">
                  {[
                    { id: 'CONFIRMED', label: t('confirm'), icon: <CheckIcon3D size={20} />, color: "hover:bg-emerald-500/10 text-emerald-600" },
                    { id: 'ARRIVED', label: t('checkIn'), icon: <PatientsIcon3D size={20} />, color: "hover:bg-blue-500/10 text-blue-600" },
                    { id: 'IN_CHAIR', label: t('sendToChair'), icon: <ChairsideIcon3D size={20} />, color: "hover:bg-red-500/10 text-red-600" },
                    { id: 'COMPLETED', label: t('markCompleted'), icon: <ReportsIcon3D size={20} />, color: "hover:bg-slate-500/10 text-slate-600" }
                  ].map(action => (
                    <button
                      key={action.id}
                      onClick={() => updateStatus(contextMenu.appointment.id, action.id as AppointmentStatus)}
                      className={cn("w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[11px] font-black uppercase transition-all", action.color)}
                    >
                      {action.icon} {action.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-white dark:bg-slate-800 my-3 mx-6" />

              <div className="px-6 py-2">
                <button onClick={() => handleCancellation(contextMenu.appointment)} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[11px] font-black uppercase text-red-500 hover:bg-red-500/10 transition-all">
                  <TrashIcon3D size={20} /> {t('terminateRecord')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Appointment Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[6000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="w-full max-w-xl bg-white dark:bg-[#111622] rounded-[3rem] shadow-4xl relative overflow-hidden border border-slate-200 dark:border-slate-800">
              <div className="p-12">
                <div className="flex justify-between items-center mb-10">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-[1.5rem] bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/30"><PlusIcon3D size={28} /></div>
                    <div>
                      <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white leading-none">
                        {selectedAppointment ? t('editVisit') : t('newVisit')}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{t('schedulerOrchestrator')} v2.0</p>
                    </div>
                  </div>
                  <button onClick={() => setShowAddModal(false)} className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all">
                    <X size={20} />
                  </button>
                </div>

                {error && (
                  <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="mb-8 p-5 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 rounded-2xl flex gap-4 items-center text-red-600">
                    <WarningIcon3D size={24} />
                    <p className="text-[11px] font-black uppercase tracking-widest">{error}</p>
                  </motion.div>
                )}

                <form onSubmit={handleAddAppointment} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">{t('patientSubject')}</label>
                    <PatientSearchInput
                      patients={patients}
                      onSelect={(patient) => setSelectedPatient(patient)}
                      selectedPatient={selectedPatient}
                      onClear={() => setSelectedPatient(null)}
                      placeholder={t('searchPatientPlaceholder')}
                      autoFocus
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">{t('operationDate')}</label>
                      <input name="date" type="date" required defaultValue={preSelectedTime?.date || new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:ring-2 ring-primary transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">{t('slotTime')}</label>
                      <input name="startTime" type="time" required step="900" defaultValue={preSelectedTime?.time || "09:00"} className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:ring-2 ring-primary transition-all" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">{t('clinicalProtocol')}</label>
                    <select name="serviceId" required defaultValue={selectedAppointment?.serviceId} className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:ring-2 ring-primary transition-all appearance-none">
                      <option value="">{t('defineClinicalService')}</option>
                      {services.map(s => <option key={s.id} value={s.id}>{s.name} ({s.duration} min)</option>)}
                    </select>
                  </div>

                  <button className="w-full py-5 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all mt-6">
                    {selectedAppointment ? t('updateAppointment') : t('commitAppointment')}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Appointment Context Menu (Left Click) */}
      <AnimatePresence>
        {selectedAppointment && !showRescheduleModal && (
          <AppointmentContextMenu
            appointment={selectedAppointment}
            patient={patients.find(p => p.id === selectedAppointment.patientId) || {} as Patient}
            onClose={() => setSelectedAppointment(null)}
            onReschedule={handleRescheduleClick}
            onEdit={handleEditClick}
            onCancel={handleCancellation}
          />
        )}
      </AnimatePresence>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {showRescheduleModal && selectedAppointment && (
          <RescheduleModal
            appointment={selectedAppointment}
            patientName={selectedAppointment.patientName}
            doctor={doctors.find(d => d.id === selectedDocId) || doctors[0]}
            onConfirm={confirmReschedule}
            onCancel={() => {
              setShowRescheduleModal(false);
              setSelectedAppointment(null);
            }}
            checkConflicts={checkConflicts}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarView;
