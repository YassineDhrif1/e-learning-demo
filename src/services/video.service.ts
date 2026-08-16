import { getDemoAlbums, getDemoVideos, writeDemoAlbums, writeDemoVideos } from './mockData';

export interface Album {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description?: string;
  status: string;
  createdAt: string;
  albumId?: string | null;
  originalPath?: string;
  processedPath?: string;
  thumbnail?: string | null;
  pdfPath?: string;
  hasPdf?: boolean;
  teacher: { id: string; name: string; lastname: string };
  video?: { name?: string; dataUrl?: string | null; processedUrl?: string | null } | null;
  pdf?: { name?: string; dataUrl?: string | null } | null;
}

export const VideoService = {
  async getAll(gradeId: string, subjectCode: string): Promise<VideoItem[]> {
    return getDemoVideos().filter((video) => video.gradeId === gradeId && video.subjectCode === subjectCode) as VideoItem[];
  },

  async getById(id: string): Promise<VideoItem | null> {
    return (getDemoVideos().find((video) => video.id === id) as VideoItem) || null;
  },

  async getSignedUrl(id: string): Promise<{ playlistUrl: string; segments: Record<string, string>; expiresIn: number }> {
    const video = getDemoVideos().find((item) => item.id === id);
    if (!video) throw new Error('Video not found');

    const fallback = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
    return {
      playlistUrl: video.processedPath && (video.processedPath.endsWith('.mp4') || video.processedPath.endsWith('.webm')) ? video.processedPath : fallback,
      segments: {},
      expiresIn: 3600,
    };
  },

  async add(
    gradeId: string,
    subjectCode: string,
    item: {
      title: string;
      description?: string;
      pdf?: File;
      pdfs?: File[];
      images?: File[];
      video?: File;
      albumId?: string;
    }
  ): Promise<VideoItem> {
    const created: VideoItem = {
      id: `video-${Date.now()}`,
      title: item.title,
      description: item.description,
      status: 'ready',
      createdAt: new Date().toISOString(),
      albumId: item.albumId || undefined,
      originalPath: item.video ? '/demo/uploaded-video.mp4' : '/demo/demo-video.mp4',
      processedPath: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      thumbnail: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
          <defs>
            <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stop-color="#2563eb"/>
              <stop offset="100%" stop-color="#7c3aed"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="675" fill="url(#bg)"/>
          <circle cx="920" cy="130" r="180" fill="rgba(255,255,255,0.12)"/>
          <circle cx="220" cy="520" r="220" fill="rgba(255,255,255,0.08)"/>
          <circle cx="690" cy="310" r="100" fill="rgba(255,255,255,0.18)"/>
          <path d="M654 250 L760 311 L654 372 Z" fill="white"/>
          <text x="90" y="490" fill="white" font-size="58" font-family="Arial, sans-serif" font-weight="700">${item.title || 'New lesson'}</text>
        </svg>
      `)}`,
      pdfPath: item.pdf ? '/demo/uploaded-pdf.pdf' : undefined,
      hasPdf: Boolean(item.pdf),
      teacher: { id: 'teacher-demo-1', name: 'Admin', lastname: 'Demo' },
    };

    const videos = getDemoVideos();
    videos.unshift({
      id: created.id,
      title: created.title,
      description: created.description,
      status: created.status,
      gradeId,
      subjectCode,
      createdAt: created.createdAt,
      updatedAt: new Date().toISOString(),
      albumId: created.albumId || null,
      originalPath: created.originalPath,
      processedPath: created.processedPath,
      thumbnail: created.thumbnail || null,
      pdfPath: created.pdfPath,
      hasPdf: created.hasPdf || false,
      teacher: created.teacher || { id: 'teacher-demo-1', name: 'Admin', lastname: 'Demo' },
    });
    writeDemoVideos(videos);
    return created;
  },

  async remove(gradeId: string, subjectCode: string, id: string): Promise<void> {
    const videos = getDemoVideos().filter((video) => !(video.id === id && video.gradeId === gradeId && video.subjectCode === subjectCode));
    writeDemoVideos(videos);
  },

  getAlbums(gradeId: string, subjectCode: string): Promise<Album[]> {
    return Promise.resolve(getDemoAlbums().filter((album) => album.gradeId === gradeId && album.subjectCode === subjectCode));
  },

  async addAlbum(gradeId: string, subjectCode: string, name: string, description?: string): Promise<Album> {
    const album: Album = {
      id: `album-${Date.now()}`,
      name,
      description,
      createdAt: new Date().toISOString(),
    };

    const albums = getDemoAlbums();
    albums.unshift({ ...album, gradeId, subjectCode });
    writeDemoAlbums(albums);
    return album;
  },

  async removeAlbum(gradeId: string, subjectCode: string, albumId: string): Promise<void> {
    const albums = getDemoAlbums().filter((album) => !(album.id === albumId && album.gradeId === gradeId && album.subjectCode === subjectCode));
    writeDemoAlbums(albums);
  },
};
