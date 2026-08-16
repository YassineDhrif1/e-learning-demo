'use client';

import { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { StudentAuthService } from '@/services/student-auth.service';
import { StudentAccessService } from '@/services/student-access.service';
import { CommentService } from '@/services/comment.service';
import { useLanguage } from '@/context/LanguageContext';
import PageLoader from '@/components/PageLoader';

interface VideoDetails {
  id: string;
  title: string;
  description?: string;
  status: string;
  createdAt: string;
  hasPdf: boolean;
  teacher: { name: string; lastname: string };
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  student: { id: string; name: string; lastname: string };
  replies: Reply[];
}

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  teacher?: { id: string; name: string; lastname: string };
  student?: { id: string; name: string; lastname: string };
}

/**
 * Simple demo video player
 */
function DemoVideoPlayer({ streamUrl, onError }: { streamUrl: string; onError?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!streamUrl || !videoRef.current) return;

    try {
      videoRef.current.src = streamUrl;
      videoRef.current.load();
    } catch (error) {
      console.error('Demo video load failed:', error);
      onError?.();
    }
  }, [streamUrl, onError]);

  return (
    <video
      ref={videoRef}
      controls
      preload="metadata"
      playsInline
      poster={videoRef.current?.dataset.poster || undefined}
      controlsList="nodownload noremoteplayback"
      disablePictureInPicture
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        background: '#000',
      }}
    />
  );
}

/**
 * Comment Section Component
 */
