
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './components/Dashboard/Dashboard';
import PatientsList from './components/Patients/PatientsList';
import PatientDetail from './components/Patients/PatientDetail';
import CalendarView from './components/Calendar/CalendarView';
import LabTracker from './components/Lab/LabTracker';
import Settings from './components/Settings/Settings';
import StaffDirectory from './components/Staff/StaffDirectory';
import Financials from './components/Analytics/Financials';

import WaitingListView from './components/WaitingList/WaitingListView';
import ReportBuilder from './components/Reports/ReportBuilder';
import ServicesList from './components/Services/ServicesList';
import Chairside from './components/Chairside/Chairside';
import Communications from './components/Communications/Communications';
import { ProfileProvider } from './context/ProfileContext';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './components/UI/ToastProvider';

const App: React.FC = () => {
  return (
    <SettingsProvider>
      <ProfileProvider>
        <ToastProvider>
          <HashRouter>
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
          </HashRouter>
        </ToastProvider>
      </ProfileProvider>
    </SettingsProvider>
  );
};

export default App;
