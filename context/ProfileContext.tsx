
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Doctor } from '../types';
import { DBService } from '../services/db';

interface ProfileContextType {
  activeDoctor: Doctor | null;
  setActiveDoctor: (doc: Doctor) => void;
  doctors: Doctor[];
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeDoctor, setActiveDoctor] = useState<Doctor | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    const allDoctors = DBService.getDoctors();
    setDoctors(allDoctors);
    
    const savedId = localStorage.getItem('nexus_active_profile');
    const savedDoc = allDoctors.find(d => d.id === savedId);
    
    if (savedDoc) {
      setActiveDoctor(savedDoc);
    } else if (allDoctors.length > 0) {
      setActiveDoctor(allDoctors[0]);
    }
  }, []);

  const handleSetDoctor = (doc: Doctor) => {
    setActiveDoctor(doc);
    localStorage.setItem('nexus_active_profile', doc.id);
  };

  return (
    <ProfileContext.Provider value={{ activeDoctor, setActiveDoctor: handleSetDoctor, doctors }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used within ProfileProvider');
  return context;
};
