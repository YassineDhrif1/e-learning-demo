import { getDemoGrades, getDemoTeacher, writeDemoGrades } from './mockData';

export interface GradeSubject {
  id: string;
  gradeId: string;
  subjectCode: string;
  teacherId: string;
  subject?: {
    code: string;
  };
}

export interface Grade {
  id: string;
  name: string;
  level: 'PRIMARY' | 'COLLEGE' | 'SECONDARY';
  branch?: string | null;
  schoolType: 'primary' | 'college' | 'lycee';
  teacherId: string;
  subjects: GradeSubject[];
}

export interface CreateGradePayload {
  name: string;
  level: 'PRIMARY' | 'COLLEGE' | 'SECONDARY';
  branch?: string;
  schoolType: 'primary' | 'college' | 'lycee';
  subjectCodes: string[];
}

export const GradeService = {
  async getMyGrades(): Promise<Grade[]> {
    return getDemoGrades().filter((grade) => grade.teacherId === getDemoTeacher().id) as Grade[];
  },

  async create(payload: CreateGradePayload): Promise<Grade> {
    const teacher = getDemoTeacher();
    const nextGrade: Grade = {
      id: `grade-${Date.now()}`,
      name: payload.name,
      level: payload.level,
      branch: payload.branch || null,
      schoolType: payload.schoolType,
      teacherId: teacher.id,
      subjects: (payload.subjectCodes || []).map((subjectCode, index) => ({
        id: `grade-${Date.now()}-${index}`,
        gradeId: `grade-${Date.now()}`,
        subjectCode,
        teacherId: teacher.id,
      })),
    };

    const grades = getDemoGrades();
    grades.unshift(nextGrade);
    writeDemoGrades(grades);
    return nextGrade;
  },

  async delete(id: string): Promise<void> {
    const grades = getDemoGrades().filter((grade) => grade.id !== id);
    writeDemoGrades(grades);
  },

  async addSubject(gradeId: string, subjectCode: string): Promise<GradeSubject> {
    const grades = getDemoGrades();
    const grade = grades.find((item) => item.id === gradeId);
    if (!grade) throw new Error('Grade not found');

    const subject: GradeSubject = {
      id: `subject-${Date.now()}`,
      gradeId,
      subjectCode,
      teacherId: getDemoTeacher().id,
    };

    grade.subjects = [...(grade.subjects || []), subject];
    writeDemoGrades(grades);
    return subject;
  },

  async removeSubject(gradeId: string, subjectCode: string): Promise<void> {
    const grades = getDemoGrades();
    const grade = grades.find((item) => item.id === gradeId);
    if (!grade) throw new Error('Grade not found');

    grade.subjects = (grade.subjects || []).filter((subject) => subject.subjectCode !== subjectCode);
    writeDemoGrades(grades);
  },
};
