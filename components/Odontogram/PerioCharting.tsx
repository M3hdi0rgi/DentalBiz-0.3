
import React, { useState, useEffect, useRef } from 'react';
import { PerioRecord, PerioTooth, PerioSite, ToothStatus } from '../../types';
import { DBService } from '../../services/db';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, History, Plus, Save, TrendingUp, ChevronLeft, ChevronRight, Ban } from 'lucide-react';

interface PerioToothRowProps {
  tooth: PerioTooth;
  historicalTooth?: PerioTooth;
  onChange: (toothNumber: number, view: 'buccal' | 'lingual', site: 'disto' | 'mid' | 'mesio', field: keyof PerioSite, value: any) => void;
  showComparison: boolean;
  isExtracted: boolean;
  onFocusNext: (currentId: string) => void;
}

const PerioToothColumn: React.FC<PerioToothRowProps> = ({ tooth, historicalTooth, onChange, showComparison, isExtracted, onFocusNext }) => {
  const renderSite = (view: 'buccal' | 'lingual', site: 'disto' | 'mid' | 'mesio') => {
    const data = tooth[view][site];
    const prevData = historicalTooth?.[view][site];
    const isDeep = data.probingDepth >= 4;
    
    // Delta calculation
    const delta = prevData ? data.probingDepth - prevData.probingDepth : 0;
    const inputId = `perio-${tooth.number}-${view}-${site}`;

    return (
      <div className="flex flex-col items-center gap-1 relative">
        <div className="relative">
          <input 
            id={inputId}
            type="text" 
            maxLength={1}
            disabled={isExtracted}
            value={data.probingDepth || ''}
            onKeyDown={(e) => {
                if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Tab' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') {
                    e.preventDefault();
                }
            }}
            onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val)) {
                    onChange(tooth.number, view, site, 'probingDepth', val);
                    onFocusNext(inputId);
                } else if (e.target.value === '') {
                    onChange(tooth.number, view, site, 'probingDepth', 0);
                }
            }}
            className={`w-7 h-7 text-center text-[11px] font-black border rounded-sm outline-none transition-all ${
              isExtracted ? 'bg-slate-100 text-slate-300 cursor-not-allowed' :
              isDeep 
                ? 'bg-red-500/10 border-red-500 text-red-600' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4]'
            }`}
          />
          {showComparison && prevData && !isExtracted && (
            <div className={`absolute -top-4 inset-x-0 text-center text-[8px] font-black ${delta > 0 ? 'text-red-500' : delta < 0 ? 'text-emerald-500' : 'text-slate-400'}`}>
              {delta > 0 ? `+${delta}` : delta === 0 ? '' : delta}
            </div>
          )}
        </div>
        <button 
          disabled={isExtracted}
          onClick={() => onChange(tooth.number, view, site, 'bleeding', !data.bleeding)}
          className={`w-2 h-2 rounded-full transition-all ${data.bleeding ? 'bg-red-500 shadow-[0_0_8px_red]' : 'bg-slate-200 dark:bg-slate-700'}`}
        />
      </div>
    );
  };

  return (
    <div className={`flex flex-col items-center border-x border-slate-100 dark:border-slate-800 p-2 min-w-[100px] transition-colors relative ${isExtracted ? 'bg-slate-50/50 dark:bg-slate-900/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'}`}>
      <span className={`text-[10px] font-black mb-2 ${isExtracted ? 'text-slate-300 line-through' : 'text-slate-400'}`}>#{tooth.number}</span>
      {isExtracted && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <Ban className="text-slate-300 dark:text-slate-700 opacity-50" size={32} />
          </div>
      )}
      
      <div className="flex gap-1 mb-4">
        {renderSite('buccal', 'disto')}
        {renderSite('buccal', 'mid')}
        {renderSite('buccal', 'mesio')}
      </div>

      <div className="w-full h-px bg-slate-200 dark:bg-slate-700 my-2 opacity-50" />

      <div className="flex gap-1">
        {renderSite('lingual', 'disto')}
        {renderSite('lingual', 'mid')}
        {renderSite('lingual', 'mesio')}
      </div>
    </div>
  );
};

