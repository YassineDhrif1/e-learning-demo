'use client';

import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { LOCALES, type Locale } from '@/i18n/translations';

// Short labels shown in the dropdown button
const SHORT_LABELS: Record<Locale, string> = {
  ar: 'Ar',
  en: 'En',
  fr: 'Fr',
};

// Full labels shown in the dropdown list
const FULL_LABELS: Record<Locale, string> = {
  ar: 'العربية',
  en: 'English',
  fr: 'Français',
};

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (l: Locale) => {
    setLocale(l);
    setOpen(false);
  };

  return (
    <div className="lang-dropdown" ref={containerRef}>
      {/* Trigger button — shows only current language */}
      <button
        className="lang-dropdown-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
      >
        {SHORT_LABELS[locale]}
        <svg
          className={`lang-dropdown-chevron ${open ? 'lang-dropdown-chevron--open' : ''}`}
          width="12" height="12" viewBox="0 0 12 12" fill="none"
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Dropdown list */}
      {open && (
        <ul className="lang-dropdown-menu" role="listbox">
          {LOCALES.filter((l) => l !== locale).map((l) => (
            <li key={l} role="option" aria-selected={false}>
              <button
                className="lang-dropdown-item"
                onClick={() => handleSelect(l as Locale)}
              >
                <span className="lang-dropdown-short">{SHORT_LABELS[l as Locale]}</span>
                <span className="lang-dropdown-full">{FULL_LABELS[l as Locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
