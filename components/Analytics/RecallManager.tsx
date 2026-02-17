
import React, { useState, useEffect } from 'react';
import {
  Clock, RefreshCw, MessageCircle, Search,
  Filter, Calendar, ChevronRight, User, AlertCircle,
  Phone, Mail, CheckCircle2
} from 'lucide-react';
import { DBService } from '../../services/db';
import { Patient } from '../../types';
import { GoogleCalendarService } from '../../services/googleCalendar';
import { useLanguage } from '../../hooks/useLanguage';
import { motion, AnimatePresence } from 'framer-motion';

const RecallManager: React.FC = () => {
  const { currentLang } = useLanguage();
  const [overduePatients, setOverduePatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setOverduePatients(DBService.getRecallList());
  }, []);

  const filtered = overduePatients.filter(p =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkRemind = () => {
    selectedIds.forEach(id => {
      const p = overduePatients.find(pat => pat.id === id);
      if (p) {
        // Logic: Open WhatsApp for each (simulated)
        GoogleCalendarService.triggerWhatsAppReminder({
          patientName: p.firstName,
          phone: p.phone,
          startTime: new Date().toISOString() // Not exact, just triggers the placeholder message
        }, currentLang as 'en' | 'fr');
      }
    });
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
            <RefreshCw className="text-[#0078d4]" size={20} /> Hygiene Retention Engine
          </h2>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Automatic Hygiene Recall Identification ({'>'} 180 Days)</p>
        </div>
        <div className="flex gap-3">
          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkRemind}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-3 hover:bg-emerald-500"
            >
              <MessageCircle size={16} /> Batch WhatsApp ({selectedIds.size})
            </button>
          )}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Find patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm py-2 pl-9 pr-4 text-xs w-64 outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="win-card rounded-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-[#323232] text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800">
            <tr>
              <th className="px-8 py-5 w-10">
                <input
                  type="checkbox"
                  onChange={(e) => setSelectedIds(e.target.checked ? new Set(filtered.map(p => p.id)) : new Set())}
                  checked={selectedIds.size === filtered.length && filtered.length > 0}
                />
              </th>
              <th className="px-8 py-5">Patient Subject</th>
              <th className="px-8 py-5">Last Operatory Visit</th>
              <th className="px-8 py-5">Recency Status</th>
              <th className="px-8 py-5 text-right">Duty Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {filtered.map(p => {
              const last = p.lastVisit ? new Date(p.lastVisit) : null;
              const days = last ? Math.floor((new Date().getTime() - last.getTime()) / (1000 * 60 * 60 * 24)) : Infinity;
              const severity = days > 365 ? 'text-red-600 bg-red-100' : 'text-amber-600 bg-amber-100';

              return (
                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-8 py-6">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-black text-[#0078d4]">{p.firstName[0]}</div>
                      <div>
                        <p className="font-black text-slate-900 dark:text-white">{p.firstName} {p.lastName}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">{p.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-mono font-black text-slate-500">{p.lastVisit || 'No Prior Records'}</td>
                  <td className="px-8 py-6">
                    <span className={`px-2.5 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest ${severity}`}>
                      {days === Infinity ? 'Critical Gap' : `${days} Days Overdue`}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button
                      onClick={() => GoogleCalendarService.triggerWhatsAppReminder({ patientName: p.firstName, phone: p.phone, startTime: '' }, currentLang as any)}
                      className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-sm transition-all"
                    >
                      <MessageCircle size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-20 text-center">
                  <CheckCircle2 size={40} className="mx-auto text-emerald-500 opacity-20 mb-4" />
                  <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Retention is 100%. No patients are overdue.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecallManager;
