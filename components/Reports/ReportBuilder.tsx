
import React, { useState, useMemo } from 'react';
import { FileText, Download, Printer, BarChart, Calendar, Users, TrendingUp, ChevronDown, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { DBService } from '../../services/db';
import { useLanguage } from '../../hooks/useLanguage';

const ReportBuilder: React.FC = () => {
   const { t } = useLanguage();
   const [reportPeriod, setReportPeriod] = useState<'30d' | '90d' | '12m'>('30d');

   const profile = DBService.getPracticeProfile();
   const billingRecords = DBService.getBillingRecords();
   const appointments = DBService.getAppointments();
   const doctors = DBService.getDoctors();

   const metrics = useMemo(() => {
      const total = billingRecords.reduce((acc, r) => acc + r.totalAmount, 0);
      const paid = billingRecords.reduce((acc, r) => acc + r.paidAmount, 0);
      const outstanding = total - paid;
      return { total, paid, outstanding };
   }, [billingRecords]);

   const productionByProvider = useMemo(() => doctors.map(doc => {
      const docAppointments = appointments.filter(a => a.doctorId === doc.id);
      const docProduction = billingRecords
         .filter(r => docAppointments.some(a => a.id === r.appointmentId))
         .reduce((acc, r) => acc + r.totalAmount, 0);
      return { name: doc.name, production: docProduction };
   }), [doctors, appointments, billingRecords]);

   return (
      <div className="space-y-8 animate-in fade-in duration-700 max-w-5xl mx-auto pb-20">
         <header className="flex items-end justify-between no-print">
            <div>
               <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">{t('reports')}</h1>
               <p className="text-slate-500 mt-2 font-medium">{t('dailyBriefing')}</p>
            </div>
            <div className="flex gap-3">
               <div className="flex bg-white dark:bg-[#2b2b2b] border border-slate-300 dark:border-slate-800 rounded-sm p-1">
                  {['30d', '90d', '12m'].map(p => (
                     <button
                        key={p}
                        onClick={() => setReportPeriod(p as any)}
                        className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-sm transition-all ${reportPeriod === p ? 'bg-[#0078d4] text-white shadow-sm' : 'text-slate-500 hover:text-[#0078d4]'}`}
                     >
                        {p}
                     </button>
                  ))}
               </div>
               <button onClick={() => window.print()} className="px-6 py-2.5 bg-[#0078d4] text-white rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 hover:bg-[#005a9e] transition-all">
                  <Printer size={16} /> {t('print')}
               </button>
            </div>
         </header>

         <div className="win-card p-16 space-y-12 bg-white text-slate-900 min-h-[1000px] shadow-2xl relative overflow-hidden print:shadow-none print:m-0 print:p-8 rounded-sm">
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-10">
               <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#0078d4] text-white flex items-center justify-center rounded-sm text-3xl font-black italic">N</div>
                  <div>
                     <h2 className="text-3xl font-black tracking-tighter">{profile.name}</h2>
                     <p className="text-xs font-bold text-slate-500 mt-1">{profile.address}</p>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-sm font-black uppercase tracking-widest text-[#0078d4]">{t('analytics')}</p>
                  <p className="text-xs font-bold text-slate-500 mt-1">{t('date')}: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
               </div>
            </div>

            <div className="grid grid-cols-3 gap-10">
               <div className="p-8 bg-slate-50 border border-slate-100 rounded-sm">
                  <p className="text-[9px] font-black uppercase text-slate-400 mb-2 tracking-[0.2em]">{t('production')}</p>
                  <p className="text-3xl font-black">{metrics.total.toLocaleString()} DH</p>
                  <p className="text-[9px] font-bold text-emerald-600 uppercase mt-2 tracking-widest">↑ 4.2%</p>
               </div>
               <div className="p-8 bg-slate-50 border border-slate-100 rounded-sm">
                  <p className="text-[9px] font-black uppercase text-slate-400 mb-2 tracking-[0.2em]">{t('netCollections')}</p>
                  <p className="text-3xl font-black">{metrics.paid.toLocaleString()} DH</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-2 tracking-widest">88.4%</p>
               </div>
               <div className="p-8 bg-slate-50 border border-slate-100 rounded-sm">
                  <p className="text-[9px] font-black uppercase text-slate-400 mb-2 tracking-[0.2em]">{t('agedReceivables')}</p>
                  <p className="text-3xl font-black text-red-600">{metrics.outstanding.toLocaleString()} DH</p>
                  <p className="text-[9px] font-bold text-red-400 uppercase mt-2 tracking-widest">{t('attentionRequired')}</p>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-10">
               <div className="space-y-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] border-l-4 border-[#0078d4] pl-4 py-1">{t('production')} / {t('provider')}</h3>
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-100 text-[10px] font-black uppercase text-slate-500 tracking-widest border-b border-slate-200">
                        <tr><th className="px-6 py-4">{t('provider')}</th><th className="px-6 py-4 text-right">{t('production')}</th></tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs font-bold">
                        {productionByProvider.map(p => (
                           <tr key={p.name}><td className="px-6 py-4 text-slate-700">{p.name}</td><td className="px-6 py-4 text-right font-mono">{p.production.toLocaleString()} DH</td></tr>
                        ))}
                     </tbody>
                  </table>
               </div>
               <div className="space-y-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] border-l-4 border-amber-500 pl-4 py-1">{t('agedReceivables')}</h3>
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-100 text-[10px] font-black uppercase text-slate-500 tracking-widest border-b border-slate-200">
                        <tr><th className="px-6 py-4">Bracket</th><th className="px-6 py-4 text-right">Outstanding Value</th></tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs font-bold">
                        <tr><td className="px-6 py-4 text-slate-700">0-30 Days</td><td className="px-6 py-4 text-right font-mono">{DBService.getARAgingReport().current.toLocaleString()} DH</td></tr>
                        <tr><td className="px-6 py-4 text-slate-700">31-60 Days</td><td className="px-6 py-4 text-right font-mono text-amber-600">{DBService.getARAgingReport().thirty.toLocaleString()} DH</td></tr>
                        <tr><td className="px-6 py-4 text-slate-700">61-90 Days</td><td className="px-6 py-4 text-right font-mono text-red-600">{DBService.getARAgingReport().sixty.toLocaleString()} DH</td></tr>
                        <tr><td className="px-6 py-4 text-slate-700">90+ Days</td><td className="px-6 py-4 text-right font-mono text-red-800 font-black">{DBService.getARAgingReport().ninetyPlus.toLocaleString()} DH</td></tr>
                     </tbody>
                  </table>
               </div>
            </div>

            <footer className="pt-24 border-t border-slate-100 flex justify-between text-[9px] font-black uppercase tracking-[0.5em] text-slate-400">
               <span>Authentication Stamp: REL-SQL-ENC-v4.2</span>
               <span>Confidential Medical & Financial Record</span>
            </footer>
         </div>
      </div>
   );
};

export default ReportBuilder;
