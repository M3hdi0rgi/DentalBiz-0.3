
import React, { useState, useEffect, useMemo } from 'react';
import { ClipboardList, Plus, Search, Edit3, Trash2, Tag, Clock, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DBService } from '../../services/db';
import { Service } from '../../types';
import ServiceModal from './ServiceModal';
import { useToast } from '../UI/ToastProvider';
import GlareHover from '../UI/Animations/GlareHover';
import { useLanguage } from '../../hooks/useLanguage';

const ServicesList: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const refreshServices = () => {
    setServices(DBService.getServices());
  };

  useEffect(() => {
    refreshServices();
  }, []);

  const filteredServices = useMemo(() =>
    services.filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.productCode.toLowerCase().includes(searchTerm.toLowerCase())
    ), [services, searchTerm]);

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingService(null);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(t('deleteServiceConfirm'))) {
      DBService.deleteService(id);
      refreshServices();
      showToast(t('serviceDeletedSuccess'), 'error');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tight uppercase">{t('serviceCatalog')}</h1>
          <p className="text-slate-500 mt-2 font-medium uppercase text-[10px] tracking-[0.4em]">{t('manageableProcedures')}</p>
        </div>
        <button
          onClick={handleNew}
          className="px-6 py-3 bg-[#0078d4] text-white rounded-sm text-[11px] font-black uppercase tracking-widest shadow-xl flex items-center gap-3 hover:bg-[#005a9e] transition-all active:scale-95"
        >
          <Plus size={18} /> {t('newService')}
        </button>
      </header>

      <div className="win-card rounded-sm overflow-hidden shadow-xl">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#2a2a2a]">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder={t('searchServicePlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-slate-700 rounded-sm py-2.5 pl-12 pr-4 text-xs w-full outline-none focus:ring-1 focus:ring-[#0078d4] transition-all shadow-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar w-full">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 dark:bg-[#252525] text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-8 py-5">{t('serviceProduct')}</th>
                <th className="px-8 py-5">{t('codeType')}</th>
                <th className="px-8 py-5">{t('duration')}</th>
                <th className="px-8 py-5">{t('standardPrice')}</th>
                <th className="px-8 py-5 text-center">{t('status')}</th>
                <th className="px-8 py-5 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-[#1e1e1e]">
              {filteredServices.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <img src={s.image || `https://api.dicebear.com/7.x/icons/svg?seed=${s.name}`} className="w-10 h-10 rounded-sm bg-white dark:bg-slate-800 object-cover" />
                      <div>
                        <p className="font-black text-sm text-slate-900 dark:text-white group-hover:text-[#0078d4] transition-colors">{s.name}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{s.description.substring(0, 40)}...</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <p className="font-mono font-bold text-xs">{s.productCode}</p>
                    <p className="text-[9px] text-blue-500 font-black uppercase tracking-widest mt-1">{s.type}</p>
                  </td>
                  <td className="px-8 py-5 font-mono text-sm font-bold text-slate-500">{s.duration} min</td>
                  <td className="px-8 py-5 font-mono text-sm font-black text-emerald-600">{s.price.toFixed(2)} DH</td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-3 py-1 rounded-sm text-[9px] font-black uppercase border ${s.status === 'active' ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 border-emerald-200 dark:border-emerald-800' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>{t(s.status)}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleEdit(s)} className="p-2 text-slate-400 hover:text-blue-600"><Edit3 size={14} /></button>
                      <button onClick={() => handleDelete(s.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <ServiceModal
            service={editingService}
            onClose={() => setShowModal(false)}
            onSave={() => {
              refreshServices();
              setShowModal(false);
              showToast(t('serviceSavedSuccess'), 'success');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ServicesList;
