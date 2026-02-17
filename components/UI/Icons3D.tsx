
import React from 'react';

// 3D Icon Components with SVG Gradients for Modern, Glossy Look
// These replace flat Lucide icons with styled 3D versions

interface Icon3DProps {
    size?: number;
    className?: string;
}

// Dashboard/Home Icon
export const DashboardIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="dashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <filter id="dashShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1" floodOpacity="0.3" />
            </filter>
        </defs>
        <rect x="3" y="3" width="7" height="7" rx="2" fill="url(#dashGrad)" filter="url(#dashShadow)" />
        <rect x="14" y="3" width="7" height="7" rx="2" fill="url(#dashGrad)" filter="url(#dashShadow)" opacity="0.8" />
        <rect x="3" y="14" width="7" height="7" rx="2" fill="url(#dashGrad)" filter="url(#dashShadow)" opacity="0.8" />
        <rect x="14" y="14" width="7" height="7" rx="2" fill="url(#dashGrad)" filter="url(#dashShadow)" opacity="0.6" />
    </svg>
);

// Patients Icon
export const PatientsIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="patGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
            <filter id="patShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="9" cy="7" r="4" fill="url(#patGrad)" filter="url(#patShadow)" />
        <circle cx="17" cy="7" r="3" fill="url(#patGrad)" filter="url(#patShadow)" opacity="0.7" />
        <path d="M2 21v-2a4 4 0 014-4h6a4 4 0 014 4v2" fill="url(#patGrad)" filter="url(#patShadow)" />
        <path d="M16 21v-2a3 3 0 013-3h2" fill="url(#patGrad)" opacity="0.6" />
    </svg>
);

// Calendar Icon
export const CalendarIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="calGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id="calTop" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <filter id="calShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <rect x="3" y="6" width="18" height="15" rx="3" fill="url(#calGrad)" filter="url(#calShadow)" />
        <rect x="3" y="6" width="18" height="4" rx="2" fill="url(#calTop)" />
        <line x1="8" y1="3" x2="8" y2="8" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="3" x2="16" y2="8" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <rect x="7" y="13" width="3" height="3" rx="0.5" fill="white" opacity="0.9" />
        <rect x="11" y="13" width="3" height="3" rx="0.5" fill="white" opacity="0.7" />
    </svg>
);

// Chairside Icon
export const ChairsideIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="chairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <filter id="chairShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M19 9V6a2 2 0 00-2-2H7a2 2 0 00-2 2v3" fill="url(#chairGrad)" filter="url(#chairShadow)" />
        <rect x="4" y="9" width="16" height="6" rx="2" fill="url(#chairGrad)" filter="url(#chairShadow)" />
        <path d="M6 15v5M18 15v5" stroke="url(#chairGrad)" strokeWidth="2" strokeLinecap="round" />
        <path d="M4 9h16" stroke="white" strokeWidth="1" opacity="0.5" />
    </svg>
);

// Communications / WhatsApp Icon
export const CommsIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="commsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
            <filter id="commsShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" fill="url(#commsGrad)" filter="url(#commsShadow)" />
        <circle cx="9" cy="12" r="1" fill="white" />
        <circle cx="12" cy="12" r="1" fill="white" />
        <circle cx="15" cy="12" r="1" fill="white" />
    </svg>
);

// Services Icon
export const ServicesIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="servGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#db2777" />
            </linearGradient>
            <filter id="servShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <rect x="3" y="5" width="18" height="14" rx="2" fill="url(#servGrad)" filter="url(#servShadow)" />
        <line x1="3" y1="10" x2="21" y2="10" stroke="white" strokeWidth="1" opacity="0.4" />
        <line x1="8" y1="5" x2="8" y2="19" stroke="white" strokeWidth="1" opacity="0.3" />
        <circle cx="5.5" cy="7.5" r="1" fill="white" opacity="0.7" />
        <rect x="10" y="12" width="8" height="2" rx="1" fill="white" opacity="0.6" />
        <rect x="10" y="15" width="5" height="2" rx="1" fill="white" opacity="0.4" />
    </svg>
);

