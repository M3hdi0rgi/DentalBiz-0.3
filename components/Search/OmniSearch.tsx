
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, ShieldCheck, ArrowRight, X, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DBService } from '../../services/db';
import { Patient, Staff } from '../../types';

interface OmniSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

const OmniSearch: React.FC<OmniSearchProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ patients: Patient[], staff: Staff[] }>({ patients: [], staff: [] });
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults({ patients: [], staff: [] });
    }
  }, [isOpen]);

  useEffect(() => {
    if (query.length < 2) {
      setResults({ patients: [], staff: [] });
      return;
    }

    const patients = DBService.getPatients().filter(p => 
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5);
    
    const staff = DBService.getStaff().filter(s => s.name.toLowerCase().includes(query.toLowerCase()));

    setResults({ patients, staff });
  }, [query]);

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-24 px-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/60"
            onClick={onClose}
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            className="w-full max-w-2xl win-card bg-white dark:bg-[#2b2b2b] shadow-2xl relative overflow-hidden flex flex-col"
          >
            <div className="p-6 flex items-center gap-4 border-b border-slate-200 dark:border-slate-800">
              <Search className="text-blue-500" size={24} />
              <input 
                ref={inputRef}
                type="text"
                placeholder="Search for patients, records, or staff..."
                className="bg-transparent border-none outline-none text-xl w-full text-slate-900 dark:text-white placeholder-slate-500"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && onClose()}
              />
              <div className="flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] text-slate-500 font-black">
                ESC
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4 custom-scrollbar">
              {query.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Command className="mx-auto text-slate-300 dark:text-slate-700" size={48} />
                  <p className="text-slate-600 dark:text-slate-400 font-bold">Search anything in NexusBiz</p>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Patients • Appointments • Medical Notes</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {results.patients.length > 0 && (
                    <section>
                      <h3 className="px-4 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Patients</h3>
                      <div className="space-y-1">
                        {results.patients.map(p => (
                          <button 
                            key={p.id}
                            onClick={() => handleSelect(`/patients/${p.id}`)}
                            className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left group"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">
                                {p.firstName[0]}{p.lastName[0]}
                              </div>
                              <div>
                                <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{p.firstName} {p.lastName}</p>
                                <p className="text-[10px] text-slate-500 font-black uppercase">Patient ID: #PAT-{p.id}</p>
                              </div>
                            </div>
                            <ArrowRight size={14} className="text-slate-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {results.staff.length > 0 && (
                    <section>
                      <h3 className="px-4 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Staff Members</h3>
                      <div className="space-y-1">
                        {results.staff.map(s => (
                          <button 
                            key={s.id}
                            onClick={() => handleSelect(`/staff`)}
                            className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left group"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-bold">
                                <ShieldCheck size={20} />
                              </div>
                              <div>
                                <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{s.name}</p>
                                <p className="text-[10px] text-slate-500 font-black uppercase">{s.role}</p>
                              </div>
                            </div>
                            <ArrowRight size={14} className="text-slate-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {results.patients.length === 0 && results.staff.length === 0 && (
                    <div className="py-12 text-center text-slate-500 font-bold">No results found for "{query}"</div>
                  )}
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-slate-500">
              <span className="flex items-center gap-2"><kbd className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700">ENTER</kbd> Select</span>
              <span className="flex items-center gap-2"><kbd className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700">↑↓</kbd> Navigate</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default OmniSearch;
