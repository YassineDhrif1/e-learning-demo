import { getDemoNotifications, writeDemoNotifications } from './mockData';

export const NotificationService = {
  async getTeacherNotifications(limit = 20, offset = 0) {
    const items = getDemoNotifications().filter((n) => n.userType === 'teacher');
    return { notifications: items.slice(offset, offset + limit), count: items.length };
  },

  async getStudentNotifications(limit = 20, offset = 0) {
    const items = getDemoNotifications().filter((n) => n.userType === 'student');
    return { notifications: items.slice(offset, offset + limit), count: items.length };
  },

  async getTeacherUnreadCount() {
    return getDemoNotifications().filter((n) => n.userType === 'teacher' && !n.read).length;
  },

  async getStudentUnreadCount() {
    return getDemoNotifications().filter((n) => n.userType === 'student' && !n.read).length;
  },

  async markAsRead(id: string, userType: 'teacher' | 'student' = 'teacher') {
    const notifications = getDemoNotifications().map((item) =>
      item.id === id && item.userType === userType ? { ...item, read: true } : item,
    );
    writeDemoNotifications(notifications);
    return { success: true };
  },

  async markAllAsRead(userType: 'teacher' | 'student' = 'teacher') {
    const notifications = getDemoNotifications().map((item) =>
      item.userType === userType ? { ...item, read: true } : item,
    );
    writeDemoNotifications(notifications);
    return { success: true };
  },
};
