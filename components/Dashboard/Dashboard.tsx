import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Calendar, CreditCard, Clock,
  ArrowUpRight, AlertCircle, Package, LayoutGrid, Search,
  CalendarOff, PhoneForwarded, ChevronDown, User, Send, Check,
  Plus, ChevronRight, Activity, TrendingUp, DollarSign, Heart,
  Stethoscope, Briefcase, Zap, FileText
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { motion, AnimatePresence } from 'framer-motion';
import DailyHuddle from './DailyHuddle';
import { DBService } from '../../services/db';
import { OpenSlot } from '../../types';
import { useToast } from '../UI/ToastProvider';
import { useProfile } from '../../context/ProfileContext';
import {
  PatientsIcon3D, CalendarIcon3D, AnalyticsIcon3D, WaitListIcon3D,
  LabIcon3D, DashboardIcon3D, WarningIcon3D
} from '../UI/Icons3D';
import GlareHover from '../UI/Animations/GlareHover';
import { Reorder } from 'framer-motion';
import { cn } from '../../lib/utils';

const WELCOME_PHRASES = [
  "Ready for a world-class clinical day?",
  "The clinic is humming perfectly today.",
  "Your patients are in excellent hands.",
  "Maximum efficiency mode engaged.",
  "Precision dentistry starts now.",
  "The operatory flow is looking optimal.",
  "Let's make some smiles today!"
];

