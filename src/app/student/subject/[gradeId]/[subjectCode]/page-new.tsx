'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { StudentAuthService } from '@/services/student-auth.service';
import { StudentAccessService } from '@/services/student-access.service';
import { useLanguage } from '@/context/LanguageContext';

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
  hasPdf: boolean;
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
  const router = useRouter();
  const { t } = useLanguage();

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
      
      // Fetch albums
      const albumsData = await StudentAccessService.getAlbums(
        unwrappedParams.gradeId,
        unwrappedParams.subjectCode
      );
      setAlbums(albumsData);
      
      // Fetch all videos for subject
      const videosData = await StudentAccessService.getSubjectVideos(
        unwrappedParams.gradeId,
        unwrappedParams.subjectCode
      );
      
      // Filter videos - only show ready ones
      const readyVideos = videosData.filter((v: any) => v.status === 'ready');
      setVideos(readyVideos);
      
      // Auto-select first album if exists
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

  const handleAlbumSelect = async (albumId: string | null) => {
    setSelectedAlbumId(albumId);
  };

  const handleVideoClick = (videoId: string) => {
    router.push(`/student/watch/${videoId}`);
  };

  // Filter videos by selected album
  const filteredVideos = selectedAlbumId
    ? videos.filter(v => v.albumId === selectedAlbumId)
    : videos;

  if (!student) {
    return (
      <div className="container">
        <div className="glass-card" style={{ textAlign: 'center', maxWidth: '500px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>{t('loading') || 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* Top Bar */}
      <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <div className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button className="btn-secondary" onClick={() => router.push('/student/dashboard')} style={{ padding: '0.4rem 0.8rem' }}>
              &larr; {t('back')}
            </button>
            <div>
              <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-color)' }}>
                {t(`subj_${unwrappedParams.subjectCode}`)}
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {t('videos')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container with Sidebar */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 100px)' }}>
        {/* Sidebar */}
        <div
          style={{
            width: '280px',
            background: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border-color)',
            padding: '1.5rem',
            overflowY: 'auto',
          }}
        >
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-color)', marginBottom: '1rem' }}>
            📚 {t('albums') || 'Albums'}
          </h3>
          
          {/* All Videos Option */}
          <button
            onClick={() => handleAlbumSelect(null)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              marginBottom: '0.5rem',
              background: selectedAlbumId === null ? 'var(--main-color)' : 'transparent',
              color: selectedAlbumId === null ? '#fff' : 'var(--text-color)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              textAlign: 'left',
              fontSize: '0.9rem',
              fontWeight: selectedAlbumId === null ? 600 : 400,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              if (selectedAlbumId !== null) {
                e.currentTarget.style.background = 'var(--bg-hover)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedAlbumId !== null) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            ✨ {t('allVideos') || 'All Videos'}
          </button>

          {/* Albums List */}
          {albums.length > 0 ? (
            albums.map((album) => (
              <button
                key={album.id}
                onClick={() => handleAlbumSelect(album.id)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  marginBottom: '0.5rem',
                  background: selectedAlbumId === album.id ? 'var(--main-color)' : 'transparent',
                  color: selectedAlbumId === album.id ? '#fff' : 'var(--text-color)',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.9rem',
                  fontWeight: selectedAlbumId === album.id ? 600 : 400,
                  transition: 'all 0.2s ease',
                  wordBreak: 'break-word',
                  whiteSpace: 'normal',
                }}
                onMouseEnter={(e) => {
                  if (selectedAlbumId !== album.id) {
                    e.currentTarget.style.background = 'var(--bg-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedAlbumId !== album.id) {
                    e.currentTarget.style.background = 'transparent';
                  }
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
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '2rem 1.5rem', overflowY: 'auto' }}>
          {error ? (
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <div className="error-message">{error}</div>
              <button className="btn-primary" onClick={() => router.push('/student/dashboard')} style={{ marginTop: '1rem', width: 'auto' }}>
                {t('back')}
              </button>
            </div>
          ) : loading ? (
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)' }}>{t('loading') || 'Loading videos...'}</p>
            </div>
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  className="glass-card"
                  onClick={() => handleVideoClick(video.id)}
                  style={{
                    padding: '0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    height: '100%',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {/* Video Thumbnail */}
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '16/9',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      color: '#fff',
                      fontSize: '3rem',
                    }}
                  >
                    {video.status === 'processing' ? (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
                        <span style={{ fontSize: '0.9rem' }}>{t('processing') || 'Processing...'}</span>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center' }}>
                        <div>▶</div>
                      </div>
                    )}
                  </div>

                  {/* Video Details */}
                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3
                      style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: 'var(--text-color)',
                        marginBottom: '0.5rem',
                        lineHeight: '1.3',
                      }}
                    >
                      {video.title}
                    </h3>

                    <p
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '0.75rem',
                        lineHeight: '1.4',
                        flex: 1,
                      }}
                    >
                      {video.description || ''}
                    </p>

                    {video.teacher && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', marginBottom: '1rem' }}>
                        👨‍🏫 {video.teacher.name} {video.teacher.lastname}
                      </p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: '1rem',
                        gap: '0.5rem',
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {new Date(video.createdAt).toLocaleDateString()}
                      </span>

                      {video.hasPdf && (
                        <span
                          style={{
                            padding: '0.35rem 0.65rem',
                            fontSize: '0.75rem',
                            background: 'var(--accent-primary)',
                            color: '#fff',
                            borderRadius: '4px',
                            fontWeight: 500,
                          }}
                          title="PDF available"
                        >
                          📄 PDF
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div:has(> div > div > h3:contains("Albums")) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
