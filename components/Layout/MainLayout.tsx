import React, { useState, useEffect, useMemo, createContext, useContext } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  Moon, Sun, ShieldCheck,
  Minus, Square, X,
  ChevronDown, Menu, ChevronLeft, Bell, Wrench, Search
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useSettings } from '../../context/SettingsContext';
import { motion, AnimatePresence } from 'framer-motion';
import { DBService } from '../../services/db';
import { ContextualTab } from '../../types';
import OmniSearch from '../Search/OmniSearch';
import ShortcutGuide from '../UI/ShortcutGuide';
import { ToastProvider, useToast } from '../UI/ToastProvider';
import { useProfile } from '../../context/ProfileContext';
import { cn } from '../../lib/utils';
import {
  DashboardIcon3D, PatientsIcon3D, CalendarIcon3D, ChairsideIcon3D,
  CommsIcon3D, WaitListIcon3D, LabIcon3D, StaffIcon3D, AnalyticsIcon3D,
  ReportsIcon3D, SettingsIcon3D, SearchIcon3D
} from '../UI/Icons3D';

interface RibbonContextType {
  contextualTab: ContextualTab | null;
  setContextualTab: (tab: ContextualTab | null) => void;
}

const RibbonContext = createContext<RibbonContextType | undefined>(undefined);

export const useRibbon = () => {
  const context = useContext(RibbonContext);
  if (!context) throw new Error('useRibbon must be used within MainLayout');
  return context;
};

