'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StudentAuthService } from '@/services/student-auth.service';
import { useLanguage } from '@/context/LanguageContext';
import { mapErrorCode } from '@/utils/errorMapper';

export default function StudentRegisterPage() {
  const [form, setForm] = useState({
    name: '',
    lastname: '',
    email: '',
    password: '',
    phone_number: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t, locale } = useLanguage();

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const validate = (): string | null => {
    if (!form.name.trim()) return t('firstNameRequired');
    if (!form.lastname.trim()) return t('lastNameRequired');
    if (!form.email.trim()) return t('emailRequired');
    if (!form.password || form.password.length < 6) return t('passwordRequired');
    if (!form.phone_number.trim()) return t('phoneRequired');
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await StudentAuthService.register(form);
      setSuccess(t('registerSuccess'));
      // Redirect to login after short delay
      setTimeout(() => router.push('/student/login'), 1500);
    } catch (err: any) {
      setError(mapErrorCode(err.message, locale));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="glass-card" style={{ maxWidth: '500px' }}>
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: 'var(--main-color-light)', display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem'
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--main-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
        </div>
        <h1 className="title">{t('studentRegisterTitle')}</h1>
        <p className="subtitle">{t('studentRegisterSubtitle')}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="input-group">
              <label className="input-label" htmlFor="reg-name">{t('firstName')}</label>
              <input
                id="reg-name"
                type="text"
                className="input-field"
                value={form.name}
                onChange={handleChange('name')}
                required
              />
            </div>
            <div className="input-group">
              <label className="input-label" htmlFor="reg-lastname">{t('lastName')}</label>
              <input
                id="reg-lastname"
                type="text"
                className="input-field"
                value={form.lastname}
                onChange={handleChange('lastname')}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-email">{t('email')}</label>
            <input
              id="reg-email"
              type="email"
              className="input-field"
              value={form.email}
              onChange={handleChange('email')}
              placeholder={t('studentEmailPlaceholder')}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-password">{t('password')}</label>
            <input
              id="reg-password"
              type="password"
              className="input-field"
              value={form.password}
              onChange={handleChange('password')}
              placeholder={t('passwordPlaceholder')}
              required
              minLength={6}
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-phone">{t('phone')}</label>
            <input
              id="reg-phone"
              type="tel"
              className="input-field"
              value={form.phone_number}
              onChange={handleChange('phone_number')}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? t('creating') : t('studentRegister')}
          </button>
        </form>

        <p style={{
          textAlign: 'center', marginTop: '1.25rem',
          fontSize: '0.875rem', color: 'var(--text-secondary)'
        }}>
          {t('alreadyHaveAccount')}{' '}
          <a href="/student/login" style={{
            color: 'var(--main-color)', fontWeight: 600,
            textDecoration: 'none'
          }}>
            {t('signIn')}
          </a>
        </p>
      </div>
    </div>
  );
}
