import { getDemoAccessCodes, getDemoAlbums, getDemoStudentSubjects, getDemoVideos, writeDemoStudentSubjects } from './mockData';

const DEMO_VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const toPlayableDemoVideoUrl = (value?: string | null) => {
  if (!value) return DEMO_VIDEO_URL;
  if (value.endsWith('.mp4') || value.endsWith('.webm') || value.endsWith('.mov')) return value;
  return DEMO_VIDEO_URL;
};

export const StudentAccessService = {
  async redeemCode(code: string) {
    const normalized = code.trim();
    if (!normalized) throw new Error('Please enter a valid access code');

    const match = getDemoAccessCodes().find((entry) => entry.code.toLowerCase() === normalized.toLowerCase());
    if (!match) throw new Error('Invalid access code');

    const existing = getDemoStudentSubjects();
    const alreadyAdded = existing.some(
      (subject) => subject.gradeId === match.gradeId && subject.subjectCode === match.subjectCode,
    );

    if (!alreadyAdded) {
      existing.push({
        id: `student-subject-${Date.now()}`,
        gradeId: match.gradeId,
        subjectCode: match.subjectCode,
        subjectName: match.subjectCode,
        expiresAt: match.expiresAt,
      });
      writeDemoStudentSubjects(existing);
    }

    return { success: true, gradeId: match.gradeId, subjectCode: match.subjectCode };
  },

  async getMySubjects() {
    return getDemoStudentSubjects();
  },

  async getSubjectVideos(gradeId: string, subjectCode: string) {
    return getDemoVideos()
      .filter((video) => video.gradeId === gradeId && video.subjectCode === subjectCode)
      .map((video) => ({
        id: video.id,
        title: video.title,
        description: video.description,
        status: video.status,
        createdAt: video.createdAt,
        albumId: video.albumId || undefined,
        hasPdf: Boolean(video.hasPdf),
        streamUrl: toPlayableDemoVideoUrl(video.processedPath),
        thumbnail: video.thumbnail || null,
        teacher: { name: video.teacher?.name || 'Admin', lastname: video.teacher?.lastname || 'Demo' },
      }));
  },

  async getAlbums(gradeId: string, subjectCode: string) {
    return getDemoAlbums().filter((album) => album.gradeId === gradeId && album.subjectCode === subjectCode);
  },

  async getAlbumVideos(albumId: string) {
    return getDemoVideos().filter((video) => video.albumId === albumId);
  },

  async getVideoMetadata(videoId: string) {
    const video = getDemoVideos().find((item) => item.id === videoId);
    if (!video) throw new Error('Video not found');
    return {
      id: video.id,
      title: video.title,
      description: video.description,
      status: video.status,
      createdAt: video.createdAt,
      hasPdf: Boolean(video.hasPdf),
      teacher: {
        name: video.teacher?.name || 'Admin',
        lastname: video.teacher?.lastname || 'Demo',
      },
    };
  },

  async getSignedUrl(videoId: string) {
    const video = getDemoVideos().find((item) => item.id === videoId);
    if (!video) throw new Error('Video not found');

    return {
      playlistUrl: toPlayableDemoVideoUrl(video.processedPath),
      segments: {},
      expiresIn: 3600,
    };
  },
};