function CommentSection({ videoId, student }: { videoId: string; student: any }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const { t } = useLanguage();

  useEffect(() => {
    loadComments();
  }, [videoId]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const data = await CommentService.getVideoComments(videoId);
      setComments(data);
    } catch (err: any) {
      console.error(t('failedToLoadComments') || 'Failed to load comments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim()) return;

    try {
      setSubmitting(true);
      await CommentService.createComment(videoId, newCommentText);
      setNewCommentText('');
      await loadComments();
    } catch (err: any) {
      console.error(t('failedToAddComment') || 'Failed to add comment:', err);
      alert(t('failedToAddComment') || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateComment = async (commentId: string) => {
    if (!editingText.trim()) return;

    try {
      await CommentService.updateComment(commentId, editingText);
      setEditingCommentId(null);
      setEditingText('');
      await loadComments();
    } catch (err: any) {
      console.error(t('failedToUpdateComment') || 'Failed to update comment:', err);
      alert(t('failedToUpdateComment') || 'Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Delete this comment?')) return;

    try {
      await CommentService.deleteComment(commentId);
      await loadComments();
    } catch (err: any) {
      console.error(t('failedToDeleteComment') || 'Failed to delete comment:', err);
      alert(t('failedToDeleteComment') || 'Failed to delete comment');
    }
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    try {
      await CommentService.addStudentReply(commentId, replyText);
      setReplyingToId(null);
      setReplyText('');
      await loadComments();
    } catch (err: any) {
      console.error(t('failedToAddReply') || 'Failed to add reply:', err);
      alert(t('failedToAddReply') || 'Failed to add reply');
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    if (!confirm('Delete this reply?')) return;

    try {
      await CommentService.deleteStudentReply(replyId);
      await loadComments();
    } catch (err: any) {
      console.error(t('failedToDeleteReply') || 'Failed to delete reply:', err);
      alert(t('failedToDeleteReply') || 'Failed to delete reply');
    }
  };

  if (loading) {
    return <PageLoader message={t('loading') || 'Loading comments...'} minHeight={160} />;
  }

  return (
    <div style={{ width: '100%', padding: '0 0.25rem' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-color)' }}>
        💬 {t('comments') || 'Comments'}
      </h3>

      {/* Add Comment Section */}
      <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid var(--border-color)' }}>
        <textarea
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          placeholder={t('writeComment') || 'Write your comment...'}
          style={{
            width: '100%',
            minHeight: '100px',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            color: 'var(--text-color)',
            fontSize: '0.95rem',
            fontFamily: 'inherit',
            marginBottom: '0.75rem',
            resize: 'vertical',
          }}
        />
        <button
          onClick={handleAddComment}
          disabled={submitting || !newCommentText.trim()}
          className="btn-primary"
          style={{ width: 'auto' }}
        >
          {submitting ? (t('posting') || 'Posting...') : (t('postComment') || 'Post Comment')}
        </button>
      </div>

      {/* Comments List */}
      {comments.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>
          {t('noComments') || 'No comments yet. Be the first to comment!'}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {comments.map((comment) => (
            <div
              key={comment.id}
              style={{
                width: '100%',
                padding: '1rem 1rem 1.1rem',
                background: 'var(--bg-card)',
                borderRadius: '14px',
                border: '1px solid var(--border-color)',
              }}
            >
              {/* Comment Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                <div>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-color)' }}>
                    {comment.student.name} {comment.student.lastname}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* Edit/Delete Buttons */}
                {student.id === comment.student.id && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => {
                        setEditingCommentId(comment.id);
                        setEditingText(comment.content);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      ✎ {t('edit') || 'Edit'}
                    </button>
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        color: '#ff6b6b',
                      }}
                    >
                      🗑 {t('delete') || 'Delete'}
                    </button>
                  </div>
                )}
              </div>

              {/* Comment Content */}
              {editingCommentId === comment.id ? (
                <div>
                  <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '80px',
                      padding: '0.75rem',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      color: 'var(--text-color)',
                      marginBottom: '0.75rem',
                      fontFamily: 'inherit',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleUpdateComment(comment.id)}
                      className="btn-primary"
                      style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                    >
                      {t('save') || 'Save'}
                    </button>
                    <button
                      onClick={() => setEditingCommentId(null)}
                      className="btn-secondary"
                      style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                    >
                      {t('cancel') || 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ color: 'var(--text-color)', fontSize: '0.95rem', lineHeight: '1.5', marginBottom: '1rem' }}>
                  {comment.content}
                </p>
              )}

              {/* Replies */}
              {comment.replies.length > 0 && (
                <div
                  style={{
                    marginTop: '1rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--border-color)',
                  }}
                >
                  {comment.replies.map((reply) => {
                    const replyAuthor = reply.teacher ?? reply.student;
                    const authorRole = reply.teacher ? t('teacherLabel') : reply.student ? t('studentLabel') : t('teacherLabel');

                    return (
                      <div
                        key={reply.id}
                        style={{
                          marginBottom: '0.75rem',
                          paddingLeft: '1rem',
                          borderLeft: '2px solid var(--accent-primary)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <div>
                            {reply.teacher ? (
                              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                👨‍🏫 {reply.teacher.name} {reply.teacher.lastname} ({t('teacherLabel')})
                              </p>
                            ) : reply.student ? (
                              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                👤 {reply.student.name} {reply.student.lastname} ({t('studentLabel')})
                              </p>
                            ) : (
                              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                {replyAuthor ? `${replyAuthor.name} ${replyAuthor.lastname}` : ''} ({authorRole})
                              </p>
                            )}
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              {new Date(reply.createdAt).toLocaleString()}
                            </p>
                          </div>
                          {reply.student && reply.student.id === student.id && (
                            <button
                              onClick={() => handleDeleteReply(reply.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                color: '#ff6b6b',
                              }}
                            >
                              🗑 {t('delete') || 'Delete'}
                            </button>
                          )}
                        </div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-color)', marginTop: '0.5rem' }}>
                          {reply.content}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Reply Button */}
              {replyingToId === comment.id ? (
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={t('writeReply') || 'Write your reply...'}
                    style={{
                      width: '100%',
                      minHeight: '80px',
                      padding: '0.75rem',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      color: 'var(--text-color)',
                      marginBottom: '0.75rem',
                      fontFamily: 'inherit',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleAddReply(comment.id)}
                      className="btn-primary"
                      style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                    >
                      {t('reply') || 'Reply'}
                    </button>
                    <button
                      onClick={() => setReplyingToId(null)}
                      className="btn-secondary"
                      style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                    >
                      {t('cancel') || 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setReplyingToId(comment.id)}
                  style={{
                    marginTop: '0.75rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    color: 'var(--accent-primary)',
                  }}
                >
                  💬 {t('reply') || 'Reply'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Video Watch Page
 */
export default function WatchVideoPage({ params }: { params: Promise<{ videoId: string }> }) {
  const unwrappedParams = use(params);
  const [student, setStudent] = useState<any>(null);
  const [video, setVideo] = useState<VideoDetails | null>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    StudentAuthService.getMe()
      .then((data) => {
        setStudent(data);
        loadVideo();
      })
      .catch(() => router.replace('/student/login'));
  }, [router, unwrappedParams.videoId]);

  const loadVideo = async () => {
    try {
      setLoading(true);
      const metadata = await StudentAccessService.getVideoMetadata(unwrappedParams.videoId);
      setVideo(metadata);

      if (metadata.status === 'ready') {
        const signed = await StudentAccessService.getSignedUrl(unwrappedParams.videoId);
        setStreamUrl(signed.playlistUrl);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load video');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const pdfText = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT /F1 18 Tf 50 70 Td (${video?.title || 'Demo lesson'}) Tj ET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000063 00000 n \n0000000122 00000 n \n0000000248 00000 n \n0000000567 00000 n \ntrailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n647\n%%EOF`;
      const blob = new Blob([pdfText], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${video?.title || 'video'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert('Failed to download PDF');
    }
  };

  if (!student || loading || !video) {
    return <PageLoader fullScreen message={!student ? (t('signingIn') || 'Authenticating...') : (t('loading') || 'Loading video...')} />;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-page)',
        padding: '1rem 1.25rem 2.5rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: 'none', margin: 0 }}>
        <div style={{ padding: '0 0.25rem', marginBottom: '1rem' }}>
          <button
            onClick={() => router.back()}
            className="btn-secondary"
            style={{ padding: '0.55rem 0.9rem', borderRadius: '10px' }}
          >
            ← {t('back')}
          </button>
        </div>

        {/* Wahmiya Warning Box */}
        <div className="demo-warning-box" style={{ marginBottom: '1.25rem' }}>
          <span className="demo-warning-icon">⚠️</span>
          <div>
            <strong>{t('fictitiousDataBadge')}</strong>
            <p style={{ marginTop: '0.2rem', margin: 0 }}>{t('studentDemoNotice')}</p>
          </div>
        </div>

        {error ? (
          <div className="glass-card" style={{ textAlign: 'center', color: '#ff6b6b', padding: '2rem 1.5rem', maxWidth: '800px', margin: '0 auto' }}>
            <p>{error}</p>
            <button className="btn-primary" onClick={() => router.back()} style={{ marginTop: '1rem', width: 'auto' }}>
              Go Back
            </button>
          </div>
        ) : (
          <>
            <div
              style={{
                width: '100%',
                aspectRatio: '16/9',
                background: '#000',
                borderTop: '1px solid var(--border-color)',
                borderBottom: '1px solid var(--border-color)',
                overflow: 'hidden',
              }}
            >
              {video.status === 'ready' && streamUrl ? (
                <DemoVideoPlayer streamUrl={streamUrl} onError={() => setError('Failed to load video')} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)' }}>
                  {video.status === 'processing' ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
                      <span>{t('processing') || 'Processing video...'}</span>
                    </div>
                  ) : (
                    <span>{t('videoNotAvailable') || 'Video not available'}</span>
                  )}
                </div>
              )}
            </div>

            <div style={{ padding: '1.5rem 1rem 0', maxWidth: '1600px', margin: '0 auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 'clamp(1.6rem, 2.4vw, 2.4rem)', fontWeight: 800, color: 'var(--text-color)' }}>
                    {video.title}
                  </h1>
                </div>
                {video.hasPdf && (
                  <button
                    onClick={handleDownloadPdf}
                    className="btn-primary"
                    style={{ width: 'auto', padding: '0.75rem 1rem', borderRadius: '10px' }}
                  >
                    📥 Download PDF
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div style={{ padding: '0.7rem 0.9rem', borderRadius: '12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {t('instructor') || 'Instructor'}
                  </p>
                  <p style={{ margin: '0.4rem 0 0', fontWeight: 600, color: 'var(--text-color)' }}>
                    👨‍🏫 {video.teacher.name} {video.teacher.lastname}
                  </p>
                </div>

                <div style={{ padding: '0.7rem 0.9rem', borderRadius: '12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {t('uploadedOn') || 'Uploaded on'}
                  </p>
                  <p style={{ margin: '0.4rem 0 0', fontWeight: 600, color: 'var(--text-color)' }}>
                    {new Date(video.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {video.description && (
                <div style={{ marginBottom: '1.5rem', maxWidth: '1100px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-color)', marginBottom: '0.7rem' }}>
                    {t('description') || 'Description'}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', whiteSpace: 'pre-wrap', margin: 0 }}>
                    {video.description}
                  </p>
                </div>
              )}

              <div style={{ marginTop: '1rem', padding: '0 0.25rem' }}>
                <CommentSection videoId={unwrappedParams.videoId} student={student} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
