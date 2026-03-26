
import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, DollarSign, Download,
  Table, PieChart, ArrowUpRight, ArrowDownRight,
  RefreshCw, CheckCircle2, FileSpreadsheet, AlertCircle, Clock,
  Calendar, Briefcase, UserCheck, RefreshCcw, Landmark
} from 'lucide-react';
import { GoogleSheetsService } from '../../services/googleSheets';
import { DBService } from '../../services/db';
import { motion, AnimatePresence } from 'framer-motion';
import RecallManager from './RecallManager';
import ClaimsRelay from '../Billing/ClaimsRelay';
import { useLanguage } from '../../hooks/useLanguage';

const Financials: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'production' | 'recall' | 'claims'>('production');
  const [isExporting, setIsExporting] = useState(false);
  const [lastExport, setLastExport] = useState<string | null>(null);
  const [aging, setAging] = useState({ current: 0, thirty: 0, sixty: 0, ninetyPlus: 0 });

  useEffect(() => {
    const refresh = () => setAging(DBService.getARAgingReport());
    refresh();
    return DBService.onChange((event) => {
      if (['BILLING_UPDATED', 'TRANSACTIONS_UPDATED'].includes(event)) {
        refresh();
      }
    });
  }, []);

  const stats = [
    { label: t('grossRevenue'), value: '$142,500', trend: '+12.5%', isUp: true },
    { label: t('gapOptimization'), value: '94%', trend: '+4.2%', isUp: true },
    { label: t('patientAr'), value: `$${Object.values(aging).reduce((a: number, b: number) => a + b, 0).toLocaleString()}`, trend: '-2.4%', isUp: false },
    { label: t('deadTime'), value: '4.5', trend: '-18.0%', isUp: false },
  ];

  const handleExport = async () => {
    setIsExporting(true);
    const url = await GoogleSheetsService.exportFinancials(DBService.getBillingRecords());
    setIsExporting(false);
    setLastExport(url);
    setTimeout(() => setLastExport(null), 5000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1400px] mx-auto pb-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="medical-instrument-panel p-8 flex-1 border-t-4 border-t-emerald-500 rounded-xl shadow-2xl">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
            {t('intelligence')}
          </h1>
          <p className="text-primary mt-2 font-black uppercase text-[10px] tracking-[0.4em]">{t('production')} & {t('analytics')}</p>
        </div>
        <div className="flex gap-3">
          <div className="flex medical-instrument-panel p-1.5 rounded-xl shadow-inner border dark:border-slate-800">
            <button
              onClick={() => setActiveTab('production')}
              className={`px-6 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'production' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              {t('production')}
            </button>
            <button
              onClick={() => setActiveTab('recall')}
              className={`px-6 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'recall' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              {t('hygieneRetention')}
            </button>
            <button
              onClick={() => setActiveTab('claims')}
              className={`px-6 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'claims' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              {t('insuranceClaims')}
            </button>
          </div>
          {activeTab === 'production' && (
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="px-6 py-4 bg-emerald-600 hover:brightness-110 disabled:opacity-50 transition-all text-[11px] font-black uppercase tracking-widest flex items-center gap-3 shadow-xl shadow-emerald-600/20 text-white rounded-lg"
            >
              {isExporting ? <RefreshCw size={18} className="animate-spin" /> : <FileSpreadsheet size={18} />}
              {isExporting ? t('loading') : t('export')}
            </button>
          )}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'production' && (
          <motion.div
            key="production"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <div key={i} className="medical-instrument-panel p-8 relative group overflow-hidden rounded-xl shadow-lg border-b-4 border-b-emerald-500">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{stat.label}</p>
                    <div className={`flex items-center gap-1 text-[10px] font-black px-1.5 py-0.5 rounded ${stat.isUp ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                      {stat.isUp ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                      {stat.trend}
                    </div>
                  </div>
                  <p className="text-3xl font-black">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              <div className="xl:col-span-8 space-y-8">
                <div className="win-card p-10 rounded-sm">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-3">
                      <TrendingUp size={18} className="text-[#0078d4]" /> {t('productionIntensity')}
                    </h3>
                  </div>
                  <div className="relative h-64 w-full">
                    <svg className="w-full h-full" viewBox="0 0 1000 200" preserveAspectRatio="none">
                      <motion.path
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2 }}
                        d="M0,150 L100,140 L200,160 L300,100 L400,110 L500,80 L600,90 L700,50 L800,60 L900,40 L1000,30"
                        fill="none" stroke="#0078d4" strokeWidth="4"
                      />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="xl:col-span-4 space-y-8">
                <div className="win-card p-10 rounded-sm">
                  <h3 className="font-black text-sm uppercase tracking-widest mb-10 flex items-center gap-3">
                    <PieChart size={18} className="text-purple-400" /> {t('collectionSource')}
                  </h3>
                  <div className="space-y-6">
                    {[
                      { label: t('insuranceDirect'), value: 68, color: 'bg-[#0078d4]' },
                      { label: t('patientCopay'), value: 22, color: 'bg-purple-500' },
                    ].map((item, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                          <span>{item.label}</span>
                          <span>{item.value}%</span>
                        </div>
                        <div className="h-2 w-full bg-white dark:bg-slate-800 rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${item.value}%` }} className={`h-full ${item.color}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        {activeTab === 'recall' && (
          <motion.div key="recall" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <RecallManager />
          </motion.div>
        )}
        {activeTab === 'claims' && (
          <motion.div key="claims" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <ClaimsRelay />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Financials;
