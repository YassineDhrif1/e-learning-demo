'use client';

import React from 'react';
import DashboardSidebar from './DashboardSidebar';
import { useLanguage } from '@/context/LanguageContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { locale } = useLanguage();
  const isRtl = locale === 'ar';

  return (
    <div style={{ display: 'flex', height: '100vh', flexDirection: isRtl ? 'row-reverse' : 'row', width: '100%', overflow: 'hidden' }}>
      <DashboardSidebar />
      <main style={{ flex: 1, minWidth: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', width: '100%' }}>{children}</main>
    </div>
  );
}
