'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/services/auth.service';
import { TeacherService } from '@/services/teacher.service';
import { GradeService, Grade, GradeSubject } from '@/services/grade.service';
import { AnnouncementService } from '@/services/announcement.service';
import { useLanguage } from '@/context/LanguageContext';
import { mapErrorCode } from '@/utils/errorMapper';
import { SCHOOL_TYPES_DATA, GradeTemplate } from '@/config/gradesData';
import { translateGradeName, translateBranchName } from '@/utils/gradeTranslator';

import {
  ThemeProvider, createTheme, alpha, Box, Typography, Button, Card, CardContent,
  Grid, Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl,
  InputLabel, Select, MenuItem, Checkbox, FormControlLabel, Chip, IconButton,
  Alert, CircularProgress, Divider, Tooltip, Avatar, Paper, Tabs, Tab, Snackbar,
  InputAdornment, OutlinedInput, Skeleton, Menu,
} from '@mui/material';

import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SchoolIcon from '@mui/icons-material/School';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import TranslateIcon from '@mui/icons-material/Translate';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

/* =========================================================
   Types & constants
========================================================= */
interface Teacher { id: string; name: string; lastname: string; email: string; phone_number: string; IsAdmin: boolean; }
interface AddTeacherForm { name: string; lastname: string; email: string; password: string; phone_number: string; IsAdmin: boolean; }
const EMPTY_TEACHER_FORM: AddTeacherForm = { name: '', lastname: '', email: '', password: '', phone_number: '', IsAdmin: false };

const TYPE_META = {
  primary: { bg: '#f0fdf4', text: '#16a34a', accent: '#22c55e', darkBg: 'rgba(34,197,94,0.12)' },
  college:  { bg: '#eff6ff', text: '#2563eb', accent: '#3b82f6', darkBg: 'rgba(59,130,246,0.12)' },
  lycee:    { bg: '#fdf4ff', text: '#9333ea', accent: '#a855f7', darkBg: 'rgba(168,85,247,0.12)' },
} as const;

