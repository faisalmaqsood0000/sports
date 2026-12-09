import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  LanguageCode,
  LANGUAGES,
  LanguageOption,
  TRANSLATIONS,
  TranslationDict,
} from './translations';

interface LanguageContextValue {
  language: LanguageCode;
  languageMeta: LanguageOption;
  isRtl: boolean;
  setLanguage: (code: LanguageCode) => void;
  t: TranslationDict;
}

const STORAGE_KEY = 'bsiptv_lang';

const defaultMeta = LANGUAGES[0];

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  languageMeta: defaultMeta,
  isRtl: false,
  setLanguage: () => {},
  t: TRANSLATIONS.en,
});

function readInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(readInitialLanguage);

  const languageMeta = useMemo(
    () => LANGUAGES.find((l) => l.code === language) || defaultMeta,
    [language]
  );

  const isRtl = languageMeta.dir === 'rtl';

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language === 'en' ? 'en-GB' : language;
      document.documentElement.dir = languageMeta.dir;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language, languageMeta.dir]);

  const setLanguage = (code: LanguageCode) => {
    if (code in TRANSLATIONS) {
      setLanguageState(code);
    }
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      languageMeta,
      isRtl,
      setLanguage,
      t: TRANSLATIONS[language],
    }),
    [language, languageMeta, isRtl]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
