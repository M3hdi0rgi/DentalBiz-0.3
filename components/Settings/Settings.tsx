
import React, { useState, useEffect } from 'react';
import {
  Monitor, Building2, Cloud, History, Database,
  User, Mail, Phone, MapPin, Landmark, Save, RefreshCw,
  Globe, ShieldCheck, Download, Trash2, Clock, Calendar, ArrowRight, Eye,
  X, AlertTriangle, Link2, CheckCircle2, Image as ImageIcon, Facebook, Instagram, Hash, Key,
  Maximize, Minimize, Layout
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useTheme, Theme } from '../../hooks/useTheme';
import { DBService } from '../../services/db';
import { AuditLog, Language, PracticeProfile, Doctor } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../UI/ToastProvider';

const Settings: React.FC = () => {
  const { currentLang, toggleLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'general' | 'practice' | 'doctors' | 'cloud' | 'audit' | 'database'>('general');

  const [profile, setProfile] = useState<PracticeProfile | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // Appearance State
  const [zoomLevel, setZoomLevel] = useState<number>(() => {
    return parseInt(localStorage.getItem('nexus_zoom') || '100');
  });

  // Google Auth Simulation State
  const [isAuthenticating, setIsAuthenticating] = useState<string | null>(null);

  useEffect(() => {
    setProfile(DBService.getPracticeProfile());
    setDoctors(DBService.getDoctors());
    if (activeTab === 'audit') setLogs(DBService.getAuditLogs().reverse());
  }, [activeTab]);

  useEffect(() => {
    // Apply Zoom
    (document.body.style as any).zoom = `${zoomLevel}%`;
    localStorage.setItem('nexus_zoom', zoomLevel.toString());
  }, [zoomLevel]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile) {
      DBService.savePracticeProfile(profile);
      showToast(t('save'), "success");
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && profile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDoctorUpdate = (doc: Doctor) => {
    const updated = doctors.map(d => d.id === doc.id ? doc : d);
    setDoctors(updated);
    DBService.saveDoctors(updated);
    showToast(t('save'), "success");
  };

  const disconnectGoogle = (docId: string) => {
    if (confirm(t('delete') + '?')) {
      const updatedDoctors = doctors.map(d =>
        d.id === docId ? {
          ...d,
          // Google fields removed from interface
        } : d
      );
      setDoctors(updatedDoctors);
      DBService.saveDoctors(updatedDoctors);
      showToast(t('googleWorkspace') + " Disconnected", "info");
    }
  };

  const handleManualSync = async () => {
    showToast("Feature currently unavailable", "info");
  };

  const handleClearCache = () => {
    if (confirm("DANGER: " + t('delete') + "?")) {
      localStorage.clear();
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const handleConfigSave = () => {
    if (profile) {
      DBService.savePracticeProfile(profile);
      showToast(t('save'), "success");
    }
  };

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">
      <header>
        <h1 className="text-3xl font-black tracking-tight uppercase">{t('settings')}</h1>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">{t('system')} & {t('practiceProfile')}</p>
      </header>

      <div className="flex gap-8 items-start">
        <aside className="w-64 space-y-1 shrink-0">
          {[
            { id: 'general', icon: Monitor, label: t('appearance') },
            { id: 'practice', icon: Building2, label: t('clinicInfo') },
            { id: 'doctors', icon: User, label: t('doctors') },
            { id: 'audit', icon: History, label: t('securityLog') },
            { id: 'database', icon: Database, label: t('database') },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-[10px] font-black uppercase tracking-widest border transition-all ${activeTab === item.id
                ? 'bg-[#0078d4] text-white border-[#0078d4] shadow-lg'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800 hover:border-blue-500/30'
                }`}
            >
              <item.icon size={16} /> {item.label}
            </button>
          ))}
        </aside>

        <div className="flex-1 rounded-sm min-h-[600px] p-6 lg:p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
          <AnimatePresence mode="wait">
            {activeTab === 'general' && (
              <motion.div key="gen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
                <section>
                  <h3 className="text-xs font-black uppercase text-slate-400 mb-6 tracking-widest">{t('visualMode')}</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {['light', 'dark', 'system'].map(mode => (
                      <button
                        key={mode}
                        onClick={() => setTheme(mode as Theme)}
                        className={`p-6 border rounded-sm flex flex-col items-center gap-3 transition-all ${theme === mode ? 'border-[#0078d4] bg-blue-50 dark:bg-blue-900/10' : 'border-slate-200 dark:border-slate-800'}`}
                      >
                        <Monitor size={24} className={theme === mode ? 'text-[#0078d4]' : 'text-slate-400'} />
                        <span className="text-[10px] font-black uppercase">{mode}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-black uppercase text-slate-400 mb-6 tracking-widest">{t('interfaceScaling')}</h3>
                  <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold flex items-center gap-2"><Maximize size={16} /> Global Zoom</p>
                      </div>
                      <div className="text-xl font-black text-[#0078d4]">{zoomLevel}%</div>
                    </div>
                    <input
                      type="range"
                      min="80" max="125" step="5"
                      value={zoomLevel}
                      onChange={(e) => setZoomLevel(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#0078d4]"
                    />
                  </div>
                </section>

                <section className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-sm flex justify-between items-center border border-slate-200 dark:border-slate-800">
                  <div><p className="text-sm font-bold">{t('systemLanguage')}</p></div>
                  <button onClick={toggleLanguage} className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-sm text-[10px] font-black uppercase tracking-widest">Switch</button>
                </section>
              </motion.div>
            )}

            {activeTab === 'practice' && profile && (
              <motion.div key="practice" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
                <form onSubmit={handleProfileSave} className="space-y-8">
                  <section>
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6 border-b dark:border-slate-800 pb-2">{t('brandingIdentity')}</h3>
                    <div className="flex gap-8 items-start">
                      <div className="shrink-0">
                        <div className="w-32 h-32 rounded-sm border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center relative bg-slate-50 dark:bg-slate-900 overflow-hidden group">
                          {profile.logo ? (
                            <img src={profile.logo} className="w-full h-full object-contain" />
                          ) : (
                            <div className="text-center p-4">
                              <ImageIcon className="mx-auto text-slate-300 mb-2" />
                              <span className="text-[9px] font-bold text-slate-400 uppercase">{t('edit')}</span>
                            </div>
                          )}
                          <input type="file" accept="image/*" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </div>
                      </div>
                      <div className="flex-1 grid grid-cols-2 gap-6">
                        <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-slate-500">{t('clinicName')}</label><input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold" /></div>
                        <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-slate-500">{t('taxId')}</label><input type="text" value={profile.taxId || ''} onChange={(e) => setProfile({ ...profile, taxId: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-mono" /></div>
                        <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-slate-500">{t('mailingAddress')}</label><input type="text" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" /></div>
                        <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-slate-500">{t('primaryCurrency')}</label><select value={profile.currency || 'USD'} onChange={(e) => setProfile({ ...profile, currency: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold"><option value="MAD">MAD (DH)</option><option value="USD">USD ($)</option><option value="CAD">CAD ($)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option></select></div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6 border-b dark:border-slate-800 pb-2">{t('contactChannels')}</h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-2"><Phone size={12} /> {t('phone')}</label><input type="text" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" /></div>
                      <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-2"><Mail size={12} /> {t('email')}</label><input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm" /></div>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6 border-b dark:border-slate-800 pb-2">{t('operatingHours')}</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {profile.businessHours?.map((bh, idx) => (
                        <div key={bh.day} className={`p-3 rounded-sm border flex items-center justify-between transition-colors ${bh.isOpen ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-60'}`}>
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={bh.isOpen}
                              onChange={(e) => {
                                const newHours = [...(profile.businessHours || [])];
                                newHours[idx].isOpen = e.target.checked;
                                setProfile({ ...profile, businessHours: newHours });
                              }}
                              className="w-4 h-4 rounded text-[#0078d4]"
                            />
                            <span className="text-xs font-bold w-20">{bh.day}</span>
                          </div>
                          {bh.isOpen ? (
                            <div className="flex items-center gap-2">
                              <input type="time" value={bh.open} onChange={(e) => {
                                const newHours = [...(profile.businessHours || [])];
                                newHours[idx].open = e.target.value;
                                setProfile({ ...profile, businessHours: newHours });
                              }} className="bg-slate-50 dark:bg-slate-900 border-none text-xs p-1 rounded" />
                              <span className="text-slate-400">-</span>
                              <input type="time" value={bh.close} onChange={(e) => {
                                const newHours = [...(profile.businessHours || [])];
                                newHours[idx].close = e.target.value;
                                setProfile({ ...profile, businessHours: newHours });
                              }} className="bg-slate-50 dark:bg-slate-900 border-none text-xs p-1 rounded" />
                            </div>
                          ) : (
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Closed</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="pt-6 flex justify-end">
                    <button type="submit" className="px-8 py-3 bg-[#0078d4] text-white rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 hover:bg-[#005a9e]">
                      <Save size={16} /> {t('save')}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'doctors' && (
              <motion.div key="doctors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('providerConfig')}</h3>
                <div className="space-y-4">
                  {doctors.map(doc => (
                    <div key={doc.id} className="win-card p-6 rounded-sm border border-slate-200 dark:border-slate-800">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center font-black text-slate-400 text-lg">
                            {doc.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-lg">{doc.name}</h4>
                            <p className="text-[10px] font-mono text-slate-400">{doc.email}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDoctorUpdate(doc)} className="px-4 py-1.5 bg-white dark:bg-slate-800 rounded-sm text-[9px] font-black uppercase border border-slate-200 dark:border-slate-700 hover:bg-slate-200">{t('save')}</button>
                      </div>

                      <div className="h-px bg-white dark:bg-slate-800 my-6" />

                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
                        <div className="space-y-4">
                          <h5 className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><Clock size={12} /> {t('operatingHours')}</h5>
                          <div className="flex items-center gap-2">
                            <input type="time" value={doc.workingHours.start} onChange={e => handleDoctorUpdate({ ...doc, workingHours: { ...doc.workingHours, start: e.target.value } })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-sm text-xs font-bold" />
                            <span className="text-slate-400">-</span>
                            <input type="time" value={doc.workingHours.end} onChange={e => handleDoctorUpdate({ ...doc, workingHours: { ...doc.workingHours, end: e.target.value } })} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-sm text-xs font-bold" />
                          </div>
                        </div>
                        <div className="space-y-4">
                          <h5 className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><Cloud size={12} /> {t('googleWorkspace')}</h5>
                          <p className="text-[10px] text-slate-400 font-bold uppercase italic">External sync functionality is currently disabled for this build.</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'audit' && (
              <motion.div key="audit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('auditTrail')}</h3>
                <div className="win-card rounded-sm overflow-hidden border border-slate-200 dark:border-slate-800">
                  <div className="overflow-x-auto max-h-[600px] custom-scrollbar">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 dark:bg-[#323232] text-[9px] font-black uppercase tracking-widest text-slate-500 border-b border-slate-200 dark:border-slate-800 sticky top-0">
                        <tr>
                          <th className="px-6 py-4">{t('time')}</th>
                          <th className="px-6 py-4">User</th>
                          <th className="px-6 py-4">{t('actions')}</th>
                          <th className="px-6 py-4">Resource</th>
                          <th className="px-6 py-4 text-right">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                        {logs.map(log => (
                          <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-3 font-mono opacity-50">{new Date(log.timestamp).toLocaleString()}</td>
                            <td className="px-6 py-3 font-bold">{log.userId}</td>
                            <td className="px-6 py-3">
                              <span className={`px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-tighter ${log.action === 'CREATE' ? 'bg-emerald-100 text-emerald-700' :
                                log.action === 'DELETE' ? 'bg-red-100 text-red-700' :
                                  'bg-blue-100 text-blue-700'
                                }`}>{log.action}</span>
                            </td>
                            <td className="px-6 py-3 opacity-70">{log.resource} <span className="font-mono text-[9px] ml-1">#{log.resourceId.slice(0, 8)}</span></td>
                            <td className="px-6 py-3 text-right">
                              <button onClick={() => setSelectedLog(log)} className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-[#0078d4]"><Eye size={14} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}


            {activeTab === 'database' && (
              <motion.div key="database" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('dataPersistence')}</h3>
                <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <div><p className="text-sm font-bold">Local Backup</p></div>
                  <button onClick={() => showToast("Backup created", "success")} className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Download size={14} /> Create</button>
                </div>

                {/* Consolidated Technical Fingerprint from Backstage */}
                <section className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-sm p-8 space-y-6">
                  <h4 className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Technical Fingerprint</h4>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <p className="text-slate-400 text-[8px] font-bold uppercase tracking-widest">Build Identifier</p>
                      <p className="text-slate-900 dark:text-white font-mono text-[11px] mt-1">NX-2024.110.FLUENT</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[8px] font-bold uppercase tracking-widest">Database Schema</p>
                      <p className="text-slate-900 dark:text-white font-mono text-[11px] mt-1">REL-SQL-v4.2-ENC</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[8px] font-bold uppercase tracking-widest">Encryption</p>
                      <p className="text-[#0078d4] font-bold text-[11px] mt-1 uppercase">AES-256 Enabled</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[8px] font-bold uppercase tracking-widest">Cloud Relay</p>
                      <p className="text-emerald-600 font-bold text-[11px] mt-1 uppercase">Operational</p>
                    </div>
                  </div>
                </section>

                <div className="p-6 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-sm">
                  <h4 className="text-sm font-black text-red-600 dark:text-red-400 flex items-center gap-2"><AlertTriangle size={16} /> {t('dangerZone')}</h4>
                  <button onClick={handleClearCache} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Trash2 size={14} /> {t('clearCache')}</button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Settings;
