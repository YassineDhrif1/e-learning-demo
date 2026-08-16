'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Typography, TextField, Button, Card, CardContent, IconButton, Divider, Paper, CardActionArea, CardMedia, Stack, Avatar, LinearProgress, Snackbar, Alert, useTheme, Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem, Tabs, Tab } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import FolderIcon from '@mui/icons-material/Folder';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ImageIcon from '@mui/icons-material/Image';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import MovieIcon from '@mui/icons-material/Movie';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { VideoService, VideoItem, Album } from '@/services/video.service';
import { useLanguage } from '@/context/LanguageContext';
import AccessCodeManager from '@/components/AccessCodeManager';

function TeacherVideoThumbnail({ video }: { video: VideoItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let hlsInstance: any = null;

    const setup = async () => {
      let url: string | null = video.video?.processedUrl || video.video?.dataUrl || video.thumbnail || null;

      if (!url && video.status === 'ready') {
        try {
          const signed = await VideoService.getSignedUrl(video.id);
          url = signed.playlistUrl;
        } catch {
          if (isMounted) setHasError(true);
          return;
        }
      }

      if (!url || !isMounted) return;

      if (url.startsWith('data:image/') || url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.svg')) {
        setLoaded(true);
        return;
      }

      if (!videoRef.current) return;

      if (url.includes('.m3u8')) {
        try {
          const Hls = (await import('hls.js')).default;
          if (Hls.isSupported() && videoRef.current) {
            hlsInstance = new Hls({ enableWorker: false });
            hlsInstance.loadSource(url);
            hlsInstance.attachMedia(videoRef.current);
            hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
              if (isMounted && videoRef.current) {
                try { videoRef.current.currentTime = 0.5; } catch {}
                setLoaded(true);
              }
            });
            return;
          }
        } catch {
          // Fallback to image thumbnail if HLS fails in demo
        }
      }

      if (videoRef.current) {
        videoRef.current.src = url;
        try { videoRef.current.currentTime = 0.5; } catch {}
        setLoaded(true);
      }
    };

    void setup();

    return () => {
      isMounted = false;
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [video]);

  if (hasError) {
    return (
      <Box sx={{ width: '100%', height: '100%', bgcolor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
        <MovieIcon sx={{ fontSize: 40, color: 'rgba(255,255,255,0.3)' }} />
      </Box>
    );
  }

  const thumbUrl = video.video?.processedUrl || video.video?.dataUrl || video.thumbnail;

  return (
    <Box sx={{ width: '100%', height: '100%', position: 'relative', bgcolor: '#000', overflow: 'hidden' }}>
      {thumbUrl && (thumbUrl.startsWith('data:image/') || thumbUrl.includes('svg')) ? (
        <Box
          component="img"
          src={thumbUrl}
          alt={video.title}
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <video
          ref={videoRef}
          preload="metadata"
          muted
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: loaded ? 1 : 0.6, transition: 'opacity 0.3s' }}
          onContextMenu={(e) => e.preventDefault()}
        />
      )}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(15,23,42,0.7) 0%, rgba(0,0,0,0.1) 60%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            bgcolor: 'rgba(15,23,42,0.65)',
            backdropFilter: 'blur(4px)',
            border: '1.5px solid rgba(255,255,255,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'scale(1.1)' }
          }}
        >
          ▶
        </Box>
      </Box>
    </Box>
  );
}