const LayoutContent: React.FC = () => {
  const { t } = useLanguage();
  const { theme, setTheme, navLayout } = useSettings();
  const { activeDoctor, setActiveDoctor, doctors } = useProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [contextualTab, setContextualTab] = useState<ContextualTab | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isChairsideActive, setIsChairsideActive] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const activeRibbonKey = useMemo(() => {
    const path = location.pathname;
    if (path === '/') return 'Home';
    if (path.startsWith('/patients')) return 'Patients';
    if (path.startsWith('/calendar')) return 'Scheduler';
    if (path.startsWith('/chairside')) return 'Chairside';
    if (path.startsWith('/waiting-list')) return 'Wait List';
    if (path.startsWith('/lab')) return 'Lab';
    if (path.startsWith('/staff')) return 'Staff';
    if (path.startsWith('/analytics')) return 'Analytics';
    if (path.startsWith('/reports')) return 'Reports';
    if (path.startsWith('/settings')) return 'Settings';
    if (path.startsWith('/services')) return 'Services';
    if (path.startsWith('/communications')) return 'Comms';
    return 'Home';
  }, [location.pathname]);

  const navGroups = [
    {
      label: 'Clinical',
      items: [
        { id: 'Home', label: t('dashboard'), path: '/', icon: <DashboardIcon3D size={18} /> },
        { id: 'Scheduler', label: t('calendar'), path: '/calendar', icon: <CalendarIcon3D size={18} /> },
        { id: 'Patients', label: t('patients'), path: '/patients', icon: <PatientsIcon3D size={18} /> },
        { id: 'Chairside', label: t('chairside'), path: '/chairside', icon: <ChairsideIcon3D size={18} />, alert: isChairsideActive },
      ]
    },
    {
      label: 'Operations',
      items: [
        { id: 'Wait List', label: t('waitList'), path: '/waiting-list', icon: <WaitListIcon3D size={18} /> },
        { id: 'Comms', label: 'Comms', path: '/communications', icon: <CommsIcon3D size={18} /> },
        { id: 'Lab', label: t('lab'), path: '/lab', icon: <LabIcon3D size={18} /> },
      ]
    },
    {
      label: 'Management',
      items: [
        { id: 'Services', label: t('services'), path: '/services', icon: <Wrench size={18} className="text-slate-400" /> },
        { id: 'Staff', label: t('staff'), path: '/staff', icon: <StaffIcon3D size={18} /> },
        { id: 'Analytics', label: t('analytics'), path: '/analytics', icon: <AnalyticsIcon3D size={18} /> },
        { id: 'Reports', label: t('reports'), path: '/reports', icon: <ReportsIcon3D size={18} /> },
      ]
    }
  ];

  useEffect(() => {
    const checkChairside = () => {
      const active = DBService.getAppointments().some(a => a.status === 'IN_CHAIR');
      setIsChairsideActive(active);
    };
    checkChairside();
    const timer = setInterval(checkChairside, 3000);
    return () => { clearInterval(timer); };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName) && !e.key.startsWith('F')) return;
      if (e.key === 'F2' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) { e.preventDefault(); setShowSearch(s => !s); }
      if (e.key === 'F4') { e.preventDefault(); navigate('/calendar'); }
      if (e.key === 'F8') { e.preventDefault(); navigate('/chairside'); }
      if (e.altKey && e.key === 'n') { e.preventDefault(); navigate('/patients?action=new'); }
      if (e.key === '?') { e.preventDefault(); setShowShortcuts(s => !s); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return (
    <div className={cn(
      "flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#0a0f1c] relative transition-colors duration-500",
      navLayout === 'top' ? "flex-col" : "flex-row"
    )}>

      {/* SIDEBAR LAYOUT */}
      {navLayout === 'side' && (
        <aside className={cn(
          "h-full bg-white dark:bg-slate-900 shadow-2xl border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col shrink-0 z-[60]",
          isSidebarCollapsed ? "w-20" : "w-72"
        )}>
          {/* Sidebar Header */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800/50">
            {!isSidebarCollapsed && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-white font-black shadow-lg shadow-primary/20 rotate-3">N</div>
                <div className="flex flex-col">
                  <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none">Nexus<span className="text-primary">Dental</span></span>
                  <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Practice Command v2.4</span>
                </div>
              </div>
            )}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-all shadow-sm"
            >
              {isSidebarCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-8 space-y-10 no-scrollbar">
            {navGroups.map((group, gi) => (
              <div key={gi} className="space-y-3">
                {!isSidebarCollapsed && (group.label && <p className="px-5 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">{group.label}</p>)}
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all relative group",
                      activeRibbonKey === item.id
                        ? "bg-primary text-white shadow-xl shadow-primary/25"
                        : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    )}
                  >
                    <div className={cn(
                      "shrink-0 transition-transform duration-300 group-hover:scale-125 group-hover:rotate-3",
                      activeRibbonKey === item.id ? "scale-110 brightness-110" : "opacity-70 group-hover:opacity-100"
                    )}>
                      {item.icon}
                    </div>
                    {!isSidebarCollapsed && (
                      <span className="text-[11px] font-black uppercase tracking-[0.1em]">{item.label}</span>
                    )}
                    {item.alert && (
                      <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-md border-2 border-white dark:border-slate-900" />
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-slate-100 dark:border-slate-800/50 space-y-2">
            <button
              onClick={() => navigate('/settings')}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all",
                activeRibbonKey === 'Settings' ? "bg-slate-100 dark:bg-slate-800 text-primary" : ""
              )}
            >
              <SettingsIcon3D size={20} />
              {!isSidebarCollapsed && <span className="text-[11px] font-black uppercase tracking-widest">Settings</span>}
            </button>
            <button
              onClick={() => setShowSearch(true)}
              className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              <SearchIcon3D size={20} />
              {!isSidebarCollapsed && <span className="text-[11px] font-black uppercase tracking-widest">Omni-Search</span>}
            </button>
          </div>
        </aside>
      )}

      {/* TOPBAR LAYOUT */}
      {navLayout === 'top' && (
        <header className="no-print z-[60] shrink-0 bg-white dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-2xl">
          <div className="h-10 px-6 flex justify-between items-center app-region-drag select-none border-b border-slate-100 dark:border-slate-800/40">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-md bg-primary flex items-center justify-center text-[8px] text-white font-black italic">N</div>
                <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Nexus Practice Cloud <span className="text-primary/50 mx-2">•</span> <span className="text-emerald-500">Node Active</span></span>
              </div>
            </div>
            <div className="flex items-center gap-6 app-region-no-drag h-full">
              <div className="flex h-full">
                <button className="w-12 h-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group"><Minus size={14} className="text-slate-400" /></button>
                <button className="w-12 h-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group"><Square size={10} className="text-slate-400" /></button>
                <button className="w-14 h-full flex items-center justify-center hover:bg-red-500 group transition-colors"><X size={16} className="text-slate-400 group-hover:text-white" /></button>
              </div>
            </div>
          </div>

          <div className="h-24 flex items-center px-8 gap-10">
            <div
              onClick={() => navigate('/')}
              className="flex items-center gap-4 pr-10 border-r border-slate-100 dark:border-slate-800 shrink-0 cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white font-black shadow-2xl shadow-primary/30 group-hover:scale-105 transition-transform rotate-3">N</div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-slate-900 dark:text-white tracking-tighter flex items-center gap-1.5">
                  NEXUS<span className="text-primary italic">OS</span>
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none mt-1">Version 2.4.0</span>
              </div>
            </div>

            <nav className="flex items-center gap-3 flex-1 overflow-x-auto no-scrollbar py-2">
              <div className="flex bg-slate-50 dark:bg-slate-900/50 p-2 rounded-2xl border border-slate-100 dark:border-slate-800/50 shadow-inner">
                {navGroups[0].items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "flex flex-col items-center gap-2 px-6 py-3 rounded-xl transition-all min-w-[100px] group relative",
                      activeRibbonKey === item.id
                        ? "bg-white dark:bg-slate-800 text-primary shadow-xl shadow-slate-200 dark:shadow-none border border-slate-200/50 dark:border-slate-700"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    )}
                  >
                    <div className={cn("transition-all duration-300 group-hover:scale-110", activeRibbonKey === item.id ? "scale-110" : "grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100")}>
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="w-px h-12 bg-slate-100 dark:bg-slate-800 mx-2" />

              <div className="flex bg-slate-50 dark:bg-slate-900/50 p-2 rounded-2xl border border-slate-100 dark:border-slate-800/50 shadow-inner">
                {navGroups[1].items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "flex flex-col items-center gap-2 px-6 py-3 rounded-xl transition-all min-w-[100px] group relative",
                      activeRibbonKey === item.id
                        ? "bg-white dark:bg-slate-800 text-primary shadow-xl shadow-slate-200 dark:shadow-none border border-slate-200/50 dark:border-slate-700"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    )}
                  >
                    <div className={cn("transition-all duration-300 group-hover:scale-110", activeRibbonKey === item.id ? "scale-110" : "grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100")}>
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="w-px h-12 bg-slate-100 dark:bg-slate-800 mx-2" />

              <div className="flex bg-slate-50 dark:bg-slate-900/50 p-2 rounded-2xl border border-slate-100 dark:border-slate-800/50 shadow-inner">
                {navGroups[2].items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "flex flex-col items-center gap-2 px-6 py-3 rounded-xl transition-all min-w-[100px] group relative",
                      activeRibbonKey === item.id
                        ? "bg-white dark:bg-slate-800 text-primary shadow-xl shadow-slate-200 dark:shadow-none border border-slate-200/50 dark:border-slate-700"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    )}
                  >
                    <div className={cn("transition-all duration-300 group-hover:scale-110", activeRibbonKey === item.id ? "scale-110" : "grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100")}>
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="w-px h-12 bg-slate-100 dark:bg-slate-800 mx-2" />

              <button
                onClick={() => navigate('/settings')}
                className={cn(
                  "flex flex-col items-center gap-2 px-6 py-3 rounded-xl transition-all min-w-[100px] group bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50",
                  activeRibbonKey === 'Settings'
                    ? "bg-white dark:bg-slate-800 text-primary shadow-xl shadow-slate-200 dark:shadow-none border border-primary/20"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                )}
              >
                <SettingsIcon3D size={18} className={cn(activeRibbonKey === 'Settings' ? "" : "grayscale opacity-70")} />
                <span className="text-[10px] font-black uppercase tracking-widest">Console</span>
              </button>
            </nav>

            <div className="flex items-center gap-5 shrink-0 pl-10 border-l border-slate-100 dark:border-slate-800">
              <button onClick={() => setShowSearch(true)} className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-primary hover:shadow-lg transition-all border border-slate-100 dark:border-slate-800">
                <SearchIcon3D size={24} />
              </button>

              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-primary transition-all border border-slate-100 dark:border-slate-800">
                {theme === 'dark' ? <Moon size={24} /> : <Sun size={24} />}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-4 p-2 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-primary transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center text-sm font-black uppercase shadow-lg">
                    {activeDoctor?.name?.charAt(0) || 'D'}
                  </div>
                  <div className="flex flex-col items-start pr-2">
                    <span className="text-[11px] font-black uppercase text-slate-900 dark:text-white leading-none">{activeDoctor?.name?.split(' ')[1]}</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Active Provider</span>
                  </div>
                  <ChevronDown size={14} className="text-slate-400 group-hover:text-primary transition-colors" />
                </button>
                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full right-0 mt-3 w-64 bg-white dark:bg-[#151a25] border border-slate-200 dark:border-slate-800 shadow-3xl rounded-[2rem] z-[100] overflow-hidden p-3"
                    >
                      <p className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b dark:border-slate-800 mb-2">Provider Lifecycle</p>
                      {doctors.map(doc => (
                        <button
                          key={doc.id}
                          onClick={() => { setActiveDoctor(doc); setShowProfileMenu(false); }}
                          className={cn(
                            "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[11px] font-black uppercase transition-all",
                            activeDoctor?.id === doc.id ? "bg-primary text-white shadow-lg" : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5"
                          )}
                        >
                          <div className={cn("w-2 h-2 rounded-full", activeDoctor?.id === doc.id ? "bg-white" : "bg-slate-300")} />
                          {doc.name}
                        </button>
                      ))}
                      <div className="h-px bg-slate-100 dark:bg-slate-800 my-3 mx-2" />
                      <button onClick={() => { navigate('/settings'); setShowProfileMenu(false); }} className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[11px] font-black uppercase text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                        <SettingsIcon3D size={18} /> Master Settings
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {navLayout === 'side' && (
          <header className="h-20 bg-white/80 dark:bg-[#0a0f1c]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-10 z-50">
            <div className="flex items-center gap-6">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white leading-none">{activeRibbonKey}</h2>
              <div className="h-6 w-px bg-slate-200 dark:border-slate-800" />
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('practiceCommand')}</span>
              </div>
            </div>

            <div className="flex items-center gap-8">
              <button
                onClick={() => setShowSearch(true)}
                className="w-96 h-12 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 flex items-center gap-4 text-slate-400 hover:border-primary hover:shadow-md transition-all text-[11px] font-bold"
              >
                <SearchIcon3D size={24} className="text-primary" /> {t('omniSearch')}... <span className="ml-auto opacity-40 font-mono text-[9px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-md">⌘K</span>
              </button>

              <div className="flex items-center gap-4 pl-8 border-l border-slate-100 dark:border-slate-800">
                <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-11 h-11 flex items-center justify-center rounded-2xl text-slate-400 hover:text-primary hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                  {theme === 'dark' ? <Moon size={22} /> : <Sun size={22} />}
                </button>
                <button className="w-11 h-11 flex items-center justify-center rounded-2xl text-slate-400 hover:text-primary hover:bg-slate-50 dark:hover:bg-white/5 relative transition-all">
                  <Bell size={22} />
                  <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-[#0a0f1c]" />
                </button>
                <div className="h-10 w-px bg-slate-100 dark:bg-slate-800 mx-1" />
                <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-4 group p-1.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/5 transition-all relative">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 text-white flex items-center justify-center font-black shadow-xl shadow-primary/20">
                    {activeDoctor?.name?.charAt(0)}
                  </div>
                  <ChevronDown size={14} className="text-slate-400 group-hover:text-primary transition-colors" />
                </button>
              </div>
            </div>
          </header>
        )}

        <main className="flex-1 overflow-hidden relative">
          <div className="h-full overflow-y-auto p-12 custom-scrollbar scroll-smooth">
            <RibbonContext.Provider value={{ contextualTab, setContextualTab }}>
              <Outlet />
            </RibbonContext.Provider>
          </div>
        </main>

        <footer className="h-12 bg-white dark:bg-[#0a0f1c] border-t border-slate-100 dark:border-slate-800 px-10 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 shrink-0 select-none z-50">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-3">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Local Database v1.2.4</span>
            </div>
          </div>
          <div className="hidden sm:block opacity-60 font-mono">Dental Office Node: ANFA-01 • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {location.pathname}</div>
        </footer>
      </div>

      <OmniSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
      <ShortcutGuide isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
};

const MainLayout: React.FC = () => {
  return (
    <ToastProvider>
      <LayoutContent />
    </ToastProvider>
  );
};

export default MainLayout;