// Wait List / Clock Icon
export const WaitListIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="waitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <filter id="waitShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="12" cy="12" r="9" fill="url(#waitGrad)" filter="url(#waitShadow)" />
        <circle cx="12" cy="12" r="7" fill="white" opacity="0.2" />
        <line x1="12" y1="7" x2="12" y2="12" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <line x1="12" y1="12" x2="16" y2="14" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

// Lab Icon
export const LabIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="labGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
            <filter id="labShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <rect x="4" y="4" width="16" height="16" rx="3" fill="url(#labGrad)" filter="url(#labShadow)" />
        <rect x="7" y="7" width="4" height="4" rx="1" fill="white" opacity="0.8" />
        <rect x="13" y="7" width="4" height="4" rx="1" fill="white" opacity="0.6" />
        <rect x="7" y="13" width="4" height="4" rx="1" fill="white" opacity="0.6" />
        <rect x="13" y="13" width="4" height="4" rx="1" fill="white" opacity="0.4" />
    </svg>
);

// Staff Icon
export const StaffIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="staffGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <filter id="staffShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <rect x="2" y="7" width="20" height="13" rx="2" fill="url(#staffGrad)" filter="url(#staffShadow)" />
        <rect x="6" y="4" width="12" height="5" rx="2" fill="url(#staffGrad)" filter="url(#staffShadow)" />
        <rect x="9" y="17" width="6" height="2" rx="1" fill="white" opacity="0.6" />
        <circle cx="12" cy="11" r="2" fill="white" opacity="0.8" />
    </svg>
);

// Analytics Icon
export const AnalyticsIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="anaGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <filter id="anaShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <rect x="4" y="14" width="4" height="6" rx="1" fill="url(#anaGrad)" filter="url(#anaShadow)" />
        <rect x="10" y="10" width="4" height="10" rx="1" fill="url(#anaGrad)" filter="url(#anaShadow)" opacity="0.85" />
        <rect x="16" y="5" width="4" height="15" rx="1" fill="url(#anaGrad)" filter="url(#anaShadow)" opacity="0.7" />
        <path d="M4 9l5-4 4 3 7-5" stroke="url(#anaGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// Reports Icon
export const ReportsIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="repGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <filter id="repShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" fill="url(#repGrad)" filter="url(#repShadow)" />
        <path d="M14 2v6h6" fill="white" opacity="0.3" />
        <line x1="8" y1="13" x2="16" y2="13" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <line x1="8" y1="17" x2="14" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    </svg>
);

// Settings Icon
export const SettingsIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="setGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <filter id="setShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="12" cy="12" r="3" fill="white" />
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="url(#setGrad)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="12" r="8" stroke="url(#setGrad)" strokeWidth="2" fill="none" filter="url(#setShadow)" />
    </svg>
);

// Search Icon
export const SearchIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="srchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <filter id="srchShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="11" cy="11" r="7" stroke="url(#srchGrad)" strokeWidth="3" fill="none" filter="url(#srchShadow)" />
        <line x1="16" y1="16" x2="21" y2="21" stroke="url(#srchGrad)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="11" cy="11" r="3" fill="url(#srchGrad)" opacity="0.3" />
    </svg>
);

// File/Folder Icon
export const FileIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="fileGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <filter id="fileShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V6z" fill="url(#fileGrad)" filter="url(#fileShadow)" />
        <rect x="5" y="10" width="14" height="8" rx="1" fill="white" opacity="0.2" />
    </svg>
);

// Plus/Add Icon
export const PlusIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="plusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#0891b2" />
            </linearGradient>
            <filter id="plusShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="12" cy="12" r="9" fill="url(#plusGrad)" filter="url(#plusShadow)" />
        <line x1="12" y1="8" x2="12" y2="16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="8" y1="12" x2="16" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
);

// Refresh/Sync Icon
export const RefreshIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="refGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
            <filter id="refShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M21 12a9 9 0 11-2.64-6.36" stroke="url(#refGrad)" strokeWidth="2.5" strokeLinecap="round" fill="none" filter="url(#refShadow)" />
        <path d="M21 3v6h-6" stroke="url(#refGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// Check/Confirm Icon
