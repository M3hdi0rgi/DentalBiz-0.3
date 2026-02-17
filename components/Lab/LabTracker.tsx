
import React, { useState, useEffect } from 'react';
import { Package, Truck, Plus, X, MoreVertical, CheckCircle2, Clock, MapPin, Search, ChevronRight, ChevronDown, Microscope, Phone, Mail, Building } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../hooks/useLanguage';
import { DBService } from '../../services/db';
import { LabCase, Laboratory } from '../../types';
import LabRequisitionForm from './LabRequisitionForm';

const LabTracker: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'queue' | 'labs'>('queue');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddLabModal, setShowAddLabModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cases, setCases] = useState<LabCase[]>([]);
  const [labs, setLabs] = useState<Laboratory[]>([]);

  const refreshData = () => {
    setCases(DBService.getLabCases().reverse());
    setLabs(DBService.getLabs());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleSaveCase = (newCase: LabCase) => {
    DBService.saveLabCase(newCase);
    refreshData();
    setShowAddModal(false);
  };

  const handleAddLab = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newLab: Laboratory = {
      id: `LAB-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      address: formData.get('address') as string,
      services: (formData.get('services') as string).split(',').map(s => s.trim()),
      status: 'active'
    };
    DBService.saveLab(newLab);
    refreshData();
    setShowAddLabModal(false);
  };

  const updateStatus = (caseData: LabCase, nextStatus: string) => {
    const updatedCase = { ...caseData, status: nextStatus as any };
    DBService.updateLabCase(updatedCase);
    refreshData();
  };

  const filteredCases = cases.filter(c =>
    c.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.labName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
      case 'delivered': return 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
      case 'production': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
      case 'shipped': return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800';
      default: return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1500px] mx-auto pb-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="medical-instrument-panel p-8 flex-1 border-t-4 border-t-primary rounded-xl shadow-2xl">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Laboratories</h1>
          <p className="text-primary mt-2 font-black uppercase text-[10px] tracking-[0.4em]">TECHNICAL INFRASTRUCTURE & CASE LOGISTICS</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search cases or labs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="molded-input py-2.5 pl-9 pr-4 text-xs w-64 outline-none transition-all"
            />
          </div>
          {activeTab === 'queue' ? (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-4 bg-primary text-white rounded-lg text-[11px] font-black uppercase tracking-widest flex items-center gap-3 shadow-xl hover:brightness-110 transition-all"
            >
              <Plus size={18} /> New Case Requisition
            </button>
          ) : (
            <button
              onClick={() => setShowAddLabModal(true)}
              className="px-6 py-4 bg-slate-800 dark:bg-slate-700 text-white rounded-lg text-[11px] font-black uppercase tracking-widest flex items-center gap-3 shadow-xl hover:brightness-110 transition-all"
            >
              <Plus size={18} /> Onboard New Laboratory
            </button>
          )}
        </div>
      </header>

      {/* Persistence Tabs */}
      <div className="flex gap-1 items-center border-b dark:border-slate-800">
        <button
          onClick={() => setActiveTab('queue')}
          className={`px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === 'queue' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Global Case Queue
          {activeTab === 'queue' && <motion.div layoutId="tabUnderlineLab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button
          onClick={() => setActiveTab('labs')}
          className={`px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === 'labs' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Lab Partners
          {activeTab === 'labs' && <motion.div layoutId="tabUnderlineLab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
      </div>

      {activeTab === 'queue' && (
        <div className="space-y-8">
          <div className="win-card rounded-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#323232]">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2"><Package size={16} className="text-[#0078d4]" /> Production Timeline</h3>
              <div className="flex gap-6">
                <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-[#0078d4]" /> In Progress
                </div>
                <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" /> Arrived / Ready
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 dark:bg-[#323232] text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="px-8 py-5">UID</th>
                    <th className="px-8 py-5">Patient & Objective</th>
                    <th className="px-8 py-5">Laboratory / Specs</th>
                    <th className="px-8 py-5 text-center">Due Target</th>
                    <th className="px-8 py-5 text-right">Status Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredCases.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="px-8 py-6 font-mono text-[#0078d4] font-black">#{item.id}</td>
                      <td className="px-8 py-6">
                        <p className="font-black text-sm text-slate-900 dark:text-white uppercase">{item.patientName}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
                          <span className="text-blue-500 font-black">{item.itemType}</span> • {item.item}
                        </p>
                      </td>
                      <td className="px-8 py-6">
                        <p className="font-bold flex items-center gap-2 uppercase"><Building size={12} className="text-slate-400" /> {item.labName}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {item.shade && <span className="text-[9px] font-black uppercase bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">Shade: {item.shade}</span>}
                          {item.instructions && <span className="text-[9px] font-black uppercase text-slate-400 italic">Has Instructions</span>}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center font-mono font-black text-slate-500">{item.dueDate}</td>
                      <td className="px-8 py-6 text-right">
                        <div className="relative inline-block w-40">
                          <select
                            value={item.status}
                            onChange={(e) => updateStatus(item, e.target.value)}
                            className={`w-full appearance-none rounded-sm py-1.5 pl-3 pr-8 text-[9px] font-black uppercase tracking-widest cursor-pointer outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 transition-all border ${getStatusColor(item.status)}`}
                          >
                            <option value="sent">Sent</option>
                            <option value="production">In Production</option>
                            <option value="shipped">Shipped</option>
                            <option value="ready">Arrived / Ready</option>
                            <option value="delivered">Completed</option>
                            <option value="returned">Returned / Adjust</option>
                          </select>
                          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50" />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400 font-black uppercase text-[10px] tracking-widest">No active lab cases found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="win-card p-6 border-l-4 border-l-blue-600 bg-white dark:bg-[#1e1e1e]">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Pending Shipments</p>
                  <h4 className="text-3xl font-black mt-2">{cases.filter(c => c.status === 'sent').length}</h4>
                </div>
                <Truck size={24} className="text-blue-500 opacity-20" />
              </div>
            </div>
            <div className="win-card p-6 border-l-4 border-l-amber-500 bg-white dark:bg-[#1e1e1e]">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">In Production</p>
                  <h4 className="text-3xl font-black mt-2">{cases.filter(c => c.status === 'production').length}</h4>
                </div>
                <Microscope size={24} className="text-amber-500 opacity-20" />
              </div>
            </div>
            <div className="win-card p-6 border-l-4 border-l-emerald-600 bg-white dark:bg-[#1e1e1e]">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Ready for Insertion</p>
                  <h4 className="text-3xl font-black mt-2">{cases.filter(c => c.status === 'ready').length}</h4>
                </div>
                <CheckCircle2 size={24} className="text-emerald-500 opacity-20" />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'labs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
          {labs.map(lab => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={lab.id}
              className="win-card bg-white dark:bg-[#1e1e1e] overflow-hidden group hover:shadow-2xl transition-all"
            >
              <div className="p-8 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-[#252525]">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-blue-600/10 text-blue-600 flex items-center justify-center rounded-sm font-black text-xl border border-blue-600/20">
                    {lab.name.charAt(0)}
                  </div>
                  <span className={`px-2 py-1 rounded-sm text-[8px] font-black uppercase ${lab.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                    {lab.status}
                  </span>
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight leading-none mb-2">{lab.name}</h3>
                <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 mb-6">
                  <span className="flex items-center gap-1"><Phone size={10} /> {lab.phone}</span>
                  <span className="flex items-center gap-1"><Mail size={10} /> {lab.email}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lab.services.map(s => (
                    <span key={s} className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[9px] font-black uppercase tracking-widest rounded-sm">{s}</span>
                  ))}
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between text-[10px] font-black uppercase">
                  <span className="text-slate-400">Cases in Progress</span>
                  <span className="text-blue-600">{cases.filter(c => c.labId === lab.id && c.status !== 'delivered').length}</span>
                </div>
                <div className="flex justify-between text-[10px] font-black uppercase">
                  <span className="text-slate-400">Total volume</span>
                  <span className="text-slate-600">{cases.filter(c => c.labId === lab.id).length} units</span>
                </div>
                <button className="w-full py-3 border border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800">Review Full Dossier</button>
              </div>
            </motion.div>
          ))}
          <button
            onClick={() => setShowAddLabModal(true)}
            className="win-card border-2 border-dashed border-slate-200 dark:border-slate-800 p-12 text-center hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-900/40 group transition-all h-full min-h-[400px] flex flex-col items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Plus className="text-slate-400 group-hover:text-blue-500" size={32} />
            </div>
            <h4 className="font-black text-lg uppercase tracking-tight mb-2">Partner with Laboratory</h4>
            <p className="text-xs text-slate-400 font-medium">Onboard a new technical lab to start dispatching cases.</p>
          </button>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-3xl relative">
              <LabRequisitionForm
                patient={{ id: 'MANUAL', firstName: 'Manual', lastName: 'Entry' }}
                onSave={handleSaveCase}
                onCancel={() => setShowAddModal(false)}
              />
            </motion.div>
          </div>
        )}

        {showAddLabModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddLabModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-lg bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative p-8">
              <div className="flex justify-between items-center mb-8 border-b pb-4 dark:border-slate-800">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Plus className="text-blue-600" /> Onboard Lab</h3>
                <button onClick={() => setShowAddLabModal(false)} className="text-slate-400 hover:text-red-500"><X size={24} /></button>
              </div>
              <form onSubmit={handleAddLab} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Laboratory Name</label>
                  <input name="name" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold" placeholder="e.g. Apex Dental Lab" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Phone</label>
                    <input name="phone" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm" placeholder="+212 ..." />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Email</label>
                    <input name="email" type="email" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm" placeholder="orders@..." />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Address</label>
                  <input name="address" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm" placeholder="Physical location..." />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Services (Comma separated)</label>
                  <input name="services" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm" placeholder="Crowns, Bridges, Orthodontics..." />
                </div>
                <button className="w-full py-4 bg-slate-800 dark:bg-slate-700 text-white rounded-sm font-black text-[11px] uppercase tracking-widest shadow-xl hover:brightness-110 transition-all">
                  Register Partner
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LabTracker;
