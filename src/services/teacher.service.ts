import { getDemoAccessCodes, getDemoVideos, readDemoState } from './mockData';

export interface CreateTeacherPayload {
  name: string;
  lastname: string;
  email: string;
  password: string;
  phone_number: string;
  IsAdmin?: boolean;
}

export const TeacherService = {
  async create(payload: CreateTeacherPayload) {
    const teacher = {
      id: `teacher-${Date.now()}`,
      name: payload.name,
      lastname: payload.lastname,
      email: payload.email,
      phone_number: payload.phone_number,
      IsAdmin: Boolean(payload.IsAdmin),
    };

    const state = readDemoState();
    state.teacher = teacher;
    return teacher;
  },

  async findAll() {
    return [readDemoState().teacher];
  },

  async getTeacherOverviewStats() {
    const codes = getDemoAccessCodes();
    const videos = getDemoVideos();
    const usedCodes = codes.filter((code) => Boolean(code.usedByStudent)).length;

    return {
      totalCodes: codes.length,
      usedCodes,
      unusedCodes: codes.length - usedCodes,
      totalVideos: videos.length,
      storageUsedGb: Number((videos.length * 0.18).toFixed(2)),
      storageLimitGb: 120,
    };
  },
};
