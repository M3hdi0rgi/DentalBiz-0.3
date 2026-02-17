
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Keyboard, X, Command, Search, Calendar, UserPlus, Armchair } from 'lucide-react';

interface ShortcutGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShortcutRow: React.FC<{ keys: string[]; label: string; icon?: React.ElementType }> = ({ keys, label, icon: Icon }) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
    <div className="flex items-center gap-3">
      {Icon && <Icon size={16} className="text-slate-400" />}
      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{label}</span>
    </div>
    <div className="flex gap-1">
      {keys.map((k, i) => (
        <kbd key={i} className="min-w-[24px] text-center px-2 py-1 bg-slate-100 dark:bg-slate-800 border-b-2 border-slate-300 dark:border-slate-700 rounded text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase font-mono">
          {k}
        </kbd>
      ))}
    </div>
  </div>
);

const ShortcutGuide: React.FC<ShortcutGuideProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[12000] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-lg bg-white dark:bg-[#202020] border border-slate-200 dark:border-slate-800 rounded-sm shadow-2xl overflow-hidden"
          >
            <div className="p-6 bg-slate-50 dark:bg-[#2b2b2b] border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Keyboard size={20} className="text-[#0078d4]" />
                <h3 className="text-sm font-black uppercase tracking-widest">Keyboard Mastery</h3>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-red-500"><X size={20} /></button>
            </div>
            
            <div className="p-8 grid grid-cols-1 gap-6">
              <div>
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Navigation & Global</h4>
                <ShortcutRow keys={['F2']} label="Omni Search" icon={Search} />
                <ShortcutRow keys={['F4']} label="Scheduler" icon={Calendar} />
                <ShortcutRow keys={['F8']} label="Chairside Mode" icon={Armchair} />
                <ShortcutRow keys={['?']} label="Toggle Shortcuts" />
              </div>
              
              <div>
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Actions</h4>
                <ShortcutRow keys={['Alt', 'N']} label="New Patient Intake" icon={UserPlus} />
                <ShortcutRow keys={['Esc']} label="Close Modal / Cancel" />
                <ShortcutRow keys={['Ctrl', 'P']} label="Print Current View" />
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#2b2b2b] border-t border-slate-200 dark:border-slate-800 text-center">
              <p className="text-[10px] font-bold text-slate-400">Pro Tip: Use Tab and Enter to navigate forms without a mouse.</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ShortcutGuide;
