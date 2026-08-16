'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Snackbar,
  Tooltip,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useLanguage } from '@/context/LanguageContext';
import AccessCodeService, { AccessCodeDuration, AccessCode } from '@/services/access-code.service';

interface AccessCodeManagerProps {
  gradeId: string;
  subjectCode: string;
  subjectName: string;
}

export default function AccessCodeManager({
  gradeId,
  subjectCode,
  subjectName,
}: AccessCodeManagerProps) {
  const { t, locale } = useLanguage();
  const isRtl = locale === 'ar';

  const [codes, setCodes] = useState<AccessCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<AccessCodeDuration>('ONE_MONTH');
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [error, setError] = useState('');
  const [snack, setSnack] = useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({
    open: false,
    msg: '',
    severity: 'success',
  });
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const usedCodes = codes.filter(code => !!code.usedBy);
  const unusedCodes = codes.filter(code => !code.usedBy);

  const durationOptions: Array<{ value: AccessCodeDuration; label: string }> = [
    { value: 'ONE_MONTH', label: t('durationOneMonth') },
    { value: 'THREE_MONTHS', label: t('durationThreeMonths') },
    { value: 'ONE_YEAR', label: t('durationOneYear') },
  ];

  const fetchCodes = useCallback(async () => {
    setLoading(true);
    try {
      const result = await AccessCodeService.getAccessCodesForSubject(gradeId, subjectCode);
      setCodes(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('tooManyAttempts');
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [gradeId, subjectCode, t]);

  useEffect(() => {
    fetchCodes();
  }, [fetchCodes]);

  const handleGenerateCode = async () => {
    const safeCount = Math.max(1, Math.min(99, Number(selectedQuantity) || 1));
    setSelectedQuantity(safeCount);
    setGeneratingCode(true);
    setError('');
    try {
      const result = await AccessCodeService.createAccessCode(gradeId, subjectCode, selectedDuration, safeCount);
      const createdCodes = Array.isArray(result) ? result : [result];
      setCodes(prev => [...createdCodes, ...prev]);
      setOpenDialog(false);
      setSnack({
        open: true,
        msg: safeCount === 1 ? (t('accessCodeCreated') || 'Access code created successfully!') : `${safeCount} ${t('accessCodesCreated') || 'codes created successfully!'}`,
        severity: 'success',
      });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : t('tooManyAttempts');
      setError(errorMsg);
      setSnack({ open: true, msg: errorMsg, severity: 'error' });
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setSnack({ open: true, msg: t('copiedCode'), severity: 'success' });
  };

  const handleDeleteCode = async (codeId: string) => {
    try {
      await AccessCodeService.deleteAccessCode(codeId);
      setCodes((currentCodes) => currentCodes.filter((c) => c.id !== codeId));
      setDeleteConfirm(null);
      setSnack({ open: true, msg: t('codeDeleted') || 'Code deleted successfully', severity: 'success' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('tooManyAttempts');
      setSnack({ open: true, msg: message, severity: 'error' });
    }
  };

  const formatDate = (date: string) => {
    try {
      const d = new Date(date);
      return d.toLocaleDateString('en-GB');
    } catch (e) {
      return date;
    }
  };

  const isCodeExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  return (
    <Card sx={{ mt: 4, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', direction: isRtl ? 'rtl' : 'ltr' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {t('accessCodes')}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b' }}>
              {subjectName}
            </Typography>
            <Chip
              label={codes.length}
              size="small"
              sx={{ bgcolor: '#e0e7ff', color: '#4f46e5', fontWeight: 700 }}
            />
          </Box>
        }
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
            size="small"
          >
            {t('generateAccessCode')}
          </Button>
        }
        sx={{ pb: 2 }}
      />

      <CardContent>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 3 }}>
          <Paper sx={{ p: 2, borderRadius: 2, bgcolor: '#ecfdf5', border: '1px solid #bbf7d0' }}>
            <Typography variant="caption" sx={{ color: '#166534', fontWeight: 700, textTransform: 'uppercase' }}>
              {t('usedCodes') || 'Used codes'}
            </Typography>
            <Typography variant="h6" sx={{ mt: 1, color: '#166534', fontWeight: 800 }}>{usedCodes.length}</Typography>
          </Paper>
          <Paper sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <Typography variant="caption" sx={{ color: '#334155', fontWeight: 700, textTransform: 'uppercase' }}>
              {t('unusedCodes') || 'Unused codes'}
            </Typography>
            <Typography variant="h6" sx={{ mt: 1, color: '#0f172a', fontWeight: 800 }}>{unusedCodes.length}</Typography>
          </Paper>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: '#0f172a' }}>
            {t('usedCodes') || 'Used codes'}
          </Typography>
          {usedCodes.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>{t('noUsedCodes') || 'No code has been used yet.'}</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {usedCodes.map(code => (
                <Paper key={code.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#166534' }}>{code.code}</Typography>
                    <Typography variant="caption" sx={{ color: '#166534' }}>
                      {code.usedByStudent ? `${code.usedByStudent.name} ${code.usedByStudent.lastname}` : ''}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: '#0f172a' }}>
            {t('unusedCodes') || 'Unused codes'}
          </Typography>
          {unusedCodes.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>{t('allCodesUsed') || 'All codes for this subject have been used.'}</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {unusedCodes.map(code => (
                <Paper key={code.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>{code.code}</Typography>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      {code.expiresAt ? new Date(code.expiresAt).toLocaleDateString() : ''}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : codes.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#94a3b8', textAlign: 'center', py: 3 }}>
            {t('noAccessCodes')}
          </Typography>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>{t('code')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>{t('codeDuration')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>{t('createdAt')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }}>{t('expiresAt')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#334155' }} align="right">
                    {t('actions') || 'Actions'}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {codes.map((code) => (
                  <TableRow
                    key={code.id}
                    sx={{
                      '&:hover': { bgcolor: '#f8fafc' },
                      opacity: isCodeExpired(code.expiresAt) ? 0.6 : 1,
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <code
                          style={{
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            fontFamily: 'monospace',
                            color: '#2563eb',
                          }}
                        >
                          {code.code}
                        </code>
                        {isCodeExpired(code.expiresAt) && (
                          <Chip label={t('expired') || 'Expired'} size="small" color="error" variant="outlined" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          code.duration === 'ONE_MONTH'
                            ? t('durationOneMonth')
                            : code.duration === 'THREE_MONTHS'
                              ? t('durationThreeMonths')
                              : t('durationOneYear')
                        }
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.85rem' }}>
                      {formatDate(code.createdAt)}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.85rem' }}>
                      {formatDate(code.expiresAt)}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title={t('copyCode')}>
                        <IconButton
                          size="small"
                          onClick={() => handleCopyCode(code.code)}
                          sx={{ color: '#2563eb', '&:hover': { bgcolor: '#e0e7ff' } }}
                        >
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t('deleteAccessCode')}>
                        <IconButton
                          size="small"
                          onClick={() => setDeleteConfirm(code.id)}
                          sx={{ color: '#ef4444', '&:hover': { bgcolor: '#fee2e2' } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>

      {/* Generate Code Dialog */}
      <Dialog open={openDialog} onClose={() => !generatingCode && setOpenDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{t('generateAccessCode')}</DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="body2" sx={{ color: '#64748b' }}>
              {t('codeDuration')}
            </Typography>
            <FormControl fullWidth size="small">
              <InputLabel>{t('codeDuration')}</InputLabel>
              <Select
                value={selectedDuration}
                label={t('codeDuration')}
                onChange={(e) => setSelectedDuration(e.target.value as AccessCodeDuration)}
                disabled={generatingCode}
              >
                {durationOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box>
              <Typography variant="body2" sx={{ color: '#64748b', mb: 1 }}>
                {t('numberOfCodes') || 'Number of codes'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                {[1, 5, 10].map((count) => (
                  <Button
                    key={count}
                    size="small"
                    variant={selectedQuantity === count ? 'contained' : 'outlined'}
                    onClick={() => setSelectedQuantity(count)}
                    disabled={generatingCode}
                  >
                    {count === 1 ? t('generateOneCode') || '1 code' : `${count} ${t('codes') || 'codes'}`}
                  </Button>
                ))}
              </Box>
              <TextField
                fullWidth
                size="small"
                type="number"
                label={t('customCodeCount') || 'Custom quantity'}
                value={selectedQuantity}
                slotProps={{
                  htmlInput: {
                    min: 1,
                    max: 99,
                    step: 1,
                  },
                }}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (Number.isNaN(value)) return;
                  setSelectedQuantity(Math.min(99, Math.max(1, value)));
                }}
                disabled={generatingCode}
              />
            </Box>
          </Box>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            disabled={generatingCode}
            color="inherit"
            sx={{ fontWeight: 600 }}
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleGenerateCode}
            variant="contained"
            disabled={generatingCode}
          >
            {generatingCode ? <CircularProgress size={20} sx={{ mr: 1 }} /> : t('create')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{t('deleteAccessCode')}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#475569', mt: 1 }}>
            {t('deleteAccessCodeConfirm')}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteConfirm(null)} color="inherit" sx={{ fontWeight: 600 }}>
            {t('cancel')}
          </Button>
          <Button
            onClick={() => deleteConfirm && handleDeleteCode(deleteConfirm)}
            variant="contained"
            color="error"
          >
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for feedback */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnack({ ...snack, open: false })}
          severity={snack.severity}
          sx={{ borderRadius: 2 }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Card>
  );
}
