
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';

import { ProfileProvider } from './context/ProfileContext';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './components/UI/ToastProvider';

// Lazy load components for performance
const Dashboard = React.lazy(() => import('./components/Dashboard/Dashboard'));
const PatientsList = React.lazy(() => import('./components/Patients/PatientsList'));
const PatientDetail = React.lazy(() => import('./components/Patients/PatientDetail'));
const CalendarView = React.lazy(() => import('./components/Calendar/CalendarView'));
const LabTracker = React.lazy(() => import('./components/Lab/LabTracker'));
const Settings = React.lazy(() => import('./components/Settings/Settings'));
const StaffDirectory = React.lazy(() => import('./components/Staff/StaffDirectory'));
const Financials = React.lazy(() => import('./components/Analytics/Financials'));
const WaitingListView = React.lazy(() => import('./components/WaitingList/WaitingListView'));
const ReportBuilder = React.lazy(() => import('./components/Reports/ReportBuilder'));
const ServicesList = React.lazy(() => import('./components/Services/ServicesList'));
const Chairside = React.lazy(() => import('./components/Chairside/Chairside'));
const Communications = React.lazy(() => import('./components/Communications/Communications'));

const App: React.FC = () => {
  return (
    <SettingsProvider>
      <ProfileProvider>
        <ToastProvider>
          <HashRouter>
            <React.Suspense fallback={
              <div className="h-screen w-screen flex items-center justify-center bg-slate-900">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-white font-black uppercase tracking-[0.3em] text-[10px]">Neural Practice Engine</p>
                </div>
              </div>
            }>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="/patients" element={<PatientsList />} />
                  <Route path="/patients/:id" element={<PatientDetail />} />
                  <Route path="/calendar" element={<CalendarView />} />
                  <Route path="/chairside" element={<Chairside />} />
                  <Route path="/waiting-list" element={<WaitingListView />} />
                  <Route path="/lab" element={<LabTracker />} />
                  <Route path="/analytics" element={<Financials />} />
                  <Route path="/reports" element={<ReportBuilder />} />
                  <Route path="/staff" element={<StaffDirectory />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/services" element={<ServicesList />} />
                  <Route path="/communications" element={<Communications />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </React.Suspense>
          </HashRouter>
        </ToastProvider>
      </ProfileProvider>
    </SettingsProvider>
  );
};

export default App;
