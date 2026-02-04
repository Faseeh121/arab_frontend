import React from 'react';

/**
 * Badge to indicate translation status
 */
const TranslationBadge = ({ isTranslated, translationStatus, language }) => {
  if (language === 'en' || !isTranslated) {
    return null; // Don't show badge for original content
  }

  const isAuto = translationStatus === 'auto';
  
  return (
    <span 
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
        isAuto 
          ? 'bg-blue-100 text-blue-800' 
          : 'bg-green-100 text-green-800'
      }`}
      title={isAuto ? 'Auto-translated by AI' : 'Manually translated'}
    >
      {isAuto ? '🤖' : '✍️'}
      <span>{isAuto ? 'Auto-translated' : 'Translated'}</span>
    </span>
  );
};

/**
 * Badge to show current language
 */
export const LanguageBadge = ({ language, isRTL }) => {
  if (!language) return null;

  return (
    <span 
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800"
      title={`Content in ${language.name}`}
    >
      <span>{language.flag_emoji}</span>
      <span>{language.name}</span>
      {isRTL && <span className="text-[10px]">RTL</span>}
    </span>
  );
};

export default TranslationBadge;
