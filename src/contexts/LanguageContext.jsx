import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState('en');
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    // Get language from localStorage or default to 'en'
    const savedLang = localStorage.getItem('preferred_language') || 'en';
    changeLanguage(savedLang);
  }, []);

  const changeLanguage = (langCode) => {
    setCurrentLang(langCode);
    localStorage.setItem('preferred_language', langCode);
    
    const rtlLanguages = ['ar', 'ur'];
    const isRtlLang = rtlLanguages.includes(langCode);
    setIsRTL(isRtlLang);

    // Update document attributes
    document.documentElement.lang = langCode;
    document.documentElement.dir = isRtlLang ? 'rtl' : 'ltr';
  };

  return (
    <LanguageContext.Provider value={{ currentLang, isRTL, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
