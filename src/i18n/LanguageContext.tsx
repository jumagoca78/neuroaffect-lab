import React, { createContext, useContext, useEffect, useState } from 'react';
import { LanguageCode, TRANSLATIONS, TranslationBundle } from './translations';

const LANG_STORAGE_KEY = 'neuroaffect_lab_lang_v1';

function detectInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'es' || saved === 'de') return saved;
  } catch {
    // ignore storage errors
  }
  const navLang = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase();
  if (navLang.startsWith('es')) return 'es';
  if (navLang.startsWith('de')) return 'de';
  return 'en';
}

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  t: TranslationBundle;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => undefined,
  t: TRANSLATIONS.en,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(() => detectInitialLanguage());

  const setLang = (next: LanguageCode) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): LanguageContextValue {
  return useContext(LanguageContext);
}
