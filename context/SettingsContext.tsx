
import React, { createContext, useContext, useState, useEffect } from 'react';

export type NavLayout = 'top' | 'side';
export type Theme = 'light' | 'dark' | 'system';

interface SettingsContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    navLayout: NavLayout;
    setNavLayout: (layout: NavLayout) => void;
    dashboardWidgets: string[];
    setDashboardWidgets: (widgets: string[]) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>(() => {
        const saved = localStorage.getItem('nexus_theme');
        return (saved as Theme) || 'dark';
    });

    const [navLayout, setNavLayout] = useState<NavLayout>(() => {
        const saved = localStorage.getItem('nexus_nav_layout');
        return (saved as NavLayout) || 'top';
    });

    const [dashboardWidgets, setDashboardWidgets] = useState<string[]>(() => {
        const saved = localStorage.getItem('nexus_dashboard_widgets');
        return saved ? JSON.parse(saved) : ['huddle', 'revenue', 'flow', 'patients', 'lab'];
    });

    useEffect(() => {
        localStorage.setItem('nexus_theme', theme);
        const root = window.document.documentElement;
        const isDark =
            theme === 'dark' ||
            (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

        if (isDark) {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.add('light');
            root.classList.remove('dark');
        }
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('nexus_nav_layout', navLayout);
    }, [navLayout]);

    useEffect(() => {
        localStorage.setItem('nexus_dashboard_widgets', JSON.stringify(dashboardWidgets));
    }, [dashboardWidgets]);

    return (
        <SettingsContext.Provider value={{
            theme, setTheme,
            navLayout, setNavLayout,
            dashboardWidgets, setDashboardWidgets
        }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
