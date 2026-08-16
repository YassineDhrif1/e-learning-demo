'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Locale, translations, LOCALES } from '@/i18n/translations';

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const RTL_LOCALES: Locale[] = ['ar'];
const COOKIE_NAME   = 'e-learning-locale';
const STORAGE_KEY   = 'e-learning-locale';
const DEFAULT_LOCALE: Locale = 'ar';
/** Cookie max-age: 1 year in seconds */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Write locale to both cookie (server-readable → no hydration mismatch) and localStorage (legacy fallback). */
function persistLocale(locale: Locale) {
  // Cookie: sent with every request, readable by Next.js server components
  try {
    document.cookie = `${COOKIE_NAME}=${locale}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch { /* ignore */ }
  // localStorage: fast client-side read (belt-and-suspenders)
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch { /* ignore */ }
}

interface LanguageProviderProps {
  children: React.ReactNode;
  /** Injected by the server layout from the cookie — guarantees server/client parity. */
  initialLocale?: Locale;
}

export function LanguageProvider({ children, initialLocale = DEFAULT_LOCALE }: LanguageProviderProps) {
  /**
   * We initialise directly with `initialLocale` (which the server read from the cookie).
   * Server and client therefore agree on the very first render → no hydration mismatch.
   * No lazy-initialiser trick needed, no useEffect needed just to "fix" the locale.
   */
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // Keep <html> lang/dir in sync (the server already set them, but we maintain them on navigations).
  useEffect(() => {
    const isRTL = RTL_LOCALES.includes(locale);
    document.documentElement.setAttribute('lang', locale);
    document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
  }, [locale]);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    persistLocale(newLocale);
  }, []);

  const t = useCallback(
    (key: string): string => translations[locale][key] ?? key,
    [locale]
  );

  const isRTL = RTL_LOCALES.includes(locale);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
}
