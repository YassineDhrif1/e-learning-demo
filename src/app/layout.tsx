import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import type { Locale } from '@/i18n/translations';
import NavigationLoaderWrapper from '@/components/NavigationLoaderWrapper';
import DemoNoticeBanner from '@/components/DemoNoticeBanner';

export const metadata: Metadata = {
  title: 'E-Learning Portal (Demo)',
  description: 'E-Learning Demonstration Platform with Fictitious Data',
};

const VALID_LOCALES: Locale[] = ['ar', 'en', 'fr'];
const DEFAULT_LOCALE: Locale  = 'ar';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Read locale from cookie server-side so the very first render uses the correct locale.
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get('e-learning-locale')?.value as Locale | undefined;
  const initialLocale: Locale =
    cookieLocale && VALID_LOCALES.includes(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  const isRtl = initialLocale === 'ar';

  return (
    <html lang={initialLocale} dir={isRtl ? 'rtl' : 'ltr'}>
      <body>
        <LanguageProvider initialLocale={initialLocale}>
          <DemoNoticeBanner />
          <NavigationLoaderWrapper />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
