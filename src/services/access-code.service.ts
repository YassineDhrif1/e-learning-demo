import { getDemoAccessCodes, readDemoState, writeDemoAccessCodes } from './mockData';

export type AccessCodeDuration = 'ONE_MONTH' | 'THREE_MONTHS' | 'ONE_YEAR';

export interface AccessCode {
  id: string;
  code: string;
  gradeId: string;
  subjectCode: string;
  createdById: string;
  createdBy: {
    id: string;
    name: string;
    lastname: string;
  };
  usedBy?: string | null;
  usedByStudent?: {
    id: string;
    name: string;
    lastname: string;
    email?: string;
  } | null;
  duration: AccessCodeDuration;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

function getDurationInMs(duration: AccessCodeDuration): number {
  switch (duration) {
    case 'ONE_MONTH':
      return 30 * 24 * 60 * 60 * 1000;
    case 'THREE_MONTHS':
      return 90 * 24 * 60 * 60 * 1000;
    case 'ONE_YEAR':
      return 365 * 24 * 60 * 60 * 1000;
    default:
      return 30 * 24 * 60 * 60 * 1000;
  }
}

class AccessCodeService {
  async createAccessCode(
    gradeId: string,
    subjectCode: string,
    duration: AccessCodeDuration = 'ONE_MONTH',
    count: number = 1,
  ): Promise<AccessCode | AccessCode[]> {
    const teacher = readDemoState().teacher;
    const existing = getDemoAccessCodes();
    const safeCount = Math.max(1, Math.min(99, Number(count) || 1));
    const created: AccessCode[] = Array.from({ length: safeCount }, (_, index) => {
      const generatedCode = `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const now = new Date().toISOString();
      const expiry = new Date(Date.now() + getDurationInMs(duration)).toISOString();

      return {
        id: `access-${Date.now()}-${index}`,
        code: generatedCode,
        gradeId,
        subjectCode,
        createdById: teacher.id,
        createdBy: { id: teacher.id, name: teacher.name, lastname: teacher.lastname },
        usedBy: null,
        usedByStudent: null,
        duration,
        expiresAt: expiry,
        createdAt: now,
        updatedAt: now,
      };
    });

    const nextCodes = [...existing, ...created];
    writeDemoAccessCodes(nextCodes);
    return safeCount === 1 ? created[0] : created;
  }

  async getAccessCodesForSubject(gradeId: string, subjectCode: string): Promise<AccessCode[]> {
    return getDemoAccessCodes().filter((code) => code.gradeId === gradeId && code.subjectCode === subjectCode);
  }

  async deleteAccessCode(codeId: string): Promise<void> {
    const nextCodes = getDemoAccessCodes().filter((code) => code.id !== codeId);
    writeDemoAccessCodes(nextCodes);
  }

  async validateAccessCode(
    code: string,
  ): Promise<{ valid: boolean; gradeId?: string; subjectCode?: string; expiresAt?: string }> {
    const match = getDemoAccessCodes().find((entry) => entry.code.toLowerCase() === code.trim().toLowerCase());
    if (!match) {
      return { valid: false };
    }

    return {
      valid: true,
      gradeId: match.gradeId,
      subjectCode: match.subjectCode,
      expiresAt: match.expiresAt,
    };
  }

  async getAttemptStats(): Promise<any> {
    const codes = getDemoAccessCodes();
    return {
      total: codes.length,
      used: codes.filter((code) => code.usedByStudent).length,
      unused: codes.filter((code) => !code.usedByStudent).length,
    };
  }

  async getTeacherOverviewStats(): Promise<any> {
    const codes = getDemoAccessCodes();
    return {
      totalCodes: codes.length,
      usedCodes: codes.filter((code) => code.usedByStudent).length,
      unusedCodes: codes.filter((code) => !code.usedByStudent).length,
    };
  }
}

export default new AccessCodeService();
