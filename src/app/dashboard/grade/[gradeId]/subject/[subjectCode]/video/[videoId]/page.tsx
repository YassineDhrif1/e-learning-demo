'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Typography, Button, Paper, TextField } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { VideoService, VideoItem } from '@/services/video.service';
import { CommentService } from '@/services/comment.service';
import { useLanguage } from '@/context/LanguageContext';

interface CommentThread {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  student: { id: string; name: string; lastname: string };
  replies: Array<{
    id: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    teacher?: { id: string; name: string; lastname: string } | null;
    student?: { id: string; name: string; lastname: string } | null;
  }>;
}

/**
 * Simple demo video player
 */
function VideoPlayer({ streamUrl }: { streamUrl: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!streamUrl || !videoRef.current) return;

    try {
      videoRef.current.src = streamUrl;
      videoRef.current.load();
    } catch (error) {
      console.error('Demo video load failed:', error);
    }
  }, [streamUrl]);

  return (
    <video
      ref={videoRef}
      controls
      preload="metadata"
      playsInline
      controlsList="nodownload"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        background: '#000',
      }}
    />
  );
}

export default function VideoDetailPage() {
  const params = useParams() as { gradeId: string; subjectCode: string; videoId: string };
  const router = useRouter();
  const { t } = useLanguage();

  const { gradeId, subjectCode, videoId } = params || { gradeId: '', subjectCode: '', videoId: '' };

  const [video, setVideo] = useState<VideoItem | null>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [comments, setComments] = useState<CommentThread[]>([]);
  const [commentLoading, setCommentLoading] = useState(true);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gradeId || !subjectCode || !videoId) return;

    const loadVideo = async () => {
      try {
        setLoading(true);
        const list = await VideoService.getAll(gradeId, subjectCode);
        const matchingVideo = list.find(v => v.id === videoId) || await VideoService.getById(videoId);
        setVideo(matchingVideo || null);

        if (matchingVideo?.status === 'ready') {
          const signed = await VideoService.getSignedUrl(videoId);
          setStreamUrl(signed.playlistUrl);
        }
      } catch (error) {
        console.error('Failed to load video details:', error);
        setVideo(null);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [gradeId, subjectCode, videoId]);

  useEffect(() => {
    if (!videoId) return;
    loadComments();
  }, [videoId]);

  const loadComments = async () => {
    try {
      setCommentLoading(true);
      const data = await CommentService.getVideoComments(videoId);
      setComments(data);
    } catch (error) {
      console.error('Failed to load comments:', error);
      setComments([]);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    try {
      await CommentService.addTeacherReply(commentId, replyText.trim());
      setReplyText('');
      setReplyingToId(null);
      await loadComments();
    } catch (error) {
      console.error('Failed to add reply:', error);
      alert(t('failedToAddReply') || 'Failed to add reply');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm(t('deleteCommentConfirm') || 'Delete this comment?')) return;

    try {
      await CommentService.deleteCommentAsTeacher(commentId);
      await loadComments();
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('Failed to delete comment');
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    if (!confirm(t('deleteReplyConfirm') || 'Delete this reply?')) return;

    try {
      await CommentService.deleteTeacherReply(replyId);
      await loadComments();
    } catch (error) {
      console.error('Failed to delete reply:', error);
      alert(t('failedToDeleteReply') || 'Failed to delete reply');
    }
  };

  if (loading) return (
    <Box sx={{ p: 4 }}>
      <Typography>{t('loading') || 'Loading...'}</Typography>
    </Box>
  );

  if (!video) return (
    <Box sx={{ p: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => router.back()} sx={{ mb: 2 }}>{t('back') || 'Back'}</Button>
      <Paper sx={{ p: 3 }}>
        <Typography>{t('videoNotFound') || 'Video not found'}</Typography>
      </Paper>
    </Box>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1440, mx: 'auto' }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => router.back()} sx={{ mb: 2 }}>{t('back') || 'Back'}</Button>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>{video.title}</Typography>
      <Typography variant="body2" sx={{ color: '#64748b', mb: 2 }}>{video.description}</Typography>

      <Paper sx={{ mb: 3, bgcolor: '#000', borderRadius: 2, overflow: 'hidden', boxShadow: '0 18px 45px rgba(15, 23, 42, 0.12)' }}>
        {video.status === 'ready' && streamUrl ? (
          <Box sx={{ width: '100%', aspectRatio: '16/9' }}>
            <VideoPlayer streamUrl={streamUrl} />
          </Box>
        ) : video.status === 'processing' ? (
          <Box sx={{ height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>⏳ {t('processing') || 'Still processing...'}</Typography>
          </Box>
        ) : (
          <Box sx={{ height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>{t('noVideoFile') || 'No video file available'}</Typography>
          </Box>
        )}
      </Paper>

      <Box sx={{ mt: 2 }}>
        <Paper sx={{ p: 2, bgcolor: '#f1f5f9', borderRadius: 1, mb: 3 }}>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            <strong>{t('videoStatus') || 'Status'}:</strong> {video.status}
          </Typography>
          <br/>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            <strong>{t('uploadedDate') || 'Uploaded'}:</strong> {new Date(video.createdAt).toLocaleDateString()}
          </Typography>
        </Paper>
      </Box>

      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>{t('comments')}</Typography>
        {commentLoading ? (
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ color: '#64748b' }}>{t('loading') || 'Loading comments...'}</Typography>
          </Paper>
        ) : comments.length === 0 ? (
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ color: '#64748b' }}>{t('noComments')}</Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {comments.map((comment) => (
              <Paper key={comment.id} sx={{ p: 2.5, borderRadius: 2, backgroundColor: '#f8fafc' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {comment.student.name} {comment.student.lastname}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      {new Date(comment.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Button
                    color="error"
                    variant="text"
                    size="small"
                    onClick={() => handleDeleteComment(comment.id)}
                  >
                    {t('delete')}
                  </Button>
                </Box>

                <Typography variant="body2" sx={{ mt: 1.5, color: '#0f172a', lineHeight: 1.7 }}>
                  {comment.content}
                </Typography>

                {comment.replies.length > 0 && (
                  <Box sx={{ mt: 2, pl: 2, borderLeft: '2px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {comment.replies.map((reply) => {
                      const replyAuthor = reply.teacher ?? reply.student;
                      const authorRole = reply.teacher ? t('teacherLabel') : reply.student ? t('studentLabel') : t('teacherLabel');

                      return (
                        <Box key={reply.id} sx={{ backgroundColor: '#fff', borderRadius: 1.5, p: 1.5 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'flex-start' }}>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1d4ed8' }}>
                                {reply.teacher ? '👨‍🏫' : '👤'} {replyAuthor?.name || ''} {replyAuthor?.lastname || ''} ({authorRole})
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748b' }}>
                                {new Date(reply.createdAt).toLocaleString()}
                              </Typography>
                            </Box>
                            <Button
                              color="error"
                              variant="text"
                              size="small"
                              onClick={() => handleDeleteReply(reply.id)}
                            >
                              {t('delete')}
                            </Button>
                          </Box>
                          <Typography variant="body2" sx={{ mt: 1, color: '#0f172a', lineHeight: 1.6 }}>
                            {reply.content}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                )}

                {replyingToId === comment.id ? (
                  <Box sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={t('replyToComment') || 'Write a reply...'}
                    />
                    <Box sx={{ mt: 1.5, display: 'flex', gap: 1 }}>
                      <Button variant="contained" onClick={() => handleAddReply(comment.id)}>
                        {t('reply')}
                      </Button>
                      <Button variant="outlined" onClick={() => {
                        setReplyingToId(null);
                        setReplyText('');
                      }}>
                        {t('cancel')}
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Button
                    variant="text"
                    sx={{ mt: 1.5, px: 0 }}
                    onClick={() => {
                      setReplyingToId(comment.id);
                      setReplyText('');
                    }}
                  >
                    {t('reply')}
                  </Button>
                )}
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