export const CheckIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="checkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
            <filter id="checkShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="12" cy="12" r="9" fill="url(#checkGrad)" filter="url(#checkShadow)" />
        <path d="M8 12l3 3 5-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// Close/X Icon
export const CloseIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="closeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <filter id="closeShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="12" cy="12" r="9" fill="url(#closeGrad)" filter="url(#closeShadow)" />
        <line x1="9" y1="9" x2="15" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="15" y1="9" x2="9" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
);

// Question/Help Icon
export const HelpIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="helpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <filter id="helpShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <circle cx="12" cy="12" r="9" fill="url(#helpGrad)" filter="url(#helpShadow)" />
        <path d="M9.5 9a2.5 2.5 0 015 0c0 1.5-2.5 2-2.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="12" cy="16" r="1" fill="white" />
    </svg>
);

// Save Icon
export const SaveIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="saveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <filter id="saveShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" fill="url(#saveGrad)" filter="url(#saveShadow)" />
        <rect x="7" y="3" width="7" height="6" rx="1" fill="white" opacity="0.3" />
        <rect x="7" y="14" width="10" height="4" rx="1" fill="white" opacity="0.5" />
    </svg>
);

// Edit/Pencil Icon
export const EditIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="editGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <filter id="editShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" fill="url(#editGrad)" filter="url(#editShadow)" />
        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" fill="url(#editGrad)" filter="url(#editShadow)" />
    </svg>
);

// Trash/Delete Icon
export const TrashIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="trashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <filter id="trashShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="url(#trashGrad)" strokeWidth="2" strokeLinecap="round" />
        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" fill="url(#trashGrad)" filter="url(#trashShadow)" />
        <line x1="10" y1="11" x2="10" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <line x1="14" y1="11" x2="14" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </svg>
);

// Warning/Alert Icon
export const WarningIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="warnGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <filter id="warnShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" fill="url(#warnGrad)" filter="url(#warnShadow)" />
        <line x1="12" y1="9" x2="12" y2="13" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="12" cy="17" r="1.2" fill="white" />
    </svg>
);

// Send Icon
export const SendIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="sendGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <filter id="sendShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" fill="url(#sendGrad)" filter="url(#sendShadow)" />
    </svg>
);

// Eye/View Icon
export const EyeIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="eyeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <filter id="eyeShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" fill="url(#eyeGrad)" filter="url(#eyeShadow)" />
        <circle cx="12" cy="12" r="3" fill="white" />
    </svg>
);

// Filter Icon
export const FilterIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="filterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <filter id="filterShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" fill="url(#filterGrad)" filter="url(#filterShadow)" />
    </svg>
);

// QR Icon
export const QrIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="qrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <filter id="qrShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M3 3h7v7H3V3zm11 0h7v7h-7V3zm0 11h7v7h-7v-7zM3 14h7v7H3v-7z" fill="url(#qrGrad)" filter="url(#qrShadow)" />
        <rect x="5" y="5" width="3" height="3" fill="white" opacity="0.4" />
        <rect x="16" y="5" width="3" height="3" fill="white" opacity="0.4" />
        <rect x="5" y="16" width="3" height="3" fill="white" opacity="0.4" />
    </svg>
);

// Arrow Icon
export const ArrowIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="arrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <filter id="arrowShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="url(#arrowGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#arrowShadow)" />
    </svg>
);

// Activity Icon
export const ActivityIcon3D: React.FC<Icon3DProps> = ({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <defs>
            <linearGradient id="actGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <filter id="actShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.35" />
            </filter>
        </defs>
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="url(#actGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#actShadow)" />
    </svg>
);

export default {
    DashboardIcon3D,
    PatientsIcon3D,
    CalendarIcon3D,
    ChairsideIcon3D,
    CommsIcon3D,
    ServicesIcon3D,
    WaitListIcon3D,
    LabIcon3D,
    StaffIcon3D,
    AnalyticsIcon3D,
    ReportsIcon3D,
    SettingsIcon3D,
    SearchIcon3D,
    FileIcon3D,
    PlusIcon3D,
    RefreshIcon3D,
    CheckIcon3D,
    CloseIcon3D,
    HelpIcon3D,
    SaveIcon3D,
    EditIcon3D,
    TrashIcon3D,
    WarningIcon3D,
    SendIcon3D,
    EyeIcon3D,
    FilterIcon3D,
    QrIcon3D,
    ArrowIcon3D,
    ActivityIcon3D,
};
