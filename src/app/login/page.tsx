'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/services/auth.service';
import { useLanguage } from '@/context/LanguageContext';
import { mapErrorCode } from '@/utils/errorMapper';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t, locale } = useLanguage();

  const redirectToDashboard = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/dashboard';
    }
  };

  // If already logged in, redirect to dashboard
  useEffect(() => {
    AuthService.getMe()
      .then(() => redirectToDashboard())
      .catch(() => {/* not authenticated, stay on login */});
  }, []);

  const handleAutoFill = () => {
    setEmail('admin@demo.com');
    setPassword('demo123');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await AuthService.login(email, password);
      redirectToDashboard();
    } catch (err: any) {
      setError(mapErrorCode(err.message, locale));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ flexDirection: 'column', gap: '1rem' }}>
      <div className="glass-card">
        <h1 className="title">{t('welcomeBack')}</h1>
        <p className="subtitle">{t('loginSubtitle')}</p>

        {/* Demo Account Box */}
        <div className="demo-account-card">
          <div className="demo-account-header">
            <span>🔑</span> {t('demoAdminTitle')}
          </div>
          <p className="demo-account-subtitle">{t('demoAccountSubtitle')}</p>
          <div className="demo-credentials-box">
            <div className="demo-credential-row">
              <span className="demo-credential-label">{t('demoEmailLabel')}</span>
              <span className="demo-credential-value">admin@demo.com</span>
            </div>
            <div className="demo-credential-row">
              <span className="demo-credential-label">{t('demoPasswordLabel')}</span>
              <span className="demo-credential-value">demo123</span>
            </div>
          </div>
          <button type="button" onClick={handleAutoFill} className="demo-autofill-btn">
            ⚡ {t('demoAutoFillBtn')}
          </button>
        </div>

        {/* Wahmiya Warning Box */}
        <div className="demo-warning-box">
          <span className="demo-warning-icon">⚠️</span>
          <div>
            <strong>{t('fictitiousDataBadge')}</strong>
            <p style={{ marginTop: '0.2rem', margin: 0 }}>{t('fictitiousDataNotice')}</p>
          </div>
        </div>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label" htmlFor="email">{t('email')}</label>
            <input
              id="email"
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">{t('password')}</label>
            <input
              id="password"
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? t('signingIn') : t('signIn')}
          </button>
        </form>
      </div>
    </div>
  );
}