const Dashboard: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { activeDoctor: activeProvider, doctors } = useProfile();

  const [openSlots, setOpenSlots] = useState<OpenSlot[]>([]);
  const [welcomePhrase, setWelcomePhrase] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);

  const [layout, setLayout] = useState<string[]>(() => {
    const saved = localStorage.getItem('nexus_dash_layout');
    return saved ? JSON.parse(saved) : ['flow', 'notes', 'risks', 'slots'];
  });

  const [notes, setNotes] = useState(() => {
    return localStorage.getItem('nexus_dash_notes') || "• Remember to check sterilization autoclave\n• Staff meeting at 1PM\n• Follow up with Lab B on Case #102";
  });

  const patients = DBService.getPatients();
  const appointments = DBService.getAppointments();
  const billing = DBService.getBillingRecords();

  useEffect(() => {
    setWelcomePhrase(WELCOME_PHRASES[Math.floor(Math.random() * WELCOME_PHRASES.length)]);
    const refreshData = () => {
      setOpenSlots(DBService.getOpenSlots().slice(0, 3));
    };
    refreshData();
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, []);

  const saveLayout = () => {
    localStorage.setItem('nexus_dash_layout', JSON.stringify(layout));
    localStorage.setItem('nexus_dash_notes', notes);
    setIsEditMode(false);
    showToast("Dashboard configuration saved.", "success");
  };

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todaysApts = appointments.filter(a => a.startTime.startsWith(todayStr) && a.status !== 'CANCELLED');
    const totalRevenue = billing.reduce((acc, r) => acc + r.paidAmount, 0);

    return [
      { label: t('patientCensus'), value: patients.length.toLocaleString(), icon: <Users size={20} className="text-blue-500" />, trend: '+4.2%', path: '/patients', color: 'text-primary' },
      { label: t('activeSchedule'), value: todaysApts.length.toString(), icon: <Calendar size={20} className="text-emerald-500" />, trend: 'Live', path: '/calendar', color: 'text-emerald-500' },
      { label: t('production'), value: `$${totalRevenue.toLocaleString()} `, icon: <TrendingUp size={20} className="text-purple-500" />, trend: '+12.5%', path: '/analytics', color: 'text-purple-500' },
      { label: "Case Acceptance", value: "88%", icon: <Zap size={20} className="text-amber-500" />, trend: 'High', path: '/analytics', color: 'text-amber-500' },
    ];
  }, [patients, appointments, billing, t]);

  const activeQueue = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return appointments
      .filter(a => {
        const isToday = a.startTime.startsWith(todayStr);
        const isDoctorMatch = activeProvider ? a.doctorId === activeProvider.id : true;
        return isToday && isDoctorMatch;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .slice(0, 6);
  }, [appointments, activeProvider]);

  const todaysRisks = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const patientIdsToday = appointments
      .filter(a => a.startTime.startsWith(todayStr))
      .map(a => a.patientId);
    return patients.filter(p => patientIdsToday.includes(p.id) && p.medicalAlerts.length > 0).slice(0, 4);
  }, [patients, appointments]);

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">

      {/* HEADER & WELCOME */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-primary">
            <Activity size={18} className="animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Practice Engine v2.4</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white uppercase leading-none">
            Good Morning, <span className="text-primary">{activeProvider?.name?.split(' ')[1] || 'Doctor'}</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-sm tracking-tight">{welcomePhrase}</p>
        </div>

        <div className="flex items-center gap-4">
          {isEditMode ? (
            <button
              onClick={saveLayout}
              className="px-6 py-3 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-primary/30 flex items-center gap-2 hover:scale-105 transition-all"
            >
              <Check size={14} /> Commit Changes
            </button>
          ) : (
            <button
              onClick={() => setIsEditMode(true)}
              className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 transition-all shadow-xl"
            >
              <LayoutGrid size={14} /> Adjust Interface
            </button>
          )}
        </div>
      </header>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">

        {/* LEFT COLUMN: PRIMARY OPS */}
        <div className="xl:col-span-8 space-y-10">

          {/* STATS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <button
                key={i}
                onClick={() => navigate(stat.path)}
                className="group relative bg-white dark:bg-slate-800/40 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all text-left overflow-hidden flex flex-col justify-between h-40"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -translate-y-8 translate-x-8 blur-3xl group-hover:bg-primary/10 transition-colors" />
                <div className="flex items-center justify-between relative z-10">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                    {stat.icon}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full uppercase tracking-widest">
                    <TrendingUp size={10} /> {stat.trend}
                  </div>
                </div>
                <div className="relative z-10">
                  <p className={`text - 4xl font - black ${stat.color} tracking - tighter leading - none`}>{stat.value}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{stat.label}</p>
                </div>
              </button>
            ))}
          </div>

          {/* MAIN FLOW TABLE */}
          <div className="realtive bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-3xl overflow-hidden min-h-[600px]">
            <div className="px-8 py-8 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <Clock size={22} />
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">{t('operatoryFlow')}</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{activeProvider?.name || 'All Operatories'}</p>
                </div>
              </div>
              <button onClick={() => navigate('/calendar')} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-all shadow-sm">
                {t('viewFull')}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50 dark:border-slate-800/50">
                    <th className="px-10 py-5">{t('slot')}</th>
                    <th className="px-10 py-5">{t('patientIdentity')}</th>
                    <th className="px-10 py-5">{t('clinicalObject')}</th>
                    <th className="px-10 py-5 text-right">{t('dutyStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                  {activeQueue.map((apt, i) => (
                    <tr
                      key={i}
                      onClick={() => navigate(`/patients/${apt.patientId}`)}
                      className="group hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                    >
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-10 rounded-full bg-slate-200 dark:bg-slate-800 group-hover:bg-primary transition-colors" />
                          <div className="text-lg font-black text-slate-900 dark:text-white tracking-widest tabular-nums leading-none">
                            {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-black uppercase shadow-inner">
                            {apt.patientName.charAt(0)}
                          </div>
                          <div className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">{apt.patientName}</div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest leading-none">{apt.type}</div>
                          <div className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Clinical Procedure</div>
                        </div>
                      </td>
                      <td className="px-10 py-8 text-right">
                        <div className={cn(
                          "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                          apt.status === 'IN_CHAIR' ? "bg-red-500 text-white border-red-400 shadow-lg shadow-red-500/20 animate-pulse" :
                            apt.status === 'ARRIVED' ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" :
                              apt.status === 'COMPLETED' ? "bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-500/20" :
                                "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700"
                        )}>
                          {apt.status === 'IN_CHAIR' ? <Zap size={10} /> : null}
                          {apt.status}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {activeQueue.length === 0 && (
                <div className="py-32 flex flex-col items-center justify-center text-slate-400">
                  <CalendarOff size={48} className="opacity-20 mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-[0.3em]">No active queue detected</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INSIGHTS & ACTIONS */}
        <div className="xl:col-span-4 space-y-10">

          {/* QUICK ACTIONS PANEL */}
          <div className="bg-gradient-to-br from-slate-900 to-primary p-8 rounded-[2rem] shadow-3xl text-white space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl group-hover:bg-white/15 transition-all" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <Zap size={24} />
              </div>
              <div>
                <h2 className="text-sm font-black uppercase tracking-[0.2em]">Command Console</h2>
                <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest">Rapid Workflow Hub</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 relative z-10">
              {[
                { label: "New Patient", icon: <User size={20} />, path: "/patients?action=new", color: "bg-white/10" },
                { label: "Book Slot", icon: <Calendar size={20} />, path: "/calendar", color: "bg-white/10" },
                { label: "Post Payment", icon: <DollarSign size={20} />, path: "/analytics", color: "bg-white/10" },
                { label: "Staff Portal", icon: <Briefcase size={20} />, path: "/staff", color: "bg-white/10" },
              ].map((action, i) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-center justify-center gap-3 p-5 rounded-3xl bg-white/10 hover:bg-white/20 transition-all border border-white/10 active:scale-95 group/btn"
                >
                  <div className="text-white group-hover/btn:scale-110 transition-transform">{action.icon}</div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-center">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* CLINICAL RISKS LIST */}
          <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 shadow-inner">
                  <WarningIcon3D size={22} />
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Safety Matrix</h2>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Today's Risk Profile</p>
                </div>
              </div>
              {todaysRisks.length > 0 && <span className="px-2 py-1 bg-red-500 text-white text-[10px] font-black rounded-lg animate-pulse">{todaysRisks.length}</span>}
            </div>

            <div className="space-y-4">
              {todaysRisks.map(p => (
                <button
                  key={p.id}
                  onClick={() => navigate(`/ patients / ${p.id} `)}
                  className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl hover:border-red-400 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Heart size={18} className="text-red-500" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">{p.firstName} {p.lastName}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {p.medicalAlerts.map((a, i) => (
                          <span key={i} className="text-[8px] font-black text-red-600 uppercase tracking-widest bg-red-50 dark:bg-red-900/40 px-1.5 py-0.5 rounded shadow-sm">{a}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-red-500 transition-colors" />
                </button>
              ))}
              {todaysRisks.length === 0 && (
                <div className="py-10 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl">
                  <Check size={24} className="mx-auto text-emerald-500 mb-2 opacity-50" />
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No critical safety flags</p>
                </div>
              )}
            </div>
          </div>

          {/* MEMO PAD */}
          <div className="bg-[#fef9c3] dark:bg-[#423f1c] p-10 rounded-[2.5rem] shadow-2xl space-y-8 relative overflow-hidden transform rotate-1 hover:rotate-0 transition-transform cursor-pointer">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#fde047] dark:bg-[#713f12] rotate-45 translate-x-8 -translate-y-8 shadow-sm" />
            <div className="flex items-center gap-4 border-b border-black/10 pb-6">
              <div className="w-10 h-10 rounded-2xl bg-black/5 flex items-center justify-center">
                <FileText size={22} className="text-slate-800 dark:text-slate-200" />
              </div>
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-800 dark:text-slate-100">Clinic Memo</h2>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-transparent border-none focus:ring-0 text-slate-800 dark:text-slate-100 font-bold text-sm leading-relaxed resize-none h-40 placeholder:text-black/20"
              placeholder="Write something vital..."
            />
            <div className="flex items-center justify-between text-[8px] font-black text-slate-500 uppercase tracking-widest opacity-60">
              <span>Persisted: Neural Cache</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
