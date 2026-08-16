'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { StudentAuthService } from '@/services/student-auth.service';
import { StudentAccessService } from '@/services/student-access.service';
import { NotificationService } from '@/services/notification.service';
import { useLanguage } from '@/context/LanguageContext';
import { mapErrorCode } from '@/utils/errorMapper';
import LanguageSwitcher from '@/components/LanguageSwitcher';

type StudentProfile = {
  id?: string;
  name: string;
  lastname: string;
  email: string;
  phone_number: string;
};

type SubjectAccess = {
  id: string;
  gradeId: string;
  subjectCode: string;
  expiresAt?: string;
  subjectName?: string;
};

export default function StudentDashboardPage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // New state variables for code redemption and subjects
  const [accessCode, setAccessCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [subjects, setSubjects] = useState<SubjectAccess[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [markingAsRead, setMarkingAsRead] = useState(false);

  const router = useRouter();
  const { t, locale } = useLanguage();

  const fetchSubjects = async () => {
    setLoadingSubjects(true);
    try {
      const data = await StudentAccessService.getMySubjects();
      setSubjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSubjects(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const data = await NotificationService.getStudentNotifications(5, 0);
      const latest = data.notifications || data || [];
      setNotifications(latest);
      setNotificationCount(await NotificationService.getStudentUnreadCount());
    } catch (err) {
      console.error('Failed to load student notifications', err);
    }
  };

  const getNotificationTitle = (notification: any) => {
    const title = notification?.title || '';
    if (title === 'teacher_comment_reply') return t('teacherReplyNotification');
    if (title === 'student_comment_reply') return t('studentReplyNotification');
    if (title === 'New student comment' || title === 'new_student_comment') return t('newStudentCommentNotification');
    if (title === 'announcement' || title === 'Announcement') return t('announcementNotification');
    return title || t('notification');
  };

  const shouldHideNotificationContent = (notification: any) => {
    const title = notification?.title || '';
    return title === 'teacher_comment_reply' || title === 'student_comment_reply' || title === 'New student comment' || title === 'new_student_comment';
  };

  const handleNotificationBellClick = async () => {
    const nextState = !showNotificationModal;
    setShowNotificationModal(nextState);
    if (nextState && notificationCount > 0) {
      setMarkingAsRead(true);
      try {
        for (const notification of notifications) {
          if (!notification.read) {
            await NotificationService.markAsRead(notification.id, 'student');
          }
        }
        setNotificationCount(0);
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      } catch (err) {
        console.error('Failed to mark notifications as read', err);
      } finally {
        setMarkingAsRead(false);
      }
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await StudentAuthService.getMe();
        setStudent(data);
        fetchSubjects();
        fetchNotifications();
      } catch (err) {
        console.error('Auth check failed:', err);
        // Hard redirect to login page
        if (typeof window !== 'undefined') {
          window.location.href = '/student/login';
        }
      }
    };
    checkAuth();
  }, []);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setRedeeming(true);

    try {
      await StudentAccessService.redeemCode(accessCode);
      setSuccess(t('codeRedeemedSuccessfully'));
      setAccessCode('');
      fetchSubjects(); // Refresh subjects list
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(mapErrorCode(message, locale));
    } finally {
      setRedeeming(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await StudentAuthService.logout();
      router.push('/student/login');
    } catch {
      setLoggingOut(false);
    }
  };

  if (!student) {
    return (
      <div className="container">
        <div className="glass-card" style={{ textAlign: 'center', maxWidth: '500px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>{t('signingIn')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-dashboard-shell" style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* Top Bar */}
      <div className="student-dashboard-topbar-wrap" style={{ padding: '1rem 1.5rem' }}>
        <div className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'var(--main-color-light)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--main-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                <path d="M6 12v5c3 3 9 3 12 0v-5"/>
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-color)' }}>
                {t('studentDashboard')}
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {student.name} {student.lastname}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button 
                className="btn-secondary" 
                style={{ minWidth: '44px', padding: '0.7rem 0.75rem' }} 
                aria-label={t('notifications')}
                onClick={handleNotificationBellClick}
              >
                🔔
              </button>
              {notificationCount > 0 && (
                <span style={{ position: 'absolute', top: '-6px', right: '-4px', background: '#ef4444', color: '#fff', borderRadius: '999px', padding: '2px 6px', fontSize: '0.68rem', fontWeight: 700 }}>
                  {notificationCount}
                </span>
              )}
            </div>
            <LanguageSwitcher />
            <button className="btn-secondary" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? t('loggingOut') : t('logout')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="student-dashboard-main" style={{ padding: '0 1.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Wahmiya Warning Box */}
        <div className="demo-warning-box" style={{ margin: 0 }}>
          <span className="demo-warning-icon">⚠️</span>
          <div>
            <strong>{t('fictitiousDataBadge')}</strong>
            <p style={{ marginTop: '0.2rem', margin: 0 }}>{t('studentDemoNotice')}</p>
          </div>
        </div>

        <div className="student-dashboard-hero-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {/* Welcome & Redeem Section */}
          <div className="glass-card" style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-color)', marginBottom: '0.5rem' }}>
              {t('welcomeStudent')}, {student.name}!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {t('studentDashboardMessage')}
            </p>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-color)', marginBottom: '1rem' }}>
                {t('redeemAccessCode')}
              </h3>
              <form onSubmit={handleRedeem}>
                <div className="input-group">
                  <input
                    type="text"
                    className="input-field"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder={t('enterCodePlaceholder')}
                    required
                    style={{ letterSpacing: '2px', fontFamily: 'monospace', textTransform: 'uppercase' }}
                  />
                </div>
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}
                <button type="submit" className="btn-primary" disabled={redeeming} style={{ marginTop: '0.5rem' }}>
                  {redeeming ? t('processing') : t('redeemCodeBtn')}
                </button>
              </form>
            </div>
          </div>

          {/* Student Info Card */}
          <div className="glass-card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-color)', marginBottom: '1rem' }}>
              {t('studentProfile')}
            </h3>
            <div style={{
              background: 'var(--bg-input)', borderRadius: '0.75rem',
              padding: '1.25rem', textAlign: 'left'
            }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>
                  {t('firstName')}
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-color)' }}>{student.name}</p>
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>
                  {t('lastName')}
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-color)' }}>{student.lastname}</p>
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>
                  {t('email')}
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-color)' }}>{student.email}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>
                  {t('phone')}
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-color)' }}>{student.phone_number}</p>
              </div>
            </div>
          </div>
        </div>

        {/* My Subjects Section */}
        <div className="glass-card" style={{ width: '100%', maxWidth: 'none' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-color)', marginBottom: '1.5rem' }}>
            {t('mySubjects')}
          </h3>
          
          {loadingSubjects ? (
            <p style={{ color: 'var(--text-secondary)' }}>{t('loadingSubjects')}</p>
          ) : subjects.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--bg-input)', borderRadius: '0.75rem' }}>
              <p style={{ color: 'var(--text-secondary)' }}>{t('noUnlockedSubjects')}</p>
            </div>
          ) : (
            <div className="student-subject-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {subjects.map((access: SubjectAccess) => (
                <button
                  key={access.id}
                  type="button"
                  style={{
                    border: 'none',
                    borderRadius: '1.2rem',
                    padding: '1.2rem 1.15rem',
                    background: 'linear-gradient(135deg, #4f46e5 0%, #2563eb 100%)',
                    color: '#ffffff',
                    textAlign: 'left',
                    width: '100%',
                    minHeight: '155px',
                    font: 'inherit',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 12px 28px rgba(37, 99, 235, 0.25)',
                    fontWeight: 700,
                  }}
                  className="subject-card"
                  onClick={() => router.push(`/student/subject/${access.gradeId}/${access.subjectCode}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.65rem' }}>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                      {t(`subj_${access.subjectCode}`)}
                    </h4>
                    <span style={{ fontSize: '0.72rem', padding: '0.28rem 0.65rem', background: 'rgba(255,255,255,0.18)', color: '#ffffff', borderRadius: '999px', fontWeight: 700, border: '1px solid rgba(255,255,255,0.2)' }}>
                      {access.subjectCode}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', marginBottom: '1rem', flex: 1, lineHeight: 1.5 }}>
                    {access.subjectName || t('mySubjects')}
                  </p>

                  <div style={{ 
                    marginTop: 'auto', 
                    paddingTop: '0.8rem', 
                    borderTop: '1px solid rgba(255,255,255,0.22)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)' }}>
                      {access.expiresAt ? (
                        <>
                          {t('expiresAt')}: <span style={{ fontWeight: 700, color: '#ffffff' }}>{new Date(access.expiresAt).toLocaleDateString()}</span>
                        </>
                      ) : (
                        <span style={{ fontWeight: 700, color: '#ffffff' }}>{t('mySubjects')}</span>
                      )}
                    </div>
                    <div style={{ color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800 }}>
                      <span>{t('open')}</span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notification Modal */}
      {showNotificationModal && (
        <>
          {/* Overlay */}
          <div 
            onClick={() => setShowNotificationModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              zIndex: 99998,
            }}
          />

          {/* Modal */}
          <div style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            width: '380px',
            maxHeight: '70vh',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            zIndex: 99999,
            display: 'flex',
            flexDirection: 'column',
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1rem',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--text-color)' }}>
                {t('notifications')}
              </h3>
              <button
                onClick={() => setShowNotificationModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  padding: '0',
                }}
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '0',
            }}>
              {markingAsRead ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  {t('processing')}...
                </div>
              ) : notifications.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  {t('noNotifications')}
                </div>
              ) : (
                notifications.map((notification, index) => (
                  <div 
                    key={notification.id}
                    style={{
                      padding: '1rem',
                      borderBottom: index < notifications.length - 1 ? '1px solid var(--border-color)' : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <strong style={{ color: 'var(--text-color)', fontSize: '0.95rem' }}>
                        {getNotificationTitle(notification)}
                      </strong>
                      <span style={{ 
                        fontSize: '0.65rem', 
                        color: 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        marginTop: '0.1rem'
                      }}>
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {!shouldHideNotificationContent(notification) && (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 0.5rem 0' }}>
                        {notification.content}
                      </p>
                    )}
                    {(notification.teacherName || notification.subjectCode) && (
                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        fontSize: '0.75rem',
                        color: 'var(--main-color)',
                        fontWeight: 500,
                      }}>
                        {notification.teacherName && (
                          <span>👨‍🏫 {notification.teacherName}</span>
                        )}
                        {notification.subjectCode && (
                          <span>📚 {t(`subj_${notification.subjectCode}`)}</span>
                        )}
                      </div>
                    )}
                    {notification.read && (
                      <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic',
                      }}>
                        ✓ {t('seen')}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        .subject-card {
          position: relative;
          appearance: none;
          -webkit-appearance: none;
          border: none;
        }

        .subject-card:hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 16px 32px rgba(37, 99, 235, 0.3);
          filter: brightness(1.04);
        }

        .subject-card:active {
          transform: translateY(0) scale(0.995);
        }

        .subject-card:focus-visible {
          outline: 3px solid rgba(255,255,255,0.9);
          outline-offset: 3px;
          box-shadow: 0 0 0 5px rgba(191, 219, 254, 0.75), 0 16px 32px rgba(37, 99, 235, 0.3);
        }
      `}} />
    </div>
  );
}

