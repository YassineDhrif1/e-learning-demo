import { getDemoAnnouncements, getDemoTeacher, writeDemoAnnouncements } from './mockData';

export interface CreateAnnouncementPayload {
  title: string;
  content: string;
  gradeId?: string;
  subjectCode?: string;
  priority?: 'low' | 'medium' | 'high';
  pinned?: boolean;
}

export const AnnouncementService = {
  async create(payload: CreateAnnouncementPayload) {
    const item = {
      id: `announcement-${Date.now()}`,
      title: payload.title,
      content: payload.content,
      gradeId: payload.gradeId,
      subjectCode: payload.subjectCode,
      priority: payload.priority || 'medium',
      pinned: Boolean(payload.pinned),
      createdAt: new Date().toISOString(),
      createdBy: getDemoTeacher().id,
      target: 'teacher' as const,
    };

    const announcements = getDemoAnnouncements();
    announcements.unshift(item);
    writeDemoAnnouncements(announcements);
    return item;
  },

  async getTeacherAnnouncements() {
    return getDemoAnnouncements().filter((item) => item.target === 'teacher' || item.createdBy === getDemoTeacher().id);
  },

  async getStudentAnnouncements(limit = 10) {
    return getDemoAnnouncements().filter((item) => item.target === 'student').slice(0, limit);
  },
};