const LANG_OPTIONS = [
  { code: 'ar', label: 'العربية', flag: '🇹🇳' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
] as const;

/* =========================================================
   Language Switcher Component
========================================================= */
function LangSwitcher() {
  const { locale, setLocale } = useLanguage();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const current = LANG_OPTIONS.find(l => l.code === locale) ?? LANG_OPTIONS[0];

  return (
    <>
      <Button
        onClick={e => setAnchorEl(e.currentTarget)}
        startIcon={<TranslateIcon sx={{ fontSize: '1rem !important' }} />}
        endIcon={<ExpandMoreIcon sx={{ fontSize: '0.9rem !important', transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }} />}
        size="small"
        sx={{
          bgcolor: 'rgba(255,255,255,0.08)',
          color: '#f8fafc',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 2,
          px: 1.5,
          py: 0.5,
          fontSize: '0.78rem',
          fontWeight: 600,
          textTransform: 'none',
          whiteSpace: 'nowrap',
          '&:hover': { bgcolor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.3)' },
        }}
      >
        {current.flag}&nbsp;{current.label}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{ paper: { sx: { mt: 0.5, minWidth: 150, borderRadius: 2, boxShadow: '0 8px 24px rgba(0,0,0,0.18)', border: '1px solid #e2e8f0' } } } as any}
      >
        {LANG_OPTIONS.map(opt => (
          <MenuItem
            key={opt.code}
            selected={opt.code === locale}
            onClick={() => { setLocale(opt.code); setAnchorEl(null); }}
            sx={{ gap: 1.5, borderRadius: 1.5, mx: 0.5, px: 1.5, fontSize: '0.85rem', fontWeight: opt.code === locale ? 700 : 400,
              '&.Mui-selected': { bgcolor: alpha('#2563eb', 0.08), color: '#2563eb' },
              '&:hover': { bgcolor: alpha('#2563eb', 0.06) },
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>{opt.flag}</span>
            {opt.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/* =========================================================
   Main Dashboard Page
========================================================= */
export default function DashboardPage() {
  const router  = useRouter();
  const { t, locale, setLocale } = useLanguage();
  const isRtl   = locale === 'ar';

  const theme = useMemo(() => createTheme({
    direction: isRtl ? 'rtl' : 'ltr',
    palette: { mode: 'light', primary: { main: '#2563eb' }, background: { default: '#f1f5f9', paper: '#ffffff' } },
    shape: { borderRadius: 12 },
    typography: { fontFamily: isRtl ? "'Noto Sans Arabic', Tahoma, Arial, sans-serif" : "'Inter', system-ui, sans-serif" },
    components: {
      MuiButton:  { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 10 } } },
      MuiCard:    { styleOverrides: { root: { borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' } } },
      MuiDialog:  { styleOverrides: { paper: { borderRadius: 20 } } },
      MuiChip:    { styleOverrides: { root: { fontWeight: 600 } } },
    },
  }), [isRtl]);

  /* ---------- state ---------- */
  const [currentUser,   setCurrentUser]   = useState<Teacher | null>(null);
  const [grades,        setGrades]        = useState<Grade[]>([]);
  const [loadingGrades, setLoadingGrades] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeTab,  setActiveTab]  = useState<'all'|'primary'|'college'|'lycee'>('all');
  const [search,     setSearch]     = useState('');
  const [showTeacherModal,     setShowTeacherModal]     = useState(false);
  const [showGradeModal,       setShowGradeModal]       = useState(false);
  const [deleteGradeId,        setDeleteGradeId]        = useState<string|null>(null);
  const [deleteSubjectConfirm, setDeleteSubjectConfirm] = useState<{gradeId:string;code:string}|null>(null);
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', gradeId: '', subjectCode: '', priority: 'medium' as 'low' | 'medium' | 'high', pinned: false });
  const [creatingAnnouncement, setCreatingAnnouncement] = useState(false);
  const [snack, setSnack] = useState<{open:boolean;msg:string;severity:'success'|'error'}>({ open:false, msg:'', severity:'success' });
  const [overview, setOverview] = useState<any>({ totalCodes: 0, usedCodes: 0, unusedCodes: 0, totalVideos: 0, storageUsedGb: 0, storageLimitGb: 120 });
  const notify = (msg: string, severity: 'success'|'error' = 'success') => setSnack({ open:true, msg, severity });
  const recentAnnouncements = [
    { id: 'a1', title: 'تذكير بامتحان الرياضيات', content: 'راجع الفصل 3 قبل اختبار غدًا.', date: 'اليوم' },
    { id: 'a2', title: 'موعد تسليم المشروع العلمي', content: 'قم بتسليم المشروع الجماعي قبل الجمعة الساعة 17:00.', date: 'قبل يومين' },
  ];
  const [teacherForm,    setTeacherForm]    = useState<AddTeacherForm>(EMPTY_TEACHER_FORM);
  const [teacherError,   setTeacherError]   = useState('');
  const [teacherLoading, setTeacherLoading] = useState(false);

  const [schoolType,            setSchoolType]            = useState<'primary'|'college'|'lycee'>('primary');
  const [selectedGradeTemplate, setSelectedGradeTemplate] = useState<GradeTemplate|null>(null);
  const [selectedBranch,        setSelectedBranch]        = useState('');
  const [selectedSubjects,      setSelectedSubjects]      = useState<string[]>([]);
  const [gradeError,            setGradeError]            = useState('');
  const [gradeLoading,          setGradeLoading]          = useState(false);
  const [subjectSearch,         setSubjectSearch]         = useState('');
  const [inlineSubject, setInlineSubject] = useState<Record<string,string>>({});
  const [inlineLoading, setInlineLoading] = useState<Record<string,boolean>>({});

  /* ---------- data ---------- */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const u: Teacher = await AuthService.getMe();
        setCurrentUser(u);
        fetchGrades();
        fetchOverview();
      } catch (err) {
        console.error('Auth check failed:', err);
        // Hard redirect to login page
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    };
    checkAuth();
  }, []);

  const fetchOverview = useCallback(async () => {
    try {
      const data = await TeacherService.getTeacherOverviewStats();
      setOverview(data || { totalCodes: 0, usedCodes: 0, unusedCodes: 0, totalVideos: 0, storageUsedGb: 0, storageLimitGb: 120 });
    } catch (err) {
      console.warn('Failed to load teacher overview, using empty stats fallback', err);
      setOverview({ totalCodes: 0, usedCodes: 0, unusedCodes: 0, totalVideos: 0, storageUsedGb: 0, storageLimitGb: 120 });
    }
  }, []);

  const fetchGrades = useCallback(async () => {
    setLoadingGrades(true);
    try { setGrades(await GradeService.getMyGrades()); }
    catch (e) { console.error(e); }
    finally { setLoadingGrades(false); }
  }, []);

  /* ---------- derived ---------- */
  const stats = useMemo(() => ({
    all:     grades.length,
    primary: grades.filter(g => g.schoolType === 'primary').length,
    college: grades.filter(g => g.schoolType === 'college').length,
    lycee:   grades.filter(g => g.schoolType === 'lycee').length,
  }), [grades]);

  const visibleGrades = useMemo(() =>
    grades.filter(g => {
      const okType   = activeTab === 'all' || g.schoolType === activeTab;
      const okSearch = !search || translateGradeName(g.name, t).toLowerCase().includes(search.toLowerCase()) || g.name.toLowerCase().includes(search.toLowerCase());
      return okType && okSearch;
    }),
  [grades, activeTab, search, t]);

  const resetGradeForm = () => { setSelectedGradeTemplate(null); setSelectedBranch(''); setSelectedSubjects([]); setGradeError(''); setSubjectSearch(''); };

  const visibleSubjects = useMemo(() =>
    SCHOOL_TYPES_DATA[schoolType].subjects.filter(c => !subjectSearch || t(`subj_${c}`).toLowerCase().includes(subjectSearch.toLowerCase())),
  [schoolType, subjectSearch, t]);

  const allVisibleSelected = visibleSubjects.length > 0 && visibleSubjects.every(c => selectedSubjects.includes(c));
  const toggleSelectAll = () => {
    if (allVisibleSelected) setSelectedSubjects(prev => prev.filter(c => !visibleSubjects.includes(c)));
    else setSelectedSubjects(prev => [...new Set([...prev, ...visibleSubjects])]);
  };

  /* ---------- handlers ---------- */
  const handleLogout = async () => {
    setLogoutLoading(true);
    try { await AuthService.logout(); router.push('/login'); }
    catch (e) { console.error(e); } finally { setLogoutLoading(false); }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setTeacherError(''); setTeacherLoading(true);
    try { await TeacherService.create(teacherForm); setTeacherForm(EMPTY_TEACHER_FORM); setShowTeacherModal(false); notify(t('teacherCreated')); }
    catch (err: any) { setTeacherError(mapErrorCode(err.message, locale)); }
    finally { setTeacherLoading(false); }
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedGradeTemplate) return; setGradeError(''); setGradeLoading(true);
    try {
      await GradeService.create({ name: selectedGradeTemplate.name, level: selectedGradeTemplate.level, branch: selectedGradeTemplate.hasBranches ? selectedBranch : undefined, schoolType, subjectCodes: selectedSubjects });
      resetGradeForm(); setShowGradeModal(false); await fetchGrades(); notify(t('gradeCreated'));
    } catch (err: any) { setGradeError(mapErrorCode(err.message, locale)); }
    finally { setGradeLoading(false); }
  };

  const handleAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementForm.title.trim() || !announcementForm.content.trim() || !announcementForm.gradeId || !announcementForm.subjectCode) {
      notify(locale === 'ar' ? 'يرجى ملء جميع الحقول' : locale === 'fr' ? 'Veuillez remplir tous les champs' : 'Please fill in all fields', 'error');
      return;
    }

    setCreatingAnnouncement(true);
    try {
      await AnnouncementService.create({
        title: announcementForm.title.trim(),
        content: announcementForm.content.trim(),
        gradeId: announcementForm.gradeId,
        subjectCode: announcementForm.subjectCode,
        priority: announcementForm.priority,
        pinned: announcementForm.pinned,
      });
      setAnnouncementForm({ title: '', content: '', gradeId: '', subjectCode: '', priority: 'medium', pinned: false });
      notify(t('announcementCreated'));
    } catch (err: any) {
      notify(mapErrorCode(err.message, locale), 'error');
    } finally {
      setCreatingAnnouncement(false);
    }
  };

  const handleDeleteGrade = async (id: string) => {
    try { await GradeService.delete(id); setDeleteGradeId(null); await fetchGrades(); notify(t('gradeDeleted')); }
    catch (err: any) { notify(mapErrorCode(err.message, locale), 'error'); }
  };

  const handleAssignSubject = async (gradeId: string) => {
    const code = inlineSubject[gradeId]; if (!code) return;
    setInlineLoading(p => ({ ...p, [gradeId]: true }));
    try { await GradeService.addSubject(gradeId, code); setInlineSubject(p => ({ ...p, [gradeId]: '' })); await fetchGrades(); notify(t('subjectAssigned')); }
    catch (err: any) { notify(mapErrorCode(err.message, locale), 'error'); }
    finally { setInlineLoading(p => ({ ...p, [gradeId]: false })); }
  };

  const handleRemoveSubject = async (gradeId: string, code: string) => {
    try { await GradeService.removeSubject(gradeId, code); setDeleteSubjectConfirm(null); await fetchGrades(); notify(t('subjectRemoved')); }
    catch (err: any) { notify(mapErrorCode(err.message, locale), 'error'); }
  };

  /* =========================================================
     Sidebar content (shared between desktop & mobile drawer)
  ========================================================= */
  const SidebarContent = () => (
    <>
      {/* Logo */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, px: 1 }}>
        <Box sx={{ bgcolor: '#2563eb', borderRadius: 2, p: 0.8, display: 'flex', flexShrink: 0 }}>
          <AutoStoriesIcon sx={{ fontSize: 20, color: '#fff' }} />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: '#f8fafc', letterSpacing: '-0.3px' }}>E-Learning</Typography>
      </Box>

      {/* User card */}
      {currentUser && (
        <Box sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 3, p: 1.5, mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Avatar sx={{ bgcolor: '#2563eb', width: 38, height: 38, fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
            {currentUser.name[0]}{currentUser.lastname[0]}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap variant="body2" sx={{ fontWeight: 700, color: '#f8fafc', lineHeight: 1.3 }}>{currentUser.name} {currentUser.lastname}</Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)', display: 'block', mt: 0.2 }}>
              {currentUser.IsAdmin
                ? (locale === 'ar' ? 'مسؤول' : locale === 'fr' ? 'Administrateur' : 'Administrator')
                : (locale === 'ar' ? 'مدرس' : locale === 'fr' ? 'Enseignant' : 'Teacher')}
            </Typography>
          </Box>
        </Box>
      )}

      {/* Language switcher — inside sidebar */}
      <Box sx={{ mb: 3, px: 0.5 }}>
        <Typography variant="caption" sx={{ px: 1, mb: 1.5, display: 'block', color: 'rgba(255,255,255,0.3)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.63rem' }}>
          {locale === 'ar' ? 'اللغة' : locale === 'fr' ? 'Langue' : 'Language'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          {LANG_OPTIONS.map(opt => (
            <Button
              key={opt.code}
              onClick={() => setLocale(opt.code)}
              size="small"
              sx={{
                flex: 1,
                minWidth: 0,
                py: 0.6,
                px: 0.75,
                fontSize: '0.72rem',
                fontWeight: 600,
                borderRadius: 1.5,
                textTransform: 'none',
                border: `1px solid ${opt.code === locale ? '#2563eb' : 'rgba(255,255,255,0.1)'}`,
                bgcolor: opt.code === locale ? '#2563eb' : 'rgba(255,255,255,0.04)',
                color: opt.code === locale ? '#fff' : 'rgba(255,255,255,0.5)',
                '&:hover': { bgcolor: opt.code === locale ? '#1d4ed8' : 'rgba(255,255,255,0.08)', borderColor: opt.code === locale ? '#1d4ed8' : 'rgba(255,255,255,0.2)', color: '#fff' },
              }}
            >
              {opt.flag}&nbsp;{opt.label}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Nav */}
      <Typography variant="caption" sx={{ px: 1.5, mb: 1.5, display: 'block', color: 'rgba(255,255,255,0.3)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.63rem' }}>
        {locale === 'ar' ? 'القائمة' : locale === 'fr' ? 'Menu' : 'Menu'}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, borderRadius: 2.5, px: 1.5, py: 1.25, bgcolor: '#2563eb', cursor: 'pointer', mb: 0.5 }}>
        <DashboardIcon fontSize="small" sx={{ color: '#fff', flexShrink: 0 }} />
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff' }}>{t('manageGrades')}</Typography>
      </Box>

      {/* Overview stats */}
      <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <Typography variant="caption" sx={{ px: 0.5, mb: 2, display: 'block', color: 'rgba(255,255,255,0.3)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.63rem' }}>
          {locale === 'ar' ? 'نظرة عامة' : locale === 'fr' ? 'Aperçu' : 'Overview'}
        </Typography>
        {(['primary', 'college', 'lycee'] as const).map(k => (
          <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.85, px: 0.5, borderRadius: 1.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' }, cursor: 'default' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: TYPE_META[k].accent, flexShrink: 0 }} />
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>{t(k)}</Typography>
            </Box>
            <Chip label={stats[k]} size="small"
              sx={{ height: 18, fontSize: '0.68rem', bgcolor: TYPE_META[k].darkBg, color: TYPE_META[k].accent, fontWeight: 700, border: 'none', minWidth: 28, '& .MuiChip-label': { px: 0.75 } }}
            />
          </Box>
        ))}
        <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>{locale === 'ar' ? 'رموز الوصول' : locale === 'fr' ? 'Codes d’accès' : 'Access codes'}</Typography>
          <Typography variant="body2" sx={{ color: '#fff', mt: 0.5, fontWeight: 700 }}>{overview.usedCodes ?? 0}/{overview.totalCodes ?? 0} {locale === 'ar' ? 'مستخدمة' : locale === 'fr' ? 'utilisés' : 'used'}</Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>{overview.storageUsedGb ?? 0}GB / {overview.storageLimitGb ?? 120}GB</Typography>
        </Box>
      </Box>

      {/* Logout */}
      <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <Button fullWidth onClick={handleLogout} disabled={logoutLoading}
          startIcon={<LogoutIcon fontSize="small" />}
          sx={{ justifyContent: 'flex-start', pl: 1.5, color: 'rgba(255,255,255,0.5)', fontWeight: 500, '&:hover': { color: '#f87171', bgcolor: 'rgba(239,68,68,0.08)' } }}>
          {logoutLoading ? t('loggingOut') : t('logout')}
        </Button>
      </Box>
    </>
  );

  /* =========================================================
     Render
  ========================================================= */
  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', bgcolor: 'background.default' }} dir={isRtl ? 'rtl' : 'ltr'}>

          {/* TOP BAR */}
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 100,
              bgcolor: 'rgba(241,245,249,0.9)',
              backdropFilter: 'blur(16px)',
              borderBottom: '1px solid rgba(226,232,240,0.9)',
              px: { xs: 2, sm: 3, md: 4 },
              py: { xs: 1, sm: 1.5 },
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, sm: 2 },
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              width: '100%',
              minWidth: 0,
              overflow: 'hidden',
            }}
          >
            {/* Mobile hamburger */}
            <IconButton
              onClick={() => { document.body.classList.add('dashboard-mobile-open'); window.dispatchEvent(new Event('openMobileSidebar')); }}
              sx={{ display: { md: 'none' }, color: '#475569', p: 0.75 }}
            >
              <MenuIcon />
            </IconButton>

            {/* Title */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
              <AutoStoriesIcon sx={{ color: '#2563eb', fontSize: 20, display: { xs: 'none', sm: 'block' } }} />
              <Typography
                noWrap
                variant="h6"
                sx={{ fontWeight: 700, color: '#0f172a', fontSize: { xs: '0.9rem', sm: '1rem' }, minWidth: 0 }}
              >
                {t('manageGrades')}
              </Typography>
            </Box>

            {/* Search */}
            <OutlinedInput
              size="small"
              placeholder={locale === 'ar' ? 'بحث...' : locale === 'fr' ? 'Rechercher...' : 'Search...'}
              value={search}
              onChange={e => setSearch(e.target.value)}
              startAdornment={<InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: '#94a3b8' }} /></InputAdornment>}
              sx={{
                bgcolor: '#fff',
                borderRadius: 3,
                width: { xs: 110, sm: 180, md: 220 },
                flexShrink: 1,
                '& fieldset': { borderColor: '#e2e8f0' },
                '& .MuiOutlinedInput-input': { fontSize: '0.85rem', py: '6px' },
              }}
            />

            {/* Add Grade button */}
            <Button
              variant="contained"
              onClick={() => { resetGradeForm(); setShowGradeModal(true); }}
              startIcon={<AddIcon />}
              sx={{
                whiteSpace: 'nowrap',
                px: { xs: 1.5, sm: 2.5 },
                flexShrink: 0,
                boxShadow: '0 4px 14px rgba(37,99,235,0.28)',
                fontSize: { xs: '0.78rem', sm: '0.875rem' },
              }}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{t('addGrade')}</Box>
              <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{locale === 'ar' ? 'إضافة' : locale === 'fr' ? 'Ajouter' : 'Add'}</Box>
            </Button>

            {/* Add teacher (admin only) */}
            {currentUser?.IsAdmin && (
              <Tooltip title={t('addTeacher')}>
                <IconButton
                  onClick={() => setShowTeacherModal(true)}
                  sx={{ border: '1.5px solid #e2e8f0', bgcolor: '#fff', borderRadius: 2, p: 0.75, flexShrink: 0, '&:hover': { borderColor: '#2563eb', color: '#2563eb' } }}
                >
                  <PersonAddIcon fontSize="small" sx={{ color: 'inherit' }} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          {/* CONTENT */}
          <Box sx={{ flex: 1, overflow: 'auto', p: { xs: 2, sm: 3, md: 4 }, width: '100%', minWidth: 0 }}>

            {/* Demo / Mock Data Warning Alert */}
            <Alert
              severity="info"
              icon="📌"
              sx={{
                mb: 3,
                borderRadius: 2.5,
                bgcolor: '#eff6ff',
                color: '#1e40af',
                border: '1px solid #bfdbfe',
                fontWeight: 600,
                fontSize: { xs: '0.825rem', sm: '0.9rem' },
                '& .MuiAlert-icon': { fontSize: 22 }
              }}
            >
              {t('demoDashboardNotice')}
            </Alert>

            {/* Filter tabs */}
            <Tabs
              value={activeTab}
              onChange={(_, v) => setActiveTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                mb: 3,
                '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minWidth: 'auto', px: { xs: 1.25, sm: 2 }, fontSize: { xs: '0.8rem', sm: '0.875rem' } },
                '& .MuiTabs-indicator': { height: 3, borderRadius: 99 },
                borderBottom: '2px solid #f1f5f9',
              }}
            >
              <Tab value="all"     label={`${locale === 'ar' ? 'الكل' : locale === 'fr' ? 'Tout' : 'All'} (${stats.all})`} />
              <Tab value="primary" label={`${t('primary')} (${stats.primary})`} />
              <Tab value="college" label={`${t('college')} (${stats.college})`} />
              <Tab value="lycee"   label={`${t('lycee')} (${stats.lycee})`} />
            </Tabs>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 3, mb: 4 }}>
              <Paper sx={{ p: { xs: 1.5, sm: 2.5 }, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <AutoStoriesIcon sx={{ color: '#2563eb', fontSize: 22 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a', fontSize: { xs: '1rem', sm: '1.1rem' } }}>
                      {locale === 'ar' ? 'الإعلانات' : locale === 'fr' ? 'Annonces' : 'Announcements'}
                    </Typography>
                  </Box>
                  <Chip label={locale === 'ar' ? 'جديد' : locale === 'fr' ? 'Nouveau' : 'New'} size="small" sx={{ bgcolor: '#dbeafe', color: '#1d4ed8', fontWeight: 700, flexShrink: 0 }} />
                </Box>
                <Box component="form" onSubmit={handleAnnouncementSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
                  <TextField
                    label={t('announcementTitle')}
                    value={announcementForm.title}
                    onChange={(e) => setAnnouncementForm(p => ({ ...p, title: e.target.value }))}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label={t('announcementContent')}
                    value={announcementForm.content}
                    onChange={(e) => setAnnouncementForm(p => ({ ...p, content: e.target.value }))}
                    size="small"
                    fullWidth
                    multiline
                    minRows={3}
                  />
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                    <FormControl size="small" fullWidth>
                      <InputLabel>{t('selectGrade')}</InputLabel>
                      <Select
                        value={announcementForm.gradeId}
                        label={t('selectGrade')}
                        onChange={(e) => setAnnouncementForm(p => ({ ...p, gradeId: e.target.value, subjectCode: '' }))}
                      >
                        {grades.map(grade => (
                          <MenuItem key={grade.id} value={grade.id}>{translateGradeName(grade.name, t)}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <FormControl size="small" fullWidth>
                      <InputLabel>{t('selectSubjectForAnnouncement')}</InputLabel>
                      <Select
                        value={announcementForm.subjectCode}
                        label={t('selectSubjectForAnnouncement')}
                        onChange={(e) => setAnnouncementForm(p => ({ ...p, subjectCode: e.target.value }))}
                        disabled={!announcementForm.gradeId}
                      >
                        {(grades.find(g => g.id === announcementForm.gradeId)?.subjects ?? []).map(subject => (
                          <MenuItem key={subject.subjectCode} value={subject.subjectCode}>{t(`subj_${subject.subjectCode}`)}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
                    <FormControl size="small" sx={{ minWidth: 180 }}>
                      <InputLabel>{t('announcementPriority')}</InputLabel>
                      <Select
                        value={announcementForm.priority}
                        label={t('announcementPriority')}
                        onChange={(e) => setAnnouncementForm(p => ({ ...p, priority: e.target.value as 'low' | 'medium' | 'high' }))}
                      >
                        <MenuItem value="low">{t('priorityLow')}</MenuItem>
                        <MenuItem value="medium">{t('priorityMedium')}</MenuItem>
                        <MenuItem value="high">{t('priorityHigh')}</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControlLabel
                      control={<Checkbox checked={announcementForm.pinned} onChange={(e) => setAnnouncementForm(p => ({ ...p, pinned: e.target.checked }))} />}
                      label={t('pinAnnouncement')}
                    />
                  </Box>

                  <Button type="submit" variant="contained" disabled={creatingAnnouncement}>
                    {creatingAnnouncement ? t('processing') : t('createAnnouncement')}
                  </Button>
                </Box>
              </Paper>

            </Box>

            {/* Grade cards */}
            {loadingGrades ? (
              <Grid container spacing={{ xs: 2, md: 3 }}>
                {[...Array(4)].map((_, i) => (
                  <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }} key={i}>
                    <Skeleton variant="rounded" height={240} sx={{ borderRadius: 4 }} />
                  </Grid>
                ))}
              </Grid>
            ) : visibleGrades.length === 0 ? (
              <Paper
                variant="outlined"
                sx={{ textAlign: 'center', py: { xs: 6, sm: 10 }, px: 4, borderRadius: 4, borderStyle: 'dashed', borderColor: '#cbd5e1', bgcolor: 'transparent' }}
              >
                <SchoolIcon sx={{ fontSize: 52, color: '#cbd5e1', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#64748b' }}>
                  {search
                    ? (locale === 'ar' ? 'لا توجد نتائج للبحث' : locale === 'fr' ? 'Aucune classe trouvée' : 'No grades match your search')
                    : t('noGrades')
                  }
                </Typography>
                <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                  {search
                    ? (locale === 'ar' ? 'جرّب كلمة بحث مختلفة' : locale === 'fr' ? 'Essayez un autre mot-clé' : 'Try a different keyword')
                    : (locale === 'ar' ? 'انقر على "إضافة" للبدء' : locale === 'fr' ? 'Cliquez sur "Ajouter" pour commencer' : 'Click "Add Grade" to get started')
                  }
                </Typography>
                {!search && (
                  <Button variant="contained" onClick={() => { resetGradeForm(); setShowGradeModal(true); }} startIcon={<AddIcon />} sx={{ mt: 3 }}>
                    {t('addGrade')}
                  </Button>
                )}
              </Paper>
            ) : (
              <Grid container spacing={{ xs: 2, md: 3 }} sx={{ width: '100%', margin: 0 }}>
                {visibleGrades.map(grade => {
                  const meta         = TYPE_META[grade.schoolType];
                  const assignedCodes = grade.subjects.map(s => s.subjectCode);
                  const remaining    = SCHOOL_TYPES_DATA[grade.schoolType].subjects.filter(c => !assignedCodes.includes(c));
                  const displayName  = translateGradeName(grade.name, t);
                  const displayBranch = translateBranchName(grade.branch ?? undefined, t);
                  return (
                    <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }} key={grade.id}>
                      <Card
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          border: '1px solid #e2e8f0',
                          transition: 'box-shadow 0.25s ease, transform 0.25s ease',
                          '&:hover': { boxShadow: '0 12px 36px rgba(0,0,0,0.10)', transform: 'translateY(-3px)' },
                        }}
                      >
                        {/* colour stripe */}
                        <Box sx={{ height: 5, background: `linear-gradient(90deg, ${meta.accent}, ${alpha(meta.accent, 0.25)})` }} />

                        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, flexGrow: 1 }}>
                          {/* Header row */}
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.75 }}>
                            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', minWidth: 0 }}>
                              <Box sx={{ bgcolor: meta.bg, borderRadius: 2.5, p: 0.9, display: 'flex', flexShrink: 0, mt: 0.2 }}>
                                <SchoolIcon sx={{ color: meta.accent, fontSize: 20 }} />
                              </Box>
                              <Box sx={{ minWidth: 0 }}>
                                <Typography
                                  variant="subtitle2"
                                  sx={{ fontWeight: 700, lineHeight: 1.35, color: '#0f172a', wordBreak: 'break-word' }}
                                >
                                  {displayName}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5, flexWrap: 'wrap' }}>
                                  <Chip
                                    size="small"
                                    label={t(grade.schoolType)}
                                    sx={{ bgcolor: meta.bg, color: meta.text, fontSize: '0.65rem', height: 18, borderRadius: 1, '& .MuiChip-label': { px: 0.75 } }}
                                  />
                                  {displayBranch && (
                                    <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.72rem' }}>
                                      · {displayBranch}
                                    </Typography>
                                  )}
                                </Box>
                              </Box>
                            </Box>
                            <Tooltip title={locale === 'ar' ? 'حذف الفصل' : locale === 'fr' ? 'Supprimer' : 'Delete grade'} placement="top">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteGradeId(grade.id)}
                                sx={{ color: '#94a3b8', flexShrink: 0, '&:hover': { color: '#ef4444', bgcolor: '#fef2f2' }, mt: -0.25 }}
                              >
                                <DeleteIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>

                          {/* Subjects label */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                            <MenuBookOutlinedIcon sx={{ fontSize: 13, color: '#64748b' }} />
                            <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.67rem' }}>
                              {t('subjects')} ({grade.subjects.length})
                            </Typography>
                          </Box>

                          {/* Subject chips */}
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, minHeight: 32 }}>
                            {grade.subjects.length === 0
                              ? (
                                <Typography variant="caption" sx={{ color: '#94a3b8', alignSelf: 'center', fontStyle: 'italic', fontSize: '0.78rem' }}>
                                  {locale === 'ar' ? 'لا توجد مواد بعد' : locale === 'fr' ? 'Aucune matière' : 'No subjects yet'}
                                </Typography>
                              )
                              : grade.subjects.map(sub => (
                                <Chip
                                  key={sub.id}
                                  label={t(`subj_${sub.subjectCode}`)}
                                  size="small"
                                  variant="filled"
                                  clickable
                                  onClick={() => router.push(`/dashboard/grade/${grade.id}/subject/${sub.subjectCode}`)}
                                  onDelete={() => setDeleteSubjectConfirm({ gradeId: grade.id, code: sub.subjectCode })}
                                  sx={{
                                    borderRadius: 2,
                                    fontSize: '0.68rem',
                                    height: 26,
                                    px: 0.4,
                                    fontWeight: 700,
                                    color: '#1d4ed8',
                                    background: 'linear-gradient(135deg, rgba(219,234,254,0.9), rgba(191,219,254,0.8))',
                                    border: '1px solid rgba(96,165,250,0.35)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 8px 18px rgba(37,99,235,0.14)', background: 'linear-gradient(135deg, rgba(191,219,254,0.95), rgba(147,197,253,0.9))' },
                                    '& .MuiChip-deleteIcon': { fontSize: 13, color: '#64748b', '&:hover': { color: '#ef4444' } },
                                  }}
                                />
                              ))
                            }
                          </Box>
                        </CardContent>

                        {/* Inline assign subject */}
                        {remaining.length > 0 && (
                          <>
                            <Divider />
                            <Box sx={{ px: { xs: 1.5, sm: 2 }, py: 1.5, display: 'flex', gap: 1, alignItems: 'center' }}>
                              <FormControl size="small" fullWidth>
                                <InputLabel sx={{ fontSize: '0.78rem' }}>{t('assignSubject')}</InputLabel>
                                <Select
                                  label={t('assignSubject')}
                                  value={inlineSubject[grade.id] || ''}
                                  onChange={e => setInlineSubject(p => ({ ...p, [grade.id]: e.target.value as string }))}
                                  sx={{ fontSize: '0.8rem', borderRadius: 2 }}
                                  MenuProps={{ slotProps: { paper: { sx: { maxHeight: 240, borderRadius: 2 } } } } as any}
                                >
                                  {remaining.map(code => (
                                    <MenuItem key={code} value={code} sx={{ fontSize: '0.82rem' }}>{t(`subj_${code}`)}</MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                              <Tooltip title={locale === 'ar' ? 'إضافة مادة' : locale === 'fr' ? 'Ajouter' : 'Add subject'}>
                                <span>
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    disabled={!inlineSubject[grade.id] || !!inlineLoading[grade.id]}
                                    onClick={() => handleAssignSubject(grade.id)}
                                    sx={{ bgcolor: alpha('#2563eb', 0.08), '&:hover': { bgcolor: alpha('#2563eb', 0.18) }, '&.Mui-disabled': { opacity: 0.4 } }}
                                  >
                                    {inlineLoading[grade.id] ? <CircularProgress size={16} /> : <AddIcon fontSize="small" />}
                                  </IconButton>
                                </span>
                              </Tooltip>
                            </Box>
                          </>
                        )}
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
      </Box>

      {/* ================================================================
          ADD GRADE DIALOG
      ================================================================ */}
      <Dialog open={showGradeModal} onClose={() => { setShowGradeModal(false); resetGradeForm(); }} maxWidth="sm" fullWidth>
        <form onSubmit={handleGradeSubmit}>
          <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{t('addGrade')}</DialogTitle>
          <DialogContent dividers sx={{ pt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

              {/* School type */}
              <FormControl fullWidth size="small">
                <InputLabel>{t('schoolType')}</InputLabel>
                <Select label={t('schoolType')} value={schoolType} onChange={e => { setSchoolType(e.target.value as 'primary'|'college'|'lycee'); resetGradeForm(); }}>
                  <MenuItem value="primary">{t('primary')}</MenuItem>
                  <MenuItem value="college">{t('college')}</MenuItem>
                  <MenuItem value="lycee">{t('lycee')}</MenuItem>
                </Select>
              </FormControl>

              {/* Grade level */}
              <FormControl fullWidth size="small" required>
                <InputLabel>{t('selectGrade')}</InputLabel>
                <Select
                  label={t('selectGrade')}
                  value={selectedGradeTemplate?.name || ''}
                  onChange={e => {
                    const found = SCHOOL_TYPES_DATA[schoolType].grades.find(g => g.name === e.target.value);
                    setSelectedGradeTemplate(found || null);
                    setSelectedBranch('');
                  }}
                >
                  {SCHOOL_TYPES_DATA[schoolType].grades.map(g => (
                    <MenuItem key={g.name} value={g.name}>
                      {translateGradeName(g.name, t)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Branch (lycée only) */}
              {schoolType === 'lycee' && selectedGradeTemplate?.hasBranches && (
                <FormControl fullWidth size="small" required>
                  <InputLabel>{t('selectBranch')}</InputLabel>
                  <Select label={t('selectBranch')} value={selectedBranch} onChange={e => setSelectedBranch(e.target.value as string)}>
                    {SCHOOL_TYPES_DATA.lycee.branches?.map(b => (
                      <MenuItem key={b} value={b}>{translateBranchName(b, t)}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {/* Subjects picker */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                    {t('subjects')} ({selectedSubjects.length})
                  </Typography>
                  <Button size="small" onClick={toggleSelectAll} sx={{ textTransform: 'none', py: 0, fontSize: '0.78rem' }}>
                    {allVisibleSelected
                      ? (locale === 'ar' ? 'إلغاء تحديد الكل' : locale === 'fr' ? 'Tout désélectionner' : 'Deselect All')
                      : (locale === 'ar' ? 'تحديد الكل' : locale === 'fr' ? 'Tout sélectionner' : 'Select All')
                    }
                  </Button>
                </Box>
                <TextField
                  size="small" fullWidth
                  placeholder={locale === 'ar' ? 'بحث في المواد...' : locale === 'fr' ? 'Rechercher une matière...' : 'Search subjects…'}
                  value={subjectSearch}
                  onChange={e => setSubjectSearch(e.target.value)}
                  sx={{ mb: 1.5 }}
                  slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
                />
                <Box sx={{ maxHeight: 210, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 2, p: 0.75, bgcolor: '#f8fafc' }}>
                  {visibleSubjects.length === 0 ? (
                    <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', textAlign: 'center', py: 2 }}>
                      {locale === 'ar' ? 'لا توجد مواد تطابق البحث' : locale === 'fr' ? 'Aucune matière trouvée' : 'No subjects match search'}
                    </Typography>
                  ) : (
                    visibleSubjects.map(code => (
                      <FormControlLabel
                        key={code}
                        sx={{ width: '100%', m: 0, px: 0.5, py: 0.25, borderRadius: 1, '&:hover': { bgcolor: '#f1f5f9' } }}
                        control={
                          <Checkbox size="small" checked={selectedSubjects.includes(code)} onChange={e => {
                            if (e.target.checked) setSelectedSubjects(p => [...p, code]);
                            else setSelectedSubjects(p => p.filter(c => c !== code));
                          }} />
                        }
                        label={<Typography variant="body2" sx={{ fontSize: '0.83rem' }}>{t(`subj_${code}`)}</Typography>}
                      />
                    ))
                  )}
                </Box>
              </Box>
            </Box>

            {gradeError && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{gradeError}</Alert>}
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button onClick={() => { setShowGradeModal(false); resetGradeForm(); }} color="inherit" sx={{ fontWeight: 600 }}>
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={gradeLoading || !selectedGradeTemplate || (schoolType === 'lycee' && !!selectedGradeTemplate?.hasBranches && !selectedBranch)}
            >
              {gradeLoading ? <CircularProgress size={20} /> : t('create')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ================================================================
          ADD TEACHER DIALOG
      ================================================================ */}
      <Dialog open={showTeacherModal} onClose={() => setShowTeacherModal(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleTeacherSubmit}>
          <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{t('addTeacherTitle')}</DialogTitle>
          <DialogContent dividers sx={{ pt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField fullWidth size="small" label={t('firstName')} required value={teacherForm.name} onChange={e => setTeacherForm(p => ({ ...p, name: e.target.value }))} />
              <TextField fullWidth size="small" label={t('lastName')} required value={teacherForm.lastname} onChange={e => setTeacherForm(p => ({ ...p, lastname: e.target.value }))} />
              <TextField fullWidth size="small" label={t('email')} type="email" required value={teacherForm.email} onChange={e => setTeacherForm(p => ({ ...p, email: e.target.value }))} />
              <TextField fullWidth size="small" label={t('password')} type="password" required slotProps={{ htmlInput: { minLength: 6 } }} value={teacherForm.password} onChange={e => setTeacherForm(p => ({ ...p, password: e.target.value }))} />
              <TextField fullWidth size="small" label={t('phone')} required value={teacherForm.phone_number} onChange={e => setTeacherForm(p => ({ ...p, phone_number: e.target.value }))} />
              <FormControlLabel
                control={<Checkbox checked={teacherForm.IsAdmin} onChange={e => setTeacherForm(p => ({ ...p, IsAdmin: e.target.checked }))} />}
                label={t('isAdmin')}
              />
            </Box>
            {teacherError && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{teacherError}</Alert>}
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button onClick={() => setShowTeacherModal(false)} color="inherit" sx={{ fontWeight: 600 }}>{t('cancel')}</Button>
            <Button type="submit" variant="contained" disabled={teacherLoading}>
              {teacherLoading ? <CircularProgress size={20} /> : t('create')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ================================================================
          DELETE GRADE CONFIRMATION
      ================================================================ */}
      <Dialog open={!!deleteGradeId} onClose={() => setDeleteGradeId(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          {locale === 'ar' ? 'تأكيد الحذف' : locale === 'fr' ? 'Confirmer la suppression' : 'Confirm Deletion'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>{t('deleteGradeConfirm')}</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteGradeId(null)} color="inherit" sx={{ fontWeight: 600 }}>{t('cancel')}</Button>
          <Button variant="contained" color="error" onClick={() => deleteGradeId && handleDeleteGrade(deleteGradeId)}>
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================================================================
          DELETE SUBJECT CONFIRMATION
      ================================================================ */}
      <Dialog open={!!deleteSubjectConfirm} onClose={() => setDeleteSubjectConfirm(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          {locale === 'ar' ? 'تأكيد الإزالة' : locale === 'fr' ? 'Confirmer la suppression' : 'Confirm Removal'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>{t('deleteSubjectConfirm')}</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteSubjectConfirm(null)} color="inherit" sx={{ fontWeight: 600 }}>{t('cancel')}</Button>
          <Button variant="contained" color="error" onClick={() => deleteSubjectConfirm && handleRemoveSubject(deleteSubjectConfirm.gradeId, deleteSubjectConfirm.code)}>
            {t('remove')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================================================================
          SNACKBAR
      ================================================================ */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack(p => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: isRtl ? 'right' : 'left' }}
      >
        <Alert severity={snack.severity} onClose={() => setSnack(p => ({ ...p, open: false }))} variant="filled" sx={{ borderRadius: 2 }}>
          {snack.msg}
        </Alert>
      </Snackbar>

    </ThemeProvider>
  );
}