export default function SubjectVideosPage() {
  const params = useParams() as { gradeId: string; subjectCode: string };
  const router = useRouter();
  const { t, isRTL } = useLanguage();

  const { gradeId, subjectCode } = params || { gradeId: '', subjectCode: '' };

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState('');
  const [albumDialogOpen, setAlbumDialogOpen] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [newAlbumDesc, setNewAlbumDesc] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info'>('success');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const theme = useTheme();

  useEffect(() => {
    if (!gradeId || !subjectCode) return;
    VideoService.getAll(gradeId, subjectCode).then(setVideos);
    VideoService.getAlbums(gradeId, subjectCode).then(setAlbums);
  }, [gradeId, subjectCode]);

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(file => file.type === 'application/pdf');
    if (files.length === 0) return;
    setPdfFiles(prev => [...prev, ...files]);
    e.target.value = '';
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(file => file.type.startsWith('image/'));
    if (files.length === 0) return;
    setImageFiles(prev => [...prev, ...files]);
    e.target.value = '';
  };

  const handleRemovePdf = (index: number) => {
    setPdfFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveVideo = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setVideoFile(null);
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setVideoFile(null);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const file = e.target.files[0];
    setVideoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAdd = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setUploadProgress(10);
    setSnackbarOpen(false);
    try {
        const added = await VideoService.add(gradeId, subjectCode, {
          title: title.trim(),
          description: description.trim(),
          pdf: pdfFiles[0] || undefined,
          pdfs: pdfFiles.length ? pdfFiles : undefined,
          images: imageFiles.length ? imageFiles : undefined,
          video: videoFile || undefined,
          albumId: selectedAlbumId || undefined,
        });
      setUploadProgress(70);
      await new Promise(res => setTimeout(res, 350));
      setUploadProgress(100);
      setVideos(v => [added, ...v]);
      setTitle(''); setDescription(''); setPdfFiles([]); setImageFiles([]); setVideoFile(null); setPreviewUrl(null); setSelectedAlbumId('');
      setSnackbarMessage(t('addedVideoSuccessfully') || 'Added video successfully'); setSnackbarSeverity('success'); setSnackbarOpen(true);
    } catch (err) { console.error(err); setSnackbarMessage(t('failedToAddVideo') || 'Failed to add video'); setSnackbarSeverity('error'); setSnackbarOpen(true); }
    finally { setLoading(false); }
  };

  const handleRemove = async (id: string) => {
    await VideoService.remove(gradeId, subjectCode, id);
    setVideos(v => v.filter(x => x.id !== id));
  };

  const handleCreateAlbum = async () => {
    if (!newAlbumName.trim()) return;
    try {
      const created = await VideoService.addAlbum(gradeId, subjectCode, newAlbumName.trim(), newAlbumDesc.trim());
      setAlbums([...albums, created]);
      setNewAlbumName('');
      setNewAlbumDesc('');
      setAlbumDialogOpen(false);
      setSnackbarMessage(t('albumCreated') || 'Album created successfully!');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
    } catch (e) {
      console.error(e);
      setSnackbarMessage(t('failedToCreateAlbum') || 'Failed to create album');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  const handleRemoveAlbum = async (albumId: string) => {
    try {
      await VideoService.removeAlbum(gradeId, subjectCode, albumId);
      setAlbums(albums.filter(a => a.id !== albumId));
      setVideos(videos.map(v => v.albumId === albumId ? { ...v, albumId: null } : v));
      if (activeTab === albumId) {
        setActiveTab('all');
      }
      setSnackbarMessage(t('albumRemoved') || 'Album removed successfully');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
    } catch (e) {
      console.error(e);
      setSnackbarMessage(t('failedToRemoveAlbum') || 'Failed to remove album');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 1.5, sm: 2, md: 4 }, py: { xs: 2, md: 4 }, overflowX: 'hidden' }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => router.back()} sx={{ mb: 2 }}>{t('back') || 'Back'}</Button>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>{t ? t(`subj_${subjectCode}`) : subjectCode}</Typography>
      <Typography variant="body2" sx={{ color: '#64748b', mb: 3 }}>{t('addVideosSubtitle')}</Typography>

      <Card
        elevation={0}
        sx={{
          mb: 4,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          bgcolor: '#ffffff',
        }}
      >
        <Box sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: '#0f172a', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#38bdf8', width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 } }}>
              <MovieIcon fontSize="small" />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: '0.95rem', sm: '1.1rem' }, color: '#f8fafc' }}>
                {t('addVideo') || 'Add Video Lesson'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8', display: { xs: 'none', sm: 'block' } }}>
                {t('addVideosSubtitle')}
              </Typography>
            </Box>
          </Box>
        </Box>

        <CardContent sx={{ p: { xs: 1.5, sm: 3 } }}>
          <form onSubmit={handleAdd}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' }, gap: { xs: 2, sm: 3 }, width: '100%', maxWidth: '100%' }}>
              {/* Left Column: Lesson Metadata */}
              <Stack spacing={2}>
                <TextField
                  label={t('videoTitle') || 'Lesson Title'}
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  size="small"
                  fullWidth
                />

                <TextField
                  label={t('videoDescription') || 'Description'}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  size="small"
                  multiline
                  rows={4}
                  fullWidth
                />

                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' }, width: '100%' }}>
                  <FormControl size="small" sx={{ flexGrow: 1, width: '100%', minWidth: { xs: '100%', sm: 200 } }}>
                    <InputLabel id="album-select-label">{t('selectAlbum') || 'Select Album (Optional)'}</InputLabel>
                    <Select
                      labelId="album-select-label"
                      value={selectedAlbumId}
                      label={t('selectAlbum') || 'Select Album (Optional)'}
                      onChange={(e) => setSelectedAlbumId(e.target.value)}
                    >
                      <MenuItem value="">
                        <em>{t('noAlbum') || 'No Album (General)'}</em>
                      </MenuItem>
                      {albums.map((alb) => (
                        <MenuItem key={alb.id} value={alb.id}>
                          📁 {alb.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="outlined"
                    color="primary"
                    size="medium"
                    startIcon={<CreateNewFolderIcon />}
                    onClick={() => setAlbumDialogOpen(true)}
                    sx={{ whiteSpace: 'nowrap', borderRadius: 2, width: { xs: '100%', sm: 'auto' } }}
                  >
                    {t('createAlbum') || 'Create Album'}
                  </Button>
                </Box>
              </Stack>

              {/* Right Column: Video & Attachments */}
              <Stack spacing={2}>
                {/* 1. Main Video Upload */}
                <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, bgcolor: '#f8fafc', borderColor: videoFile ? '#3b82f6' : '#e2e8f0', width: '100%', maxWidth: '100%' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                    🎥 {t('uploadVideo') || 'Video File'} <Typography component="span" variant="caption" sx={{ color: '#ef4444' }}>*</Typography>
                  </Typography>

                  {videoFile && previewUrl ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ borderRadius: 2, overflow: 'hidden', bgcolor: '#000', maxHeight: 180 }}>
                        <video src={previewUrl} controls style={{ width: '100%', maxHeight: 180 }} controlsList="nodownload" onContextMenu={(e) => e.preventDefault()} />
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#ffffff', p: 1, borderRadius: 1.5, border: '1px solid #e2e8f0', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                          <MovieIcon sx={{ color: '#2563eb', flexShrink: 0 }} />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography noWrap variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>{videoFile.name}</Typography>
                            <Typography variant="caption" sx={{ color: '#64748b' }}>{(videoFile.size / 1024 / 1024).toFixed(1)} MB</Typography>
                          </Box>
                        </Box>
                        <IconButton size="small" color="error" onClick={handleRemoveVideo} title={t('removeFile') || 'Remove'} sx={{ flexShrink: 0 }}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ) : (
                    <Button
                      component="label"
                      variant="outlined"
                      fullWidth
                      startIcon={<CloudUploadIcon />}
                      sx={{
                        py: { xs: 2, sm: 2.5 },
                        borderStyle: 'dashed',
                        borderWidth: 2,
                        borderRadius: 2,
                        borderColor: '#cbd5e1',
                        color: '#475569',
                        fontSize: { xs: '0.8rem', sm: '0.875rem' },
                        '&:hover': { borderColor: '#2563eb', bgcolor: '#eff6ff' }
                      }}
                    >
                      {t('dragAndDropFiles') || 'Click to upload video file'}
                      <input hidden accept="video/*" type="file" onChange={handleVideoChange} />
                    </Button>
                  )}
                </Paper>

                {/* 2. Cumulative PDF Attachments */}
                <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, bgcolor: '#ffffff', width: '100%', maxWidth: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 1.5, flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.8, fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                      <PictureAsPdfIcon sx={{ color: '#dc2626', fontSize: 18 }} />
                      {t('attachedPdfs')} ({pdfFiles.length})
                    </Typography>

                    <Button
                      component="label"
                      size="small"
                      variant={pdfFiles.length > 0 ? "contained" : "outlined"}
                      color="secondary"
                      startIcon={<AddIcon />}
                      sx={{ borderRadius: 2, fontSize: '0.78rem', width: { xs: '100%', sm: 'auto' } }}
                    >
                      {pdfFiles.length > 0 ? (t('addAnotherPdf') || '+ Add another PDF') : (t('uploadPdf') || 'Upload PDF')}
                      <input hidden accept="application/pdf" type="file" multiple onChange={handlePdfChange} />
                    </Button>
                  </Box>

                  {pdfFiles.length > 0 ? (
                    <Stack spacing={1}>
                      {pdfFiles.map((file, index) => (
                        <Box key={`pdf-${file.name}-${index}`} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, borderRadius: 1.5, bgcolor: '#fef2f2', border: '1px solid #fee2e2', gap: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                            <PictureAsPdfIcon sx={{ color: '#dc2626', fontSize: 18, flexShrink: 0 }} />
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography noWrap variant="body2" sx={{ fontWeight: 600, color: '#991b1b', fontSize: '0.8rem' }}>{file.name}</Typography>
                              <Typography variant="caption" sx={{ color: '#7f1d1d' }}>{(file.size / 1024).toFixed(0)} KB</Typography>
                            </Box>
                          </Box>
                          <IconButton size="small" color="error" onClick={() => handleRemovePdf(index)} title={t('removeFile') || 'Remove'} sx={{ flexShrink: 0 }}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="caption" sx={{ color: '#94a3b8', fontStyle: 'italic', display: 'block' }}>
                      {t('noPdfSelected') || 'No PDF selected'}
                    </Typography>
                  )}
                </Paper>

                {/* 3. Cumulative Image Attachments */}
                <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, bgcolor: '#ffffff', width: '100%', maxWidth: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 1.5, flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.8, fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                      <ImageIcon sx={{ color: '#16a34a', fontSize: 18 }} />
                      {t('attachedImages')} ({imageFiles.length})
                    </Typography>

                    <Button
                      component="label"
                      size="small"
                      variant={imageFiles.length > 0 ? "contained" : "outlined"}
                      color="secondary"
                      startIcon={<AddIcon />}
                      sx={{ borderRadius: 2, fontSize: '0.78rem', width: { xs: '100%', sm: 'auto' } }}
                    >
                      {imageFiles.length > 0 ? (t('addAnotherImage') || '+ Add another image') : (t('uploadImages') || 'Upload images')}
                      <input hidden accept="image/*" type="file" multiple onChange={handleImageChange} />
                    </Button>
                  </Box>

                  {imageFiles.length > 0 ? (
                    <Stack spacing={1}>
                      {imageFiles.map((file, index) => (
                        <Box key={`img-${file.name}-${index}`} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, borderRadius: 1.5, bgcolor: '#f0fdf4', border: '1px solid #dcfce7', gap: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                            <Box
                              component="img"
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              sx={{ width: 32, height: 32, borderRadius: 1, objectFit: 'cover', flexShrink: 0 }}
                            />
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography noWrap variant="body2" sx={{ fontWeight: 600, color: '#166534', fontSize: '0.8rem' }}>{file.name}</Typography>
                              <Typography variant="caption" sx={{ color: '#14532d' }}>{(file.size / 1024).toFixed(0)} KB</Typography>
                            </Box>
                          </Box>
                          <IconButton size="small" color="error" onClick={() => handleRemoveImage(index)} title={t('removeFile') || 'Remove'} sx={{ flexShrink: 0 }}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="caption" sx={{ color: '#94a3b8', fontStyle: 'italic', display: 'block' }}>
                      {t('noFileSelected') || 'No file selected'}
                    </Typography>
                  )}
                </Paper>
              </Stack>
            </Box>

            {/* Bottom Actions Bar */}
            <Divider sx={{ my: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2, width: '100%' }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading || !videoFile || !title.trim()}
                sx={{
                  width: { xs: '100%', sm: 'auto' },
                  px: 4,
                  py: 1.2,
                  borderRadius: 2.5,
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                }}
              >
                {loading ? (t('adding') || 'Uploading...') : (t('addVideo') || 'Add Video Lesson')}
              </Button>
            </Box>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <Box sx={{ mt: 2 }}>
                <LinearProgress variant="determinate" value={uploadProgress} sx={{ height: 8, borderRadius: 2 }} />
                <Typography variant="caption" sx={{ color: '#475569', mt: 0.5, display: 'block', textAlign: 'center' }}>
                  {Math.round(uploadProgress)}% {t('processing') || 'Uploading & Processing'}
                </Typography>
              </Box>
            )}
          </form>
        </CardContent>
      </Card>

      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>{t('videos')} ({videos.length})</Typography>

        {albums.length > 0 && (
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs
              value={activeTab}
              onChange={(_, val) => setActiveTab(val)}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              dir={isRTL ? 'rtl' : 'ltr'}
              sx={{
                width: '100%',
                maxWidth: '100%',
                overflow: 'hidden',
                '& .MuiTabs-scroller': { direction: isRTL ? 'rtl' : 'ltr' },
                '& .MuiTabs-flexContainer': { flexDirection: isRTL ? 'row-reverse' : 'row' },
                '& .MuiTabs-indicator': { display: 'none' },
              }}
            >
              <Tab label={`${t('allVideos') || 'All Videos'} (${videos.length})`} value="all" />
              <Tab
                label={`${t('generalVideos') || 'General Videos'} (${videos.filter(v => !v.albumId).length})`}
                value="general"
              />
              {albums.map((alb) => (
                <Tab
                  key={alb.id}
                  value={alb.id}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FolderIcon fontSize="small" />
                      <span>{alb.name} ({videos.filter(v => v.albumId === alb.id).length})</span>
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(t('deleteAlbumConfirm') || 'Delete this album?')) {
                            handleRemoveAlbum(alb.id);
                          }
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '2px',
                          borderRadius: '50%',
                          color: '#ef4444',
                          cursor: 'pointer',
                          marginLeft: '4px',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 14 }} />
                      </span>
                    </Box>
                  }
                />
              ))}
            </Tabs>
          </Box>
        )}

        {(() => {
          const filteredVideos = videos.filter(v => {
            if (activeTab === 'all') return true;
            if (activeTab === 'general') return !v.albumId;
            return v.albumId === activeTab;
          });

          return filteredVideos.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="body2" sx={{ color: '#94a3b8' }}>{t('noVideosYet') || 'No videos yet.'}</Typography>
            </Paper>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2, width: '100%' }}>
              {filteredVideos.map(v => (
                <Box key={v.id} sx={{ minWidth: 0, width: '100%' }}>
                  <Card>
                    <CardActionArea onClick={() => router.push(`/dashboard/grade/${gradeId}/subject/${subjectCode}/video/${v.id}`)}>
                      {v.status === 'ready' ? (
                        <Box sx={{ height: 170, width: '100%', position: 'relative', overflow: 'hidden' }}>
                          <TeacherVideoThumbnail video={v} />
                        </Box>
                      ) : v.status === 'processing' ? (
                        <Box sx={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f1f5f9' }}>
                          <Typography variant="caption" sx={{ color: '#94a3b8' }}>⏳ {t('processing') || 'Processing...'}</Typography>
                        </Box>
                      ) : (
                        <Box sx={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f1f5f9' }}>
                          <Typography variant="caption" sx={{ color: '#94a3b8' }}>{t('noPreview')}</Typography>
                        </Box>
                      )}
                      <CardContent>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{v.title}</Typography>
                        <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>{v.description}</Typography>
                      </CardContent>
                    </CardActionArea>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                      <IconButton size="small" onClick={() => handleRemove(v.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Card>
                </Box>
              ))}
            </Box>
          );
        })()}
      </Box>

      {/* Create Album Dialog */}
      <Dialog open={albumDialogOpen} onClose={() => setAlbumDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{t('createAlbum') || 'Create Album'}</DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <TextField
              label={t('albumName') || 'Album Name'}
              required
              value={newAlbumName}
              onChange={(e) => setNewAlbumName(e.target.value)}
              size="small"
              fullWidth
            />
            <TextField
              label={t('albumDescription') || 'Album Description (Optional)'}
              value={newAlbumDesc}
              onChange={(e) => setNewAlbumDesc(e.target.value)}
              size="small"
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setAlbumDialogOpen(false)} color="inherit" sx={{ fontWeight: 600 }}>
            {t('cancel')}
          </Button>
          <Button onClick={handleCreateAlbum} variant="contained" disabled={!newAlbumName.trim()}>
            {t('create')}
          </Button>
        </DialogActions>
      </Dialog>

      <AccessCodeManager
        gradeId={gradeId}
        subjectCode={subjectCode}
        subjectName={t ? t(`subj_${subjectCode}`) : subjectCode}
      />
      <Snackbar open={snackbarOpen} autoHideDuration={4000} onClose={() => setSnackbarOpen(false)}>
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
