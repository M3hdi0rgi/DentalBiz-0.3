
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Plus, Search, MoreVertical, Mail, Phone, Clock, UserCheck, UserMinus, X, UserPlus, Lock } from 'lucide-react';
import { Staff } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { DBService } from '../../services/db';
import { useLanguage } from '../../hooks/useLanguage';
import GlareHover from '../UI/Animations/GlareHover';

const StaffDirectory: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
  const [permissions, setPermissions] = useState({
    records: 'read',
    billing: 'none',
    scheduling: 'write'
  });

  const refreshStaff = () => {
    setStaffMembers(DBService.getStaff());
  };

  useEffect(() => {
    refreshStaff();
  }, []);

  const toggleStatus = (id: string) => {
    const staff = staffMembers.find(s => s.id === id);
    if (staff) {
      const updatedStaff: Staff = { ...staff, status: staff.status === 'active' ? 'inactive' : 'active' };
      DBService.saveStaff(updatedStaff);
      refreshStaff();
    }
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;
    const newStaff: Staff = {
      id: `S${staffMembers.length + 1}`,
      name,
      role: formData.get('role') as string,
      email: formData.get('email') as string,
      status: 'active',
      photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(' ', '')}`
    };
    DBService.saveStaff(newStaff);
    refreshStaff();
    setShowAddModal(false);
  };

  const filteredStaff = staffMembers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.role.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div className="medical-instrument-panel p-8 flex-1 border-t-4 border-t-primary rounded-xl shadow-2xl">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white uppercase">{t('humanResources')}</h1>
          <p className="text-primary mt-2 font-black uppercase text-[10px] tracking-[0.4em]">{t('staff')}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-6 py-4 bg-primary text-white rounded-lg text-[11px] font-black uppercase tracking-widest shadow-xl flex items-center gap-3 hover:brightness-110 transition-all active:scale-95"
        >
          <UserPlus size={18} /> {t('addPersonnel')}
        </button>
      </header>

      <div className="medical-instrument-panel rounded-xl overflow-hidden shadow-2xl">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#2a2a2a]">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder={t('search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="molded-input py-2.5 pl-12 pr-4 text-xs w-full outline-none transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar w-full">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 dark:bg-[#252525] text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-8 py-5">{t('firstName')}</th>
                <th className="px-8 py-5">{t('role')}</th>
                <th className="px-8 py-5">{t('email')}</th>
                <th className="px-8 py-5 text-center">{t('status')}</th>
                <th className="px-8 py-5 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-[#1e1e1e]">
              {filteredStaff.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <img src={s.photo} className="w-10 h-10 rounded-sm bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 shadow-sm" />
                      <div>
                        <p className="font-black text-sm text-slate-900 dark:text-white">{s.name}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID: #EMP-{s.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 font-bold text-xs text-blue-600 dark:text-blue-400 uppercase tracking-widest">{s.role}</td>
                  <td className="px-8 py-5 font-mono text-xs text-slate-500">{s.email}</td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-3 py-1 rounded-sm text-[9px] font-black uppercase border ${s.status === 'active' ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-500 border-emerald-200 dark:border-emerald-900/30' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                      {t(s.status)}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button onClick={() => toggleStatus(s.id)} className="px-4 py-2 bg-white dark:bg-slate-800 text-[10px] font-black uppercase text-slate-500 rounded-sm border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500">
                      {t('toggle')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-2xl bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative p-8">
              <div className="flex justify-between items-center mb-6 border-b pb-4 dark:border-slate-800">
                <h3 className="text-xl font-black flex items-center gap-3"><UserPlus size={20} className="text-[#0078d4]" /> {t('addPersonnel')}</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-red-500"><X size={24} /></button>
              </div>
              <form onSubmit={handleAddStaff} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{t('firstName')}</label>
                    <input name="name" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" placeholder="e.g. Dr. Robert Vance" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{t('email')}</label>
                    <input name="email" type="email" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" placeholder="user@nexusbiz.com" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{t('role')}</label>
                  <select name="role" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm outline-none">
                    <option value="Associate Dentist">{t('associateDentist')}</option>
                    <option value="Specialist">{t('specialist')}</option>
                    <option value="Hygienist">{t('hygienist')}</option>
                    <option value="Assistant">{t('assistant')}</option>
                    <option value="Receptionist">{t('receptionist')}</option>
                  </select>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-black uppercase flex items-center gap-2 mb-4 text-slate-600 dark:text-slate-300">
                    <Lock size={14} className="text-[#0078d4]" /> {t('accessPrivileges')} (RBAC)
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{t('patientRecords')}</span>
                      <div className="flex gap-1 bg-white dark:bg-slate-900 p-1 rounded-sm border border-slate-200 dark:border-slate-700">
                        {['none', 'read', 'write'].map(p => (
                          <button type="button" key={p} onClick={() => setPermissions({ ...permissions, records: p })} className={`px-3 py-1 rounded-sm text-[9px] font-black uppercase transition-all ${permissions.records === p ? 'bg-[#0078d4] text-white' : 'text-slate-400'}`}>
                            {p === 'none' ? t('none') : p === 'read' ? t('permissionRead') : t('permissionWrite')}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{t('billingFinancials')}</span>
                      <div className="flex gap-1 bg-white dark:bg-slate-900 p-1 rounded-sm border border-slate-200 dark:border-slate-700">
                        {['none', 'read', 'write'].map(p => (
                          <button type="button" key={p} onClick={() => setPermissions({ ...permissions, billing: p })} className={`px-3 py-1 rounded-sm text-[9px] font-black uppercase transition-all ${permissions.billing === p ? 'bg-[#0078d4] text-white' : 'text-slate-400'}`}>
                            {p === 'none' ? t('none') : p === 'read' ? t('permissionRead') : t('permissionWrite')}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{t('scheduling')}</span>
                      <div className="flex gap-1 bg-white dark:bg-slate-900 p-1 rounded-sm border border-slate-200 dark:border-slate-700">
                        {['none', 'read', 'write'].map(p => (
                          <button type="button" key={p} onClick={() => setPermissions({ ...permissions, scheduling: p })} className={`px-3 py-1 rounded-sm text-[9px] font-black uppercase transition-all ${permissions.scheduling === p ? 'bg-[#0078d4] text-white' : 'text-slate-400'}`}>
                            {p === 'none' ? t('none') : p === 'read' ? t('permissionRead') : t('permissionWrite')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <button className="w-full mt-4 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl hover:bg-[#005a9e]">
                  {t('onboard')}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StaffDirectory;
