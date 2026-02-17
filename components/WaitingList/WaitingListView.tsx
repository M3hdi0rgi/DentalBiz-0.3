import React, { useState, useEffect } from 'react';
import { DBService } from '../../services/db';
import { Patient, Doctor, Appointment } from '../../types';
import { Clock, MessageCircle, Calendar } from 'lucide-react';
import { GoogleCalendarService } from '../../services/googleCalendar';

const WaitingListView: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  const refreshList = () => {
    const now = new Date();
    const fortyEightHoursLater = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const allAppointments = DBService.getAppointments();

    const upcoming = allAppointments
      .filter(apt => {
        const aptDate = new Date(apt.startTime);
        return aptDate >= now && aptDate <= fortyEightHoursLater && apt.status !== 'CANCELLED';
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    setAppointments(upcoming);
  };

  useEffect(() => {
    refreshList();
    setPatients(DBService.getPatients());
    setDoctors(DBService.getDoctors());
  }, []);

  const getStatusStyle = (status: Appointment['status']) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-emerald-100 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
      case 'UNCONFIRMED': return 'bg-amber-100 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
      case 'PENDING': return 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
      case 'ARRIVED': return 'bg-blue-100 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800';
      default: return 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const handleReminder = (apt: Appointment) => {
    const patient = patients.find(p => p.id === apt.patientId);
    if (!patient) return;

    GoogleCalendarService.triggerWhatsAppReminder({
      patientName: patient.firstName,
      phone: patient.phone,
      startTime: apt.startTime
    }, 'en'); // Language should be dynamic in a real app
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="medical-instrument-panel p-8 border-t-4 border-t-blue-500 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-4 uppercase">
          <Clock className="text-blue-500" size={32} /> Next 48 Hours
        </h1>
        <p className="text-slate-500 mt-2 font-black uppercase text-[10px] tracking-[0.4em]">Imminent appointments for proactive management.</p>
      </header>

      <div className="medical-instrument-panel rounded-xl overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 dark:bg-[#2a2a2a] text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-slate-800">
            <tr>
              <th className="px-6 py-4">Time & Date</th>
              <th className="px-6 py-4">Patient & Procedure</th>
              <th className="px-6 py-4">Provider</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-12 text-center text-slate-500 font-bold uppercase text-[10px] tracking-widest">No appointments scheduled in the next 48 hours.</td>
              </tr>
            ) : (
              appointments.map(apt => {
                const doctor = doctors.find(d => d.id === apt.doctorId);
                return (
                  <tr key={apt.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-mono font-black text-blue-600 dark:text-blue-400 text-sm">
                        {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                        {new Date(apt.startTime).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-200">{apt.patientName}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{apt.type}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-500">{doctor?.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(apt.status)}`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleReminder(apt)}
                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-sm transition-all"
                      >
                        <MessageCircle size={16} />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WaitingListView;