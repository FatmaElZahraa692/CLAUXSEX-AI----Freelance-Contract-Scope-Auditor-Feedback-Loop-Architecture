import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS, type Language, type ThemeMode, type Translations } from '../i18n/translations';

interface PreferencesContextValue {
  lang: Language;
  isRtl: boolean;
  theme: ThemeMode;
  t: Translations;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const THEME_STORAGE_KEY = 'clausex-theme';
const LANG_STORAGE_KEY = 'clausex-lang';

function readStoredTheme(): ThemeMode {
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return 'dark';
}

function readStoredLang(): Language {
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (val === 'en' || val === 'ar') return val;
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return 'en';
}

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [lang, setLang] = useState<Language>(readStoredLang);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      lang,
      isRtl: lang === 'ar',
      theme,
      t: TRANSLATIONS[lang],
      setLang,
      toggleLang: () => setLang((prev) => (prev === 'en' ? 'ar' : 'en')),
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [lang, theme]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    return {
      lang: 'en',
      isRtl: false,
      theme: 'dark',
      t: TRANSLATIONS.en,
      setLang: () => {},
      toggleLang: () => {},
      setTheme: () => {},
      toggleTheme: () => {},
    };
  }
  return ctx;
}
