
import { useState, useCallback, useEffect } from 'react';
import { Language } from '../types';
import enTranslation from '../locales/en';
import frTranslation from '../locales/fr';
import arTranslation from '../locales/ar';

const TRANSLATIONS: Record<string, any> = {
  [Language.EN]: enTranslation,
  [Language.FR]: frTranslation,
  [Language.AR]: arTranslation
};

export const useLanguage = () => {
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    const saved = localStorage.getItem('nexus_lang');
    return (saved as Language) || Language.EN;
  });

  const setLanguage = useCallback((lang: Language) => {
    setCurrentLang(lang);
    localStorage.setItem('nexus_lang', lang);
    
    // Handle RTL
    if (lang === Language.AR) {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = lang;
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    // Legacy toggle support (cycles EN -> FR -> AR)
    setLanguage(currentLang === Language.EN ? Language.FR : currentLang === Language.FR ? Language.AR : Language.EN);
  }, [currentLang, setLanguage]);

  const t = useCallback((key: string): string => {
    const dictionary = TRANSLATIONS[currentLang];
    if (!dictionary) return key;
    return dictionary[key] || key;
  }, [currentLang]);

  // Initial effect to set dir
  useEffect(() => {
    if (currentLang === Language.AR) {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [currentLang]);

  return { currentLang, setLanguage, toggleLanguage, t };
};
