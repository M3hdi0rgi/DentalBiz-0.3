
import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
    Menu, X, Bell, Search, User, ChevronDown,
    LayoutDashboard, Users, Calendar, Microscope,
    MessageSquare, Clock, Settings, FileBarChart,
    ShieldCheck, ArrowRightLeft, Database, Activity,
    Stethoscope, Layers, HelpCircle
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { ThemeToggle } from '../UI/ThemeToggle';
import { useLanguage } from '../../hooks/useLanguage';
import OmniSearch from '../Search/OmniSearch';
import { useProfile } from '../../context/ProfileContext';
import Iridescence from '../UI/Animations/Iridescence';

interface SidebarItemProps {
    icon: any;
    label: string;
    path: string;
    active: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, path, active }) => {
    const navigate = useNavigate();
    return (
        <button
            onClick={() => navigate(path)}
            className={cn(
                "flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-all sidebar-transition",
                active
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
        >
            <Icon size={18} />
            <span>{label}</span>
        </button>
    );
};

const DashboardLayout: React.FC = () => {
    const { t } = useLanguage();
    const { activeDoctor } = useProfile();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [showSearch, setShowSearch] = useState(false);

    const navigation = [
        { label: t('dashboard'), path: '/', icon: LayoutDashboard },
        { label: t('patients'), path: '/patients', icon: Users },
        { label: t('calendar'), path: '/calendar', icon: Calendar },
        { label: t('chairside'), path: '/chairside', icon: Stethoscope },
        { label: 'Communications', path: '/communications', icon: MessageSquare },
        { label: t('waitList'), path: '/waiting-list', icon: Clock },
        { label: t('lab'), path: '/lab', icon: Microscope },
        { label: t('analytics'), path: '/analytics', icon: FileBarChart },
        { label: t('reports'), path: '/reports', icon: Layers },
        { label: t('staff'), path: '/staff', icon: ShieldCheck },
        { label: t('settings'), path: '/settings', icon: Settings },
    ];

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            {/* Dynamic Background */}
            <div className="fixed inset-0 -z-50 opacity-30 pointer-events-none">
                <Iridescence color={[0.7, 1, 1]} speed={1.2} style={{ width: '100vw', height: '100vh' }} />
            </div>

            {/* Sidebar */}
            <aside
                className={cn(
                    "bg-card border-r border-border h-full flex flex-col sidebar-transition relative z-40",
                    sidebarOpen ? "w-64" : "w-20"
                )}
            >
                <div className="p-6 flex items-center justify-between">
                    <div className={cn("flex items-center gap-3", !sidebarOpen && "hidden")}>
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg">
                            <span className="text-primary-foreground font-black italic">N</span>
                        </div>
                        <span className="font-bold tracking-tight text-foreground uppercase text-sm">Nexus<span className="text-primary">Dental</span></span>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-accent rounded-lg text-muted-foreground"
                    >
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar pt-4">
                    {navigation.map((item) => (
                        <SidebarItem
                            key={item.path}
                            icon={item.icon}
                            label={sidebarOpen ? item.label : ""}
                            path={item.path}
                            active={location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))}
                        />
                    ))}
                </nav>

                <div className="p-4 border-t border-border">
                    <div className={cn("p-4 rounded-xl bg-muted/50 flex flex-col items-center gap-4")}>
                        {sidebarOpen && <p className="text-[10px] font-bold text-muted-foreground uppercase text-center tracking-widest">{t('selectProvider')}</p>}
                        <ThemeToggle />
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-card border-b border-border flex items-center justify-between px-8 z-30 shadow-sm">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative max-w-md w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                            <input
                                type="text"
                                placeholder="Search globally..."
                                onClick={() => setShowSearch(true)}
                                className="w-full bg-muted/50 border border-border rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <button className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-card" />
                        </button>

                        <div className="h-8 w-px bg-border mx-2" />

                        <div className="flex items-center gap-3 group cursor-pointer p-1 hover:bg-accent rounded-lg transition-all">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-bold leading-none">{activeDoctor?.name || 'Doctor Name'}</p>
                                <p className="text-[10px] text-muted-foreground mt-1 uppercase font-bold tracking-wider">{activeDoctor?.specialty || 'GP Dentist'}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner overflow-hidden">
                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activeDoctor?.name || 'nexus'}`} alt="avatar" />
                            </div>
                            <ChevronDown size={14} className="text-muted-foreground" />
                        </div>
                    </div>
                </header>

                {/* Dynamic Page Content */}
                <main className="flex-1 overflow-y-auto custom-scrollbar bg-background/50 backdrop-blur-sm">
                    <div className="p-8 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <Outlet />
                    </div>
                </main>

                {/* Footer Bar */}
                <footer className="h-10 bg-card border-t border-border flex items-center justify-between px-8 text-[10px] font-bold text-muted-foreground uppercase tracking-widest z-30">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <Database size={12} className="text-primary" />
                            <span>Sync Engine: Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={12} className="text-emerald-500" />
                            <span>Military Grade HIPAA Vault</span>
                        </div>
                    </div>
                    <div>NexusBiz v2.0 • Build ID: 7749-STABLE</div>
                </footer>
            </div>

            <OmniSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
        </div>
    );
};

export default DashboardLayout;
