'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { StudentAuthService } from '@/services/student-auth.service';
import { StudentAccessService } from '@/services/student-access.service';
import { useLanguage } from '@/context/LanguageContext';
import PageLoader from '@/components/PageLoader';

interface Album {
  id: string;
  name: string;
  description?: string;
}

interface VideoCard {
  id: string;
  title: string;
  description?: string;
  status: string;
  createdAt: string;
  albumId?: string;
  thumbnail?: string | null;
  hasPdf: boolean;
  streamUrl?: string | null;
  teacher: { name: string; lastname: string };
}

export default function StudentSubjectPage({ params }: { params: Promise<{ gradeId: string, subjectCode: string }> }) {
  const unwrappedParams = use(params);
  const [student, setStudent] = useState<any>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [videos, setVideos] = useState<VideoCard[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    StudentAuthService.getMe()
      .then((data) => {
        setStudent(data);
        fetchData();
      })
      .catch(() => router.replace('/student/login'));
  }, [router, unwrappedParams.gradeId, unwrappedParams.subjectCode]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const albumsData = await StudentAccessService.getAlbums(
        unwrappedParams.gradeId,
        unwrappedParams.subjectCode
      );
      setAlbums(albumsData);

      const videosData = await StudentAccessService.getSubjectVideos(
        unwrappedParams.gradeId,
        unwrappedParams.subjectCode
      );

      const readyVideos = videosData.filter((video: any) => video.status === 'ready');
      setVideos(readyVideos);

      if (albumsData.length > 0) {
        setSelectedAlbumId(albumsData[0].id);
      } else {
        setSelectedAlbumId(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load data. Your access might have expired.');
    } finally {
      setLoading(false);
    }
  };

  const handleAlbumSelect = (albumId: string | null) => {
    setSelectedAlbumId(albumId);
  };

  const handleVideoClick = (videoId: string) => {
    router.push(`/student/watch/${videoId}`);
  };

  const filteredVideos = selectedAlbumId
    ? videos.filter(video => video.albumId === selectedAlbumId)
    : videos;

  if (!student) {
    return <PageLoader fullScreen message={t('loading') || 'Loading...'} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef4ff 100%)', direction: isRTL ? 'rtl' : 'ltr' }}>
      <div style={{ padding: isMobile ? '0.75rem 1rem' : '1rem 1.5rem', borderBottom: '1px solid rgba(148, 163, 184, 0.25)' }}>
        <div className="top-bar" style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button className="btn-secondary" onClick={() => router.push('/student/dashboard')} style={{ padding: '0.45rem 0.9rem' }}>
              {isRTL ? `${t('back')} ←` : `← ${t('back')}`}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.1rem' }}>
                📘
              </div>
              <div>
                <h1 style={{ fontSize: isMobile ? '1.05rem' : '1.2rem', fontWeight: 800, color: 'var(--text-color)', lineHeight: 1.2 }}>
                  {t(`subj_${unwrappedParams.subjectCode}`)}
                </h1>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {filteredVideos.length} {t('videos')}
                </p>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ padding: '0.4rem 0.8rem', borderRadius: '999px', background: 'var(--main-color-light)', color: 'var(--main-color)', fontWeight: 700, fontSize: '0.75rem' }}>
              {unwrappedParams.gradeId}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: 'calc(100vh - 100px)' }}>
        {isMobile && (
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? 'Hide albums' : 'Show albums'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: 'calc(100% - 2rem)',
              margin: '0.75rem 1rem 0.25rem',
              padding: '0.8rem 1rem',
              border: '1px solid var(--border-color)',
              borderRadius: '14px',
              background: 'var(--bg-card)',
              color: 'var(--text-color)',
              boxShadow: '0 4px 18px rgba(15, 23, 42, 0.06)',
              cursor: 'pointer',
              fontWeight: 700,
              transition: 'all 0.25s ease',
            }}
          >
            <span>📚 {t('albums') || 'Albums'}</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                borderRadius: '999px',
                background: 'var(--main-color-light)',
                color: 'var(--main-color)',
                transform: `rotate(${sidebarOpen ? 180 : 0}deg)`,
                transition: 'transform 0.25s ease',
                fontSize: '1.1rem',
              }}
            >
              ▾
            </span>
          </button>
        )}

        <aside
          style={{
            width: isMobile ? '100%' : '290px',
            background: 'rgba(255,255,255,0.72)',
            borderRight: isMobile ? 'none' : '1px solid rgba(148, 163, 184, 0.25)',
            borderBottom: isMobile ? '1px solid rgba(148, 163, 184, 0.25)' : 'none',
            padding: isMobile ? (sidebarOpen ? '1rem' : '0 1rem') : '1.4rem 1.1rem',
            overflow: 'hidden',
            maxHeight: isMobile ? (sidebarOpen ? '420px' : '0') : 'none',
            opacity: isMobile ? (sidebarOpen ? 1 : 0) : 1,
            transform: isMobile ? `translateY(${sidebarOpen ? 0 : -8}px)` : 'none',
            transition: 'all 0.28s ease',
          }}
        >
          {!isMobile && (
            <h3 style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              📚 {t('albums') || 'Albums'}
            </h3>
          )}

          <button
            onClick={() => handleAlbumSelect(null)}
            style={{
              width: '100%',
              padding: '0.8rem 0.9rem',
              marginBottom: '0.5rem',
              background: selectedAlbumId === null ? 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)' : 'rgba(148, 163, 184, 0.08)',
              color: selectedAlbumId === null ? '#fff' : 'var(--text-color)',
              border: '1px solid transparent',
              borderRadius: '10px',
              cursor: 'pointer',
              textAlign: isRTL ? 'right' : 'left',
              fontSize: '0.9rem',
              fontWeight: selectedAlbumId === null ? 700 : 600,
              boxShadow: selectedAlbumId === null ? '0 8px 18px rgba(37, 99, 235, 0.2)' : 'none',
            }}
          >
            ✨ {t('allVideos') || 'All Videos'}
          </button>

          {albums.length > 0 ? (
            albums.map((album) => (
              <button
                key={album.id}
                onClick={() => {
                  handleAlbumSelect(album.id);
                  if (isMobile) setSidebarOpen(false);
                }}
                style={{
                  width: '100%',
                  padding: '0.8rem 0.9rem',
                  marginBottom: '0.5rem',
                  background: selectedAlbumId === album.id ? 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)' : 'rgba(255,255,255,0.65)',
                  color: selectedAlbumId === album.id ? '#fff' : 'var(--text-color)',
                  border: selectedAlbumId === album.id ? '1px solid rgba(37,99,235,0.45)' : '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  textAlign: isRTL ? 'right' : 'left',
                  fontSize: '0.9rem',
                  fontWeight: selectedAlbumId === album.id ? 700 : 600,
                  wordBreak: 'break-word',
                  whiteSpace: 'normal',
                  boxShadow: selectedAlbumId === album.id ? '0 8px 18px rgba(37,99,235,0.18)' : 'none',
                }}
                title={album.name}
              >
                📁 {album.name}
              </button>
            ))
          ) : (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '1rem 0' }}>
              {t('noAlbums') || 'No albums yet'}
            </p>
          )}
        </aside>

        <main style={{ flex: 1, padding: isMobile ? '1rem' : '2rem 1.5rem', overflowY: 'auto' }}>
          {error ? (
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <div className="error-message">{error}</div>
              <button className="btn-primary" onClick={() => router.push('/student/dashboard')} style={{ marginTop: '1rem', width: 'auto' }}>
                {t('back')}
              </button>
            </div>
          ) : loading ? (
            <PageLoader message={t('loading') || 'Loading videos...'} minHeight={240} />
          ) : filteredVideos.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <div style={{ padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {selectedAlbumId ? (t('noVideosInAlbum') || 'No videos in this album') : (t('noVideosYet') || 'No videos available')}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))', gap: isMobile ? '0.85rem' : '1.25rem' }}>
              {filteredVideos.map((video) => (
                <article
                  key={video.id}
                  onClick={() => handleVideoClick(video.id)}
                  style={{
                    background: 'rgba(255,255,255,0.9)',
                    border: '1px solid rgba(148, 163, 184, 0.25)',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    boxShadow: '0 12px 24px rgba(15, 23, 42, 0.06)',
                    height: '100%',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 16px 30px rgba(37,99,235,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(15, 23, 42, 0.06)';
                  }}
                >
                  <div style={{ width: '100%', aspectRatio: '16/9', position: 'relative', overflow: 'hidden', background: '#0f172a' }}>
                    <img
                      src={video.thumbnail || 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="1200" height="675" fill="url(#g)"/><circle cx="960" cy="180" r="180" fill="rgba(255,255,255,0.14)"/><text x="90" y="360" fill="white" font-size="58" font-family="Arial" font-weight="700">Lesson</text></svg>`) }
                      alt={video.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.4) 100%)' }} />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                      <div style={{ fontSize: '2.6rem', lineHeight: 1 }}>▶</div>
                    </div>
                    {video.hasPdf && (
                      <span style={{ position: 'absolute', right: '12px', bottom: '12px', background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '999px', padding: '0.35rem 0.6rem', color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>
                        PDF
                      </span>
                    )}
                  </div>

                  <div style={{ padding: '1rem 1rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--main-color)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {video.teacher?.name || 'Teacher'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVideoClick(video.id);
                        }}
                        style={{ background: 'var(--main-color)', border: 'none', color: '#fff', borderRadius: '999px', padding: '0.5rem 0.8rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Open
                      </button>
                    </div>

                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-color)', lineHeight: '1.35', margin: 0 }}>
                      {video.title}
                    </h3>

                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5', flex: 1 }}>
                      {video.description || 'No description'}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid rgba(148,163,184,0.2)', paddingTop: '0.8rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {new Date(video.createdAt).toLocaleDateString()}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--main-color)', fontWeight: 700 }}>
                        {video.status === 'ready' ? 'Ready' : 'Processing'}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