const PerioCharting: React.FC<{ patientId: string }> = ({ patientId }) => {
  const [record, setRecord] = useState<PerioRecord | null>(null);
  const [history, setHistory] = useState<PerioRecord[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [historicalIndex, setHistoricalIndex] = useState(0);
  const [extractedTeeth, setExtractedTeeth] = useState<number[]>([]);

  // Calculate order of inputs for auto-focus
  const inputOrder: string[] = [];
  const toothNumbers = [
      18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
      48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38
  ];
  toothNumbers.forEach(n => {
      ['buccal', 'lingual'].forEach(v => {
          ['disto', 'mid', 'mesio'].forEach(s => {
              inputOrder.push(`perio-${n}-${v}-${s}`);
          });
      });
  });

  const initTeeth = (): PerioTooth[] => {
    const teeth: PerioTooth[] = [];
    toothNumbers.forEach(n => {
      const site = () => ({ probingDepth: 0, recession: 0, bleeding: false });
      teeth.push({
        number: n,
        buccal: { disto: site(), mid: site(), mesio: site() },
        lingual: { disto: site(), mid: site(), mesio: site() },
        mobility: 0
      });
    });
    return teeth;
  };

  useEffect(() => {
    const existing = DBService.getPerioRecords(patientId);
    const patient = DBService.getPatientById(patientId);
    
    // Find extracted teeth
    const extracted = patient?.odontogram?.filter(t => t.overallStatus === ToothStatus.EXTRACTED).map(t => t.number) || [];
    setExtractedTeeth(extracted);

    setHistory(existing);
    if (existing.length > 0) {
      setRecord({
        ...existing[existing.length - 1],
        id: Math.random().toString(36).substr(2, 9), 
        date: new Date().toISOString().split('T')[0]
      });
      setHistoricalIndex(existing.length - 1);
    } else {
      setRecord({
        id: Math.random().toString(36).substr(2, 9),
        patientId,
        date: new Date().toISOString().split('T')[0],
        provider: 'Dr. Sarah Miller',
        teeth: initTeeth()
      });
    }
  }, [patientId]);

  const handleSiteChange = (toothNumber: number, view: 'buccal' | 'lingual', site: 'disto' | 'mid' | 'mesio', field: keyof PerioSite, value: any) => {
    if (!record) return;
    const newTeeth = [...record.teeth];
    const toothIndex = newTeeth.findIndex(t => t.number === toothNumber);
    if (toothIndex === -1) return;

    (newTeeth[toothIndex][view][site] as any)[field] = value;
    setRecord({ ...record, teeth: newTeeth });
  };

  const handleFocusNext = (currentId: string) => {
      const idx = inputOrder.indexOf(currentId);
      if (idx !== -1 && idx < inputOrder.length - 1) {
          const nextId = inputOrder[idx + 1];
          // Check if next is extracted, skip if so
          // Simplified: just try focus, user will skip manually if disabled or we add logic here
          // We rely on standard tab order or manual skip for now, but focus next element
          const el = document.getElementById(nextId);
          if (el && !el.getAttribute('disabled')) {
              el.focus();
              (el as HTMLInputElement).select();
          }
      }
  };

  const saveRecord = () => {
    if (!record) return;
    DBService.savePerioRecord(patientId, record);
    DBService.addClinicalNote(patientId, {
      date: new Date().toLocaleDateString(),
      provider: record.provider,
      note: `Periodontal Charting completed. ${record.teeth.reduce((acc, t) => acc + (t.buccal.mid.probingDepth >= 4 ? 1 : 0), 0)} pockets detected.`
    });
    alert("Periodontal record committed to database.");
  };

  if (!record) return null;

  return (
    <div className="win-card p-8 rounded-sm space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-[#0078d4] text-white">
            <Activity size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Periodontal Examination</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">6-Point Probing Depth Analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {history.length > 0 && (
             <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-sm border border-slate-200 dark:border-slate-700">
                <button 
                  onClick={() => setShowComparison(!showComparison)}
                  className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-sm transition-all ${showComparison ? 'bg-[#0078d4] text-white shadow-lg' : 'text-slate-500 hover:text-slate-900'}`}
                >
                   <TrendingUp size={12} className="inline mr-2" /> Progression View
                </button>
             </div>
           )}
           <button onClick={saveRecord} className="flex items-center gap-2 px-6 py-2 bg-[#0078d4] text-white rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-[#005a9e]">
              <Save size={14} /> Commit Record
           </button>
        </div>
      </header>

      {showComparison && history[historicalIndex] && (
        <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-sm flex items-center justify-between">
           <div className="flex items-center gap-3">
              <History size={16} className="text-amber-600" />
              <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-400">Comparing with Exam from {history[historicalIndex].date}</span>
           </div>
           <div className="flex items-center gap-1">
              <button onClick={() => setHistoricalIndex(prev => Math.max(0, prev - 1))} className="p-1 hover:bg-amber-100 rounded-sm text-amber-600"><ChevronLeft size={16}/></button>
              <span className="text-[10px] font-bold mx-2">{historicalIndex + 1} / {history.length}</span>
              <button onClick={() => setHistoricalIndex(prev => Math.min(history.length - 1, prev + 1))} className="p-1 hover:bg-amber-100 rounded-sm text-amber-600"><ChevronRight size={16}/></button>
           </div>
        </div>
      )}

      <div className="overflow-x-auto no-scrollbar pb-6 bg-slate-50 dark:bg-[#323232] rounded-sm border border-slate-200 dark:border-slate-800" dir="ltr">
        <div className="flex min-w-max p-4">
          <div className="flex flex-col justify-center gap-10 pr-6 text-[9px] font-black uppercase text-slate-400 tracking-widest italic pt-6">
             <div className="h-7 flex items-center">Buccal</div>
             <div className="h-7 flex items-center">Lingual</div>
          </div>
          
          <div className="flex">
            {record.teeth.slice(0, 16).map(t => (
              <PerioToothColumn 
                key={t.number} 
                tooth={t} 
                historicalTooth={showComparison ? history[historicalIndex]?.teeth.find(ht => ht.number === t.number) : undefined}
                onChange={handleSiteChange} 
                showComparison={showComparison}
                isExtracted={extractedTeeth.includes(t.number)}
                onFocusNext={handleFocusNext}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6 px-10">
           <div className="flex-1 h-[1px] bg-slate-200 dark:bg-slate-700" />
           <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.4em]">Midline Split</span>
           <div className="flex-1 h-[1px] bg-slate-200 dark:bg-slate-700" />
        </div>

        <div className="flex min-w-max p-4">
          <div className="flex flex-col justify-center gap-10 pr-6 text-[9px] font-black uppercase text-slate-400 tracking-widest italic pt-6">
             <div className="h-7 flex items-center">Buccal</div>
             <div className="h-7 flex items-center">Lingual</div>
          </div>

          <div className="flex">
            {record.teeth.slice(16, 32).map(t => (
              <PerioToothColumn 
                key={t.number} 
                tooth={t} 
                historicalTooth={showComparison ? history[historicalIndex]?.teeth.find(ht => ht.number === t.number) : undefined}
                onChange={handleSiteChange} 
                showComparison={showComparison}
                isExtracted={extractedTeeth.includes(t.number)}
                onFocusNext={handleFocusNext}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-10 pt-4 border-t border-slate-100 dark:border-slate-800">
         <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-sm bg-red-500/10 border border-red-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pathological Pocket (≥4mm)</span>
         </div>
         <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-red-500 shadow-[0_0_8px_red]" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Bleeding on Probing (BOP)</span>
         </div>
         <div className="flex items-center gap-3">
            <Ban size={16} className="text-slate-300" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Extracted / Missing</span>
         </div>
      </div>
    </div>
  );
};

export default PerioCharting;
