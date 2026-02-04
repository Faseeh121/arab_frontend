import { useState, useEffect } from 'react';

/**
 * Custom hook to manage language state and RTL detection
 * @returns {Object} Language state with currentLang and isRTL
 */
const useLanguage = () => {
  const [currentLang, setCurrentLang] = useState('en');
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    // Get language from localStorage or default to 'en'
    const savedLang = localStorage.getItem('preferred_language') || 'en';
    setCurrentLang(savedLang);
    
    // Determine RTL based on language code
    const rtlLanguages = ['ar', 'ur'];
    setIsRTL(rtlLanguages.includes(savedLang));

    // Update document attributes
    document.documentElement.lang = savedLang;
    document.documentElement.dir = rtlLanguages.includes(savedLang) ? 'rtl' : 'ltr';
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

  return {
    currentLang,
    isRTL,
    changeLanguage,
  };
};

export { useLanguage };
