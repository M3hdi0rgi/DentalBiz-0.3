
import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileText, Send, CheckCircle2, XCircle, AlertCircle, 
  RefreshCw, Search, Filter, ShieldCheck, Download,
  ArrowRight, Landmark, Zap
} from 'lucide-react';
import { DBService } from '../../services/db';
import { BillingRecord } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

const ClaimsRelay: React.FC = () => {
  const [records, setRecords] = useState<BillingRecord[]>([]);
  const [filter, setFilter] = useState<BillingRecord['claimStatus'] | 'all'>('all');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    setRecords(DBService.getBillingRecords());
  }, []);

  const filtered = useMemo(() => 
    records.filter(r => (filter === 'all' ? true : r.claimStatus === filter)),
  [records, filter]);

  const handleRelay = async (recordId: string) => {
    setIsProcessing(recordId);
    // Simulate Electronic Relay Handshake
    await new Promise(r => setTimeout(r, 1200));
    DBService.updateClaimStatus(recordId, 'sent');
    setRecords(DBService.getBillingRecords());
    setIsProcessing(null);
  };

  const handleAdjudicate = async (recordId: string) => {
    setIsProcessing(recordId);
    // Simulate Payer Adjudication Engine
    await new Promise(r => setTimeout(r, 1500));
    DBService.updateClaimStatus(recordId, 'adjudicated');
    setRecords(DBService.getBillingRecords());
    setIsProcessing(null);
  };

  const getStatusStyle = (status: BillingRecord['claimStatus']) => {
    switch (status) {
      case 'unsubmitted': return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'sent': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'adjudicated': return 'bg-emerald-100 text-emerald-600 border-emerald-200';
      case 'denied': return 'bg-red-100 text-red-600 border-red-200';
      default: return 'bg-slate-50 text-slate-400 border-slate-100';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
             <Landmark className="text-[#0078d4]" size={20} /> Electronic Claim Relay
          </h2>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">EDI Clearinghouse Gateway Status: Operational</p>
        </div>
        <div className="flex gap-2">
           {['all', 'unsubmitted', 'sent', 'adjudicated', 'denied'].map(s => (
             <button 
              key={s}
              onClick={() => setFilter(s as any)}
              className={`px-4 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest border transition-all ${filter === s ? 'bg-[#0078d4] text-white border-[#0078d4]' : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800 hover:border-blue-500/30'}`}
             >
               {s}
             </button>
           ))}
        </div>
      </div>

      <div className="win-card rounded-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-[#323232] text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800">
            <tr>
              <th className="px-8 py-5">Claim Ref</th>
              <th className="px-8 py-5">Patient subject</th>
              <th className="px-8 py-5">Carrier Amount</th>
              <th className="px-8 py-5">Transmission Status</th>
              <th className="px-8 py-5 text-right">Relay Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {filtered.map(r => (
              <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-8 py-6 font-mono font-black text-slate-400">#CLM-{r.id}</td>
                <td className="px-8 py-6">
                   <p className="font-black text-slate-900 dark:text-white">{r.patientName}</p>
                   <p className="text-[9px] text-slate-400 font-bold uppercase truncate max-w-[200px]">{r.procedureName}</p>
                </td>
                <td className="px-8 py-6 font-mono font-black text-emerald-600">${r.insurancePortion.toFixed(2)}</td>
                <td className="px-8 py-6">
                   <span className={`px-2.5 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(r.claimStatus)}`}>
                      {r.claimStatus || 'unsubmitted'}
                   </span>
                </td>
                <td className="px-8 py-6 text-right">
                   <div className="flex justify-end gap-2">
                      {isProcessing === r.id ? (
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase text-blue-500 px-4 py-2">
                          <RefreshCw size={14} className="animate-spin" /> Transmitting...
                        </div>
                      ) : (
                        <>
                          {(!r.claimStatus || r.claimStatus === 'unsubmitted') && (
                            <button 
                              onClick={() => handleRelay(r.id)}
                              className="px-4 py-2 bg-[#0078d4] text-white rounded-sm text-[9px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-[#005a9e]"
                            >
                               Submit to Relay
                            </button>
                          )}
                          {r.claimStatus === 'sent' && (
                            <button 
                              onClick={() => handleAdjudicate(r.id)}
                              className="px-4 py-2 bg-emerald-600 text-white rounded-sm text-[9px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:bg-emerald-500"
                            >
                               Force Adjudication
                            </button>
                          )}
                          {r.claimStatus === 'adjudicated' && (
                            <div className="flex items-center gap-2 text-emerald-600 px-4 py-2">
                               <ShieldCheck size={16} />
                               <span className="text-[9px] font-black uppercase tracking-widest">Payable</span>
                            </div>
                          )}
                        </>
                      )}
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="win-card p-8 bg-blue-600 text-white rounded-sm">
            <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
              <Zap size={16}/> Clearinghouse Health
            </h4>
            <p className="text-2xl font-black">All Systems Nominal</p>
            <p className="text-xs mt-2 opacity-70">Electronic transmission latency: 240ms. Encryption: FIPS 140-2.</p>
         </div>
         <div className="win-card p-8 rounded-sm">
            <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Unsubmitted Production Value</h4>
            <p className="text-2xl font-black">${filtered.filter(r => !r.claimStatus || r.claimStatus === 'unsubmitted').reduce((a, b) => a + b.insurancePortion, 0).toLocaleString()}</p>
            <p className="text-xs mt-2 text-amber-600 font-bold uppercase tracking-tighter">Requires immediate transmission to secure cashflow.</p>
         </div>
      </div>
    </div>
  );
};

export default ClaimsRelay;
