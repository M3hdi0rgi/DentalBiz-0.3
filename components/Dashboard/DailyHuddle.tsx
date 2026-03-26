
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowRight, Calendar, ShieldAlert, Clock,
  Package, TrendingUp, DollarSign, Activity, Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DBService } from '../../services/db';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../lib/utils';

const DailyHuddle: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const appointments = DBService.getAppointments();
  const patients = DBService.getPatients();

  const huddleData = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todaysApts = appointments.filter(a => a.startTime.startsWith(today) && a.status !== 'CANCELLED');
    const alerts = patients.filter(p => todaysApts.some(a => a.patientId === p.id) && p.medicalAlerts.length > 0);

    const productionValue = todaysApts.reduce((acc, apt) => {
      if (apt.type.toLowerCase().includes('clean')) return acc + 95;
      if (apt.type.toLowerCase().includes('exam')) return acc + 65;
      if (apt.type.toLowerCase().includes('endo')) return acc + 1200;
      return acc + 150;
    }, 0);

    return {
      count: todaysApts.length,
      alertCount: alerts.length,
      productionValue,
      criticalAlerts: alerts.flatMap(p => p.medicalAlerts)
    };
  }, [appointments, patients]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900/50 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-3xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none" />

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/30 rotate-3 hover:rotate-0 transition-transform cursor-pointer">
            <Activity size={32} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase leading-none">{t('dailyBriefing')}</h2>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">{t('systemGenerated')}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              label: t('dailyLoad'),
              value: `${huddleData.count} ${t('patientsScheduled')}`,
              onClick: () => navigate('/calendar'),
              icon: <Calendar size={14} />,
              color: "text-blue-500",
              bgColor: "bg-blue-500/5"
            },
            {
              label: t('projectedYield'),
              value: `${huddleData.productionValue.toLocaleString()} DH`,
              onClick: () => navigate('/analytics'),
              icon: <TrendingUp size={14} />,
              color: "text-emerald-500",
              bgColor: "bg-emerald-500/5"
            },
            {
              label: t('riskFactor'),
              value: `${huddleData.alertCount} ${t('safetyFlags')}`,
              onClick: () => navigate('/patients'),
              icon: <ShieldAlert size={14} />,
              color: "text-red-500",
              bgColor: "bg-red-500/5"
            }
          ].map((item, i) => (
            <button
              key={i}
              onClick={item.onClick}
              className="group p-6 text-left rounded-3xl border border-slate-100 dark:border-slate-800/50 hover:border-primary/20 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all"
            >
              <div className={cn("p-2 rounded-xl w-fit mb-3 transition-colors", item.bgColor, item.color)}>
                {item.icon}
              </div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest group-hover:text-primary transition-colors">{item.label}</p>
              <p className="text-sm font-black text-slate-900 dark:text-white mt-1 uppercase tracking-tight">{item.value}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row xl:flex-col gap-4">
          {huddleData.alertCount > 0 && (
            <div className="px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest animate-pulse">
              <ShieldAlert size={16} /> {t('attentionRequired')}
            </div>
          )}
          <button
            onClick={() => navigate('/calendar')}
            className="px-8 py-4 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-xl"
          >
            {t('reviewList')} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
              <Zap size={14} className="text-amber-500" />
            </div>
            <div>
              <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{t('efficiency')}</p>
              <p className="text-[10px] font-black text-slate-900 dark:text-white">94% {t('target')}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
              <DollarSign size={14} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{t('collections')}</p>
              <p className="text-[10px] font-black text-slate-900 dark:text-white">{t('active')}</p>
            </div>
          </div>
        </div>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Nexus Practice OS v2.4 • {t('huddleSyncReady')}</p>
      </div>
    </motion.div>
  );
};

export default DailyHuddle;
