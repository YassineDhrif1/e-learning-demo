'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { StudentAuthService } from '@/services/student-auth.service';
import { useLanguage } from '@/context/LanguageContext';
import { mapErrorCode } from '@/utils/errorMapper';

export default function StudentLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t, locale } = useLanguage();

  const redirectToStudentDashboard = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/student/dashboard';
    }
  };

  // If already logged in, redirect to student dashboard
  useEffect(() => {
    StudentAuthService.getMe()
      .then(() => redirectToStudentDashboard())
      .catch(() => {/* not authenticated, stay on login */});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await StudentAuthService.login(email, password);
      redirectToStudentDashboard();
    } catch (err: any) {
      setError(mapErrorCode(err.message, locale));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="glass-card" style={{ maxWidth: '440px' }}>
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: 'var(--main-color-light)', display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem'
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--main-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
        </div>
        <h1 className="title">{t('studentWelcome')}</h1>
        <p className="subtitle">{t('studentLoginSubtitle')}</p>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label" htmlFor="student-email">{t('email')}</label>
            <input
              id="student-email"
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('studentEmailPlaceholder')}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="student-password">{t('password')}</label>
            <input
              id="student-password"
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

        <p style={{
          textAlign: 'center', marginTop: '1.25rem',
          fontSize: '0.875rem', color: 'var(--text-secondary)'
        }}>
          {t('noAccountYet')}{' '}
          <a href="/student/register" style={{
            color: 'var(--main-color)', fontWeight: 600,
            textDecoration: 'none'
          }}>
            {t('registerNow')}
          </a>
        </p>
      </div>
    </div>
  );
}
