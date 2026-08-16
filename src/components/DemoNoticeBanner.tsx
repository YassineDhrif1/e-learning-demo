'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function DemoNoticeBanner() {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="demo-global-banner">
      <div className="demo-global-banner-inner">
        <span className="demo-global-banner-badge">
          {t('fictitiousDataBadge')}
        </span>
        <span className="demo-global-banner-text">
          {t('demoBannerText')}
        </span>
        <button
          type="button"
          className="demo-global-banner-close"
          onClick={() => setDismissed(true)}
          aria-label="Close demo notice"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
