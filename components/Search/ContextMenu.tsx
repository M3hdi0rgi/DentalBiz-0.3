
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ContextMenuOption {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  divider?: boolean;
  danger?: boolean;
}

interface ContextMenuProps {
  x: number;
  y: number;
  options: ContextMenuOption[];
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, options, onClose }) => {
  return (
    <>
      <div className="fixed inset-0 z-[1000]" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.05 }}
        className="fixed z-[1001] w-52 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl rounded-sm py-1"
        style={{ left: x, top: y }}
      >
        {options.map((opt, i) => (
          <React.Fragment key={i}>
            <button 
              onClick={(e) => { e.stopPropagation(); opt.onClick(); onClose(); }}
              className={`w-full flex items-center gap-3 px-3 py-1.5 text-xs transition-colors text-left ${
                opt.danger ? 'text-red-600 hover:bg-red-600 hover:text-white' : 'hover:bg-blue-600 hover:text-white'
              }`}
            >
              {opt.icon && <span className="opacity-70">{opt.icon}</span>}
              <span className="flex-1">{opt.label}</span>
            </button>
            {opt.divider && <div className="border-t border-slate-100 dark:border-slate-700 my-1 mx-1" />}
          </React.Fragment>
        ))}
      </motion.div>
    </>
  );
};

export default ContextMenu;
