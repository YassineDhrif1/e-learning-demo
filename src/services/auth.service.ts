import { clearTeacherSession, getDemoTeacher, readTeacherSession, writeTeacherSession } from './mockData';

const setDemoCookie = (name: string, value: string, maxAgeSeconds = 60 * 60 * 24 * 7) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax`;
};

const clearDemoCookie = (name: string) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
};

export const AuthService = {
  async login(email: string, password: string) {
    const teacher = getDemoTeacher();
    const normalizedEmail = (email || '').trim().toLowerCase();
    const validPassword = typeof password === 'string' && password.trim().length >= 3;

    if (!normalizedEmail || !validPassword) {
      throw new Error('Invalid email or password');
    }

    if (normalizedEmail !== teacher.email.toLowerCase() && !normalizedEmail.endsWith('@demo.com')) {
      throw new Error('Invalid email or password');
    }

    writeTeacherSession(teacher);
    setDemoCookie('jwt', 'demo-teacher-jwt');
    return { success: true, user: teacher };
  },

  async logout() {
    clearTeacherSession();
    clearDemoCookie('jwt');
    return { success: true };
  },

  async getMe() {
    const teacher = readTeacherSession();
    if (!teacher) {
      // Clear invalid cookie so middleware redirects properly
      clearDemoCookie('jwt');
      clearTeacherSession();
      throw new Error('Not authenticated');
    }
    return teacher as any;
  },
};
