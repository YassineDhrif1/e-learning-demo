'use client';

import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Chip, Avatar, Menu, MenuItem, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TranslateIcon from '@mui/icons-material/Translate';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LogoutIcon from '@mui/icons-material/Logout';
import { AuthService } from '@/services/auth.service';
import { GradeService } from '@/services/grade.service';
import { NotificationService } from '@/services/notification.service';
import { useLanguage } from '@/context/LanguageContext';
import { alpha } from '@mui/material';

const LANG_OPTIONS = [
  { code: 'ar', label: 'العربية', flag: '🇹🇳' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
];

const TYPE_META = {
  primary: { bg: '#f0fdf4', text: '#16a34a', accent: '#22c55e', darkBg: 'rgba(34,197,94,0.12)' },
  college:  { bg: '#eff6ff', text: '#2563eb', accent: '#3b82f6', darkBg: 'rgba(59,130,246,0.12)' },
  lycee:    { bg: '#fdf4ff', text: '#9333ea', accent: '#a855f7', darkBg: 'rgba(168,85,247,0.12)' },
} as const;

export default function DashboardSidebar() {
  const { t, locale, setLocale } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [gradesCount, setGradesCount] = useState({ primary: 0, college: 0, lycee: 0 });
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [anchorElDesktop, setAnchorElDesktop] = useState<null | HTMLElement>(null);
  const [anchorElMobile, setAnchorElMobile] = useState<null | HTMLElement>(null);
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [markingAsRead, setMarkingAsRead] = useState(false);
  const isRtl = locale === 'ar';

  const loadTeacherNotifications = async () => {
    setNotificationLoading(true);
    try {
      const data = await NotificationService.getTeacherNotifications(8, 0);
      const list = data.notifications || data || [];
      setNotifications(list);
      setUnreadCount(list.filter((n: any) => !n.read).length);
      return list;
    } catch {
      setNotifications([]);
      setUnreadCount(0);
      return [];
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    AuthService.getMe().then(u => setCurrentUser(u)).catch(() => setCurrentUser(null));
    GradeService.getMyGrades().then(list => {
      setGradesCount({ primary: list.filter((g: any) => g.schoolType === 'primary').length, college: list.filter((g: any) => g.schoolType === 'college').length, lycee: list.filter((g: any) => g.schoolType === 'lycee').length });
    }).catch(() => {});
    NotificationService.getTeacherUnreadCount().then(setUnreadCount).catch(() => setUnreadCount(0));
    const observer = new MutationObserver(() => {
      const isOpen = document.body.classList.contains('dashboard-mobile-open');
      setMobileOpen(isOpen);
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setMobileOpen(document.body.classList.contains('dashboard-mobile-open'));

    const onOpenEvent = () => {
      document.body.classList.add('dashboard-mobile-open');
      setMobileOpen(true);
    };
    window.addEventListener('openMobileSidebar', onOpenEvent as EventListener);

    return () => { observer.disconnect(); window.removeEventListener('openMobileSidebar', onOpenEvent as EventListener); };
  }, []);

  useEffect(() => {
    if (mobileOpen) setAnchorElDesktop(null);
  }, [mobileOpen]);

  const handleNotificationToggle = async (event: React.MouseEvent<HTMLElement>) => {
    const isOpen = Boolean(notificationAnchor);
    if (isOpen) {
      setNotificationAnchor(null);
      return;
    }

    setNotificationAnchor(event.currentTarget);

    const list = await loadTeacherNotifications();

    if (list.some((n: any) => !n.read)) {
      try {
        setMarkingAsRead(true);
        await NotificationService.markAllAsRead('teacher');
        setNotifications((prev: any[]) => prev.map((n: any) => ({ ...n, read: true })));
        setUnreadCount(0);
      } catch {
        // ignore, keep list if backend rejected
      } finally {
        setMarkingAsRead(false);
      }
    }
  };

  const handleLogout = async () => {
    try { await AuthService.logout(); window.location.href = '/login'; } catch (e) { window.location.href = '/login'; }
  };

  const current = LANG_OPTIONS.find(l => l.code === locale) ?? LANG_OPTIONS[0];

  const renderNotificationLabel = (notification: any) => {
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

  return (
    <>
      <Box component="aside" sx={{ width: 270, flexShrink: 0, display: { xs: 'none', md: 'flex' }, flexDirection: 'column', bgcolor: '#0f172a', color: '#f8fafc', p: '24px 14px', gap: 0.25, position: 'sticky', top: 0, height: '100vh', minHeight: '100vh', overflowY: 'auto', overflowX: 'hidden', order: isRtl ? 2 : 0, alignSelf: 'stretch' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, px: 1 }}>
        <Box sx={{ bgcolor: '#2563eb', borderRadius: 2, p: 0.8, display: 'flex', flexShrink: 0 }}><AutoStoriesIcon sx={{ color: '#fff' }} /></Box>
        <Typography sx={{ fontWeight: 800, color: '#f8fafc' }}>E-Learning</Typography>
      </Box>

      {currentUser && (
        <Box sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 3, p: 1.5, mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Avatar sx={{ bgcolor: '#2563eb' }}>{currentUser.name?.[0]}{currentUser.lastname?.[0]}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 700 }}>{currentUser.name} {currentUser.lastname}</Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>{currentUser.IsAdmin ? 'Admin' : 'Teacher'}</Typography>
          </Box>
        </Box>
      )}

      <Box sx={{ mb: 3 }}>
        <Button onClick={(e) => setAnchorElDesktop(e.currentTarget)} startIcon={<TranslateIcon />} endIcon={<ExpandMoreIcon />} size="small" sx={{ textTransform: 'none', bgcolor: 'rgba(255,255,255,0.04)', color: '#f8fafc' }}>
          {current.flag}&nbsp;{current.label}
        </Button>
        <Menu
          anchorEl={anchorElDesktop}
          open={Boolean(anchorElDesktop)}
          onClose={() => setAnchorElDesktop(null)}
          disablePortal
          slotProps={{ paper: { sx: { zIndex: 1600 } } }}
        >
          {LANG_OPTIONS.map(opt => (
            <MenuItem key={opt.code} selected={opt.code === locale} onClick={() => { setLocale(opt.code as any); setAnchorElDesktop(null); }}>{opt.flag} {opt.label}</MenuItem>
          ))}
        </Menu>
      </Box>

      {/* manage grades nav item */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, borderRadius: 2.5, px: 1.5, py: 1.25, bgcolor: '#2563eb', cursor: 'pointer', mb: 2 }}>
        <DashboardIcon fontSize="small" sx={{ color: '#fff', flexShrink: 0 }} />
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff' }}>{t('manageGrades')}</Typography>
      </Box>

      <Button
        onClick={handleNotificationToggle}
        fullWidth
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderRadius: 2.5,
          px: 1.5,
          py: 1.25,
          bgcolor: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          mb: 2,
          color: '#f8fafc',
          textTransform: 'none',
          '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#f8fafc' }}>{t('notifications')}</Typography>
        <Chip label={unreadCount} size="small" sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 700, minWidth: 24, height: 22 }} />
      </Button>

      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={() => setNotificationAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        disablePortal={false}
        sx={{ zIndex: 99999 }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 330, maxWidth: 380, borderRadius: 2, overflow: 'hidden', zIndex: 99999 } } }}
      >
        <Box sx={{ p: 1.5, minWidth: 300, maxWidth: 360 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>{t('notifications')}</Typography>
          {notificationLoading ? (
            <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>{t('processing')}</Typography>
          ) : notifications.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>{t('noNotifications')}</Typography>
          ) : (
            notifications.map((notification: any) => (
              <Box key={notification.id} sx={{ py: 1.15, borderBottom: '1px solid #e2e8f0', '&:last-child': { borderBottom: 'none' } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>{renderNotificationLabel(notification)}</Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>{new Date(notification.createdAt).toLocaleDateString()}</Typography>
                </Box>
                <Typography variant="caption" sx={{ display: 'block', color: '#475569', mt: 0.5 }}>{notification.content}</Typography>
                {(notification.teacherName || notification.subjectCode) && (
                  <Box sx={{ display: 'flex', gap: 1, mt: 0.75, flexWrap: 'wrap', color: '#2563eb', fontSize: 11, fontWeight: 600 }}>
                    {notification.teacherName && <span>👨‍🏫 {notification.teacherName}</span>}
                    {notification.subjectCode && <span>📚 {t(`subj_${notification.subjectCode}`)}</span>}
                  </Box>
                )}
                {notification.read && (
                  <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: '#64748b', fontStyle: 'italic' }}>✓ {t('seen')}</Typography>
                )}
              </Box>
            ))
          )}
        </Box>
      </Menu>

      <Box sx={{ mt: 'auto' }}>
        <Button fullWidth startIcon={<LogoutIcon />} onClick={handleLogout} sx={{ color: 'rgba(255,255,255,0.8)' }}>{t('logout')}</Button>
      </Box>

      <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        {(['primary','college','lycee'] as const).map(k => (
          <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.85, px: 0.5, borderRadius: 1.5 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>{t(k)}</Typography>
            <Chip label={gradesCount[k]} size="small" sx={{ bgcolor: TYPE_META[k].darkBg, color: TYPE_META[k].accent, fontWeight: 700 }} />
          </Box>
        ))}
      </Box>
    </Box>
      {mobileOpen && (
        <Box sx={{ position: 'fixed', inset: 0, zIndex: 1400, display: { md: 'none' } }}>
          <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.5)' }} onClick={() => { setMobileOpen(false); document.body.classList.remove('dashboard-mobile-open'); }} />
          <Box sx={{ position: 'absolute', top: 0, left: isRtl ? 'auto' : 0, right: isRtl ? 0 : 'auto', bottom: 0, width: 270, bgcolor: '#0f172a', color: '#f8fafc', p: '24px 14px', display: 'flex', flexDirection: 'column', gap: 0.25, overflowY: 'auto', boxShadow: '4px 0 24px rgba(0,0,0,0.25)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: -1 }}>
              <IconButton onClick={() => { setMobileOpen(false); document.body.classList.remove('dashboard-mobile-open'); }} size="small" sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' } }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
            {/* Reuse same content */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, px: 1 }}>
              <Box sx={{ bgcolor: '#2563eb', borderRadius: 2, p: 0.8, display: 'flex', flexShrink: 0 }}><AutoStoriesIcon sx={{ color: '#fff' }} /></Box>
              <Typography sx={{ fontWeight: 800, color: '#f8fafc' }}>E-Learning</Typography>
            </Box>
            {currentUser && (
              <Box sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 3, p: 1.5, mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid rgba(255,255,255,0.08)' }}>
                <Avatar sx={{ bgcolor: '#2563eb' }}>{currentUser.name?.[0]}{currentUser.lastname?.[0]}</Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700 }}>{currentUser.name} {currentUser.lastname}</Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>{currentUser.IsAdmin ? t('adminLabel') : t('teacherLabel')}</Typography>
                </Box>
              </Box>
            )}
            <Box sx={{ mb: 3 }}>
              <Button onClick={(e) => setAnchorElMobile(e.currentTarget)} startIcon={<TranslateIcon />} endIcon={<ExpandMoreIcon />} size="small" sx={{ textTransform: 'none', bgcolor: 'rgba(255,255,255,0.04)', color: '#f8fafc' }}>
                {current.flag}&nbsp;{current.label}
              </Button>
              <Menu
                anchorEl={anchorElMobile}
                open={Boolean(anchorElMobile)}
                onClose={() => setAnchorElMobile(null)}
                disablePortal
                slotProps={{ paper: { sx: { zIndex: 1600 } } }}
              >
                {LANG_OPTIONS.map(opt => (
                  <MenuItem key={opt.code} selected={opt.code === locale} onClick={() => { setLocale(opt.code as any); setAnchorElMobile(null); }}>{opt.flag} {opt.label}</MenuItem>
                ))}
              </Menu>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, borderRadius: 2.5, px: 1.5, py: 1.25, bgcolor: '#2563eb', cursor: 'pointer', mb: 2 }}>
              <DashboardIcon fontSize="small" sx={{ color: '#fff', flexShrink: 0 }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff' }}>{t('manageGrades')}</Typography>
            </Box>

            <Button
              onClick={handleNotificationToggle}
              fullWidth
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 2.5,
                px: 1.5,
                py: 1.25,
                bgcolor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                mb: 2,
                color: '#f8fafc',
                textTransform: 'none',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#f8fafc' }}>{t('notifications')}</Typography>
              <Chip label={unreadCount} size="small" sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 700, minWidth: 24, height: 22 }} />
            </Button>

            <Menu
              anchorEl={notificationAnchor}
              open={Boolean(notificationAnchor)}
              onClose={() => setNotificationAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              disablePortal={false}
              sx={{ zIndex: 99999 }}
              slotProps={{ paper: { sx: { mt: 1, minWidth: 330, maxWidth: 380, borderRadius: 2, overflow: 'hidden', zIndex: 99999 } } }}
            >
              <Box sx={{ p: 1.5, minWidth: 300, maxWidth: 360 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>{t('notifications')}</Typography>
                {notificationLoading ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>{t('processing')}</Typography>
                ) : notifications.length === 0 ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>{t('noNotifications')}</Typography>
                ) : (
                  notifications.map((notification: any) => (
                    <Box key={notification.id} sx={{ py: 1.15, borderBottom: '1px solid #e2e8f0', '&:last-child': { borderBottom: 'none' } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>{renderNotificationLabel(notification)}</Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>{new Date(notification.createdAt).toLocaleDateString()}</Typography>
                      </Box>
                      {!shouldHideNotificationContent(notification) && (
                        <Typography variant="caption" sx={{ display: 'block', color: '#475569', mt: 0.5 }}>{notification.content}</Typography>
                      )}
                      {(notification.teacherName || notification.subjectCode) && (
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.75, flexWrap: 'wrap', color: '#2563eb', fontSize: 11, fontWeight: 600 }}>
                          {notification.teacherName && <span>👨‍🏫 {notification.teacherName}</span>}
                          {notification.subjectCode && <span>📚 {t(`subj_${notification.subjectCode}`)}</span>}
                        </Box>
                      )}
                      {notification.read && (
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: '#64748b', fontStyle: 'italic' }}>✓ {t('seen')}</Typography>
                      )}
                    </Box>
                  ))
                )}
              </Box>
            </Menu>

            <Box sx={{ mt: 'auto' }}>
              <Button fullWidth startIcon={<LogoutIcon />} onClick={handleLogout} sx={{ color: 'rgba(255,255,255,0.8)' }}>{t('logout')}</Button>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
}
