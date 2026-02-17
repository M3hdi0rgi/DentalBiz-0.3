
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Building2, ShieldCheck, Database, 
  Download, Printer, Info, Settings, LogOut, 
  CloudUpload, Key, FileText, Share2, ShieldAlert
} from 'lucide-react';

interface BackstageViewProps {
  isOpen: boolean;
  onClose: () => void;
}

const BackstageView: React.FC<BackstageViewProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  if (!isOpen) return null;

  const navigateAndClose = (path: string) => {
    navigate(path);
    onClose();
  };

  const menuItems = [
    { label: 'Practice Profile', icon: Building2, desc: 'Manage clinic branding and legal headers', path: '/settings' },
    { label: 'Security Center', icon: ShieldCheck, desc: 'Audit logs and HIPAA compliance checks', path: '/settings' },
    { label: 'Cloud Gateway', icon: CloudUpload, desc: 'Google Workspace sync and API keys', path: '/settings' },
    { label: 'Reports & Export', icon: FileText, desc: 'Generate A4 Financial and Clinical PDF', path: '/reports' },
    { label: 'Database Backup', icon: Database, desc: 'Local SQLite snapshot and encryption', path: '/settings' },
  ];

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      exit={{ x: -100, opacity: 0 }}
      className="fixed inset-0 z-[10000] bg-[#0078d4] flex no-print"
    >
      {/* Left Sidebar Navigation - Classic Win365 style */}
      <div className="w-72 bg-[#005a9e] border-r border-white/10 p-8 flex flex-col">
        <button 
          onClick={onClose}
          className="mb-12 flex items-center gap-3 text-white/80 hover:text-white transition-colors group"
        >
          <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-white/10">
            <ArrowLeft size={20} />
          </div>
          <span className="font-bold text-sm">Back</span>
        </button>

        <nav className="flex-1 space-y-1">
          <button onClick={() => navigateAndClose('/settings')} className="w-full flex items-center gap-4 px-4 py-3 rounded-sm bg-white/10 text-white font-bold uppercase text-[10px] tracking-widest text-left">
            <Info size={18} /> Practice Info
          </button>
          <button onClick={() => navigateAndClose('/settings')} className="w-full flex items-center gap-4 px-4 py-3 rounded-sm hover:bg-white/5 text-white/70 font-bold uppercase text-[10px] tracking-widest text-left transition-all">
            <Settings size={18} /> System Config
          </button>
          <button onClick={() => navigateAndClose('/analytics')} className="w-full flex items-center gap-4 px-4 py-3 rounded-sm hover:bg-white/5 text-white/70 font-bold uppercase text-[10px] tracking-widest text-left transition-all">
            <Share2 size={18} /> Interoperability
          </button>
        </nav>

        <div className="pt-8 border-t border-white/10">
           <button onClick={() => window.location.reload()} className="flex items-center gap-3 text-white/50 font-bold text-xs hover:text-white transition-colors px-4 py-2">
             <LogOut size={16} /> Close Nexus Node
           </button>
        </div>
      </div>

      {/* Main Backstage Content - Standard Solid Surface */}
      <div className="flex-1 p-16 overflow-y-auto custom-scrollbar bg-white dark:bg-[#202020]">
        <div className="max-w-4xl space-y-12">
          <header className="flex justify-between items-start">
            <div>
               <h1 className="text-5xl font-bold text-slate-900 dark:text-white tracking-tight">NexusBiz Backstage</h1>
               <p className="text-slate-500 mt-2 font-medium">Dental Edition Enterprise Node v1.1.0-FLUENT</p>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 rounded-sm">
               <ShieldCheck size={20} />
               <span className="text-[10px] font-black uppercase tracking-widest">HIPAA Compliant Session</span>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {menuItems.map((item, i) => (
              <button 
                key={i}
                onClick={() => navigateAndClose(item.path)}
                className="flex items-start gap-6 p-8 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#2b2b2b] rounded-sm text-left hover:bg-slate-100 dark:hover:bg-[#323232] transition-all group"
              >
                <div className="w-14 h-14 rounded-sm bg-[#0078d4]/10 flex items-center justify-center text-[#0078d4]">
                  <item.icon size={28} />
                </div>
                <div>
                  <h3 className="text-slate-900 dark:text-white font-bold text-lg">{item.label}</h3>
                  <p className="text-slate-500 text-xs mt-1 font-medium">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <section className="bg-slate-100 dark:bg-[#323232] border border-slate-200 dark:border-slate-800 rounded-sm p-10 space-y-6">
             <h4 className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Technical Fingerprint</h4>
             <div className="grid grid-cols-4 gap-8">
                <div>
                   <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">Build Identifier</p>
                   <p className="text-slate-900 dark:text-white font-mono text-xs mt-1">NX-2024.110.FLUENT</p>
                </div>
                <div>
                   <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">Database Schema</p>
                   <p className="text-slate-900 dark:text-white font-mono text-xs mt-1">REL-SQL-v4.2-ENC</p>
                </div>
                <div>
                   <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">Encryption</p>
                   <p className="text-[#0078d4] font-bold text-xs mt-1 uppercase">AES-256 Enabled</p>
                </div>
                <div>
                   <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">Cloud Relay</p>
                   <p className="text-emerald-600 font-bold text-xs mt-1 uppercase">Operational</p>
                </div>
             </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};

export default BackstageView;
