import { translations, type Locale } from '@/i18n/translations';

/**
 * Maps a backend error code (e.g. "EMAIL_ALREADY_IN_USE") to a
 * translated message in the current locale.
 *
 * Best practice: backend returns machine-readable codes, frontend translates.
 * This keeps the backend language-agnostic and localisation a UI concern.
 *
 * If the code has no translation, falls back to the raw message so nothing is hidden.
 */
export function mapErrorCode(rawMessage: string, locale: Locale): string {
  const dict = translations[locale];
  const message = rawMessage?.trim() || '';

  if (!message) return '';

  if (dict[message]) return dict[message];

  const normalizedKey = message
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (dict[normalizedKey]) return dict[normalizedKey];

  const compactKey = message
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();

  if (dict[compactKey]) return dict[compactKey];

  return message;
}
