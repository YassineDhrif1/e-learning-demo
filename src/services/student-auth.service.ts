import { clearStudentSession, getDemoStudent, readStudentSession, writeStudentSession, writeDemoState, readDemoState } from './mockData';

const setDemoCookie = (name: string, value: string, maxAgeSeconds = 60 * 60 * 24 * 7) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax`;
};

const clearDemoCookie = (name: string) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
};

export const StudentAuthService = {
  async register(payload: {
    name: string;
    lastname: string;
    email: string;
    password: string;
    phone_number: string;
  }) {
    const state = readDemoState();
    const user = {
      id: `student-${Date.now()}`,
      name: payload.name.trim() || 'Student',
      lastname: payload.lastname.trim() || 'Demo',
      email: payload.email.trim(),
      phone_number: payload.phone_number.trim(),
    };

    state.student = user;
    state.studentSubjects = state.studentSubjects.length ? state.studentSubjects : [
      {
        id: 'student-subject-1',
        gradeId: 'grade-1',
        subjectCode: 'MATH',
        subjectName: 'Mathématiques',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    writeDemoState(state);
    return { success: true, user };
  },

  async login(email: string, password: string) {
    const student = getDemoStudent();
    const normalizedEmail = (email || '').trim().toLowerCase();
    const validPassword = typeof password === 'string' && password.trim().length >= 3;

    if (!normalizedEmail || !validPassword) {
      throw new Error('Invalid email or password');
    }

    if (normalizedEmail !== student.email.toLowerCase() && !normalizedEmail.endsWith('@demo.com')) {
      throw new Error('Invalid email or password');
    }

    writeStudentSession(student);
    setDemoCookie('student_jwt', 'demo-student-jwt');
    return { success: true, user: student };
  },

  async logout() {
    clearStudentSession();
    clearDemoCookie('student_jwt');
    return { success: true };
  },

  async getMe() {
    const student = readStudentSession();
    if (!student) {
      // Clear invalid cookie so middleware redirects properly
      clearDemoCookie('student_jwt');
      clearStudentSession();
      throw new Error('Not authenticated');
    }
    return student;
  },
};
