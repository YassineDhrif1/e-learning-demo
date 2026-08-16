export type DemoRole = 'teacher' | 'student';

export interface DemoTeacher {
  id: string;
  name: string;
  lastname: string;
  email: string;
  phone_number: string;
  IsAdmin: boolean;
}

export interface DemoStudent {
  id: string;
  name: string;
  lastname: string;
  email: string;
  phone_number: string;
}

export interface DemoGradeSubject {
  id: string;
  gradeId: string;
  subjectCode: string;
  teacherId: string;
}

export interface DemoGrade {
  id: string;
  name: string;
  level: 'PRIMARY' | 'COLLEGE' | 'SECONDARY';
  branch?: string | null;
  schoolType: 'primary' | 'college' | 'lycee';
  teacherId: string;
  subjects: DemoGradeSubject[];
}

export interface DemoAccessCode {
  id: string;
  code: string;
  gradeId: string;
  subjectCode: string;
  createdById: string;
  createdBy: { id: string; name: string; lastname: string };
  usedBy?: string | null;
  usedByStudent?: { id: string; name: string; lastname: string; email?: string } | null;
  duration: 'ONE_MONTH' | 'THREE_MONTHS' | 'ONE_YEAR';
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoAnnouncement {
  id: string;
  title: string;
  content: string;
  gradeId?: string;
  subjectCode?: string;
  priority?: 'low' | 'medium' | 'high';
  pinned?: boolean;
  createdAt: string;
  createdBy: string;
  target: 'teacher' | 'student';
}

export interface DemoNotification {
  id: string;
  userType: 'teacher' | 'student';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface DemoVideo {
  id: string;
  title: string;
  description?: string;
  status: string;
  gradeId: string;
  subjectCode: string;
  createdAt: string;
  updatedAt?: string;
  albumId?: string | null;
  originalPath?: string;
  processedPath?: string;
  thumbnail?: string | null;
  pdfPath?: string;
  hasPdf?: boolean;
  teacher: { id: string; name: string; lastname: string };
  video?: {
    name?: string;
    dataUrl?: string | null;
    processedUrl?: string | null;
  } | null;
  pdf?: {
    name?: string;
    dataUrl?: string | null;
  } | null;
}

export interface DemoAlbum {
  id: string;
  name: string;
  description?: string;
  gradeId: string;
  subjectCode: string;
  createdAt: string;
}

export interface DemoComment {
  id: string;
  videoId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  student: { id: string; name: string; lastname: string };
  replies: DemoReply[];
}

export interface DemoReply {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  teacher?: { id: string; name: string; lastname: string } | null;
  student?: { id: string; name: string; lastname: string } | null;
}

export interface DemoStudentSubject {
  id: string;
  gradeId: string;
  subjectCode: string;
  subjectName: string;
  expiresAt: string;
}

export interface DemoState {
  teacher: DemoTeacher;
  student: DemoStudent;
  grades: DemoGrade[];
  accessCodes: DemoAccessCode[];
  announcements: DemoAnnouncement[];
  notifications: DemoNotification[];
  videos: DemoVideo[];
  albums: DemoAlbum[];
  comments: DemoComment[];
  studentSubjects: DemoStudentSubject[];
}

const STORAGE_KEY = 'demo-e-learning-state-v1';
const RESET_KEY = 'demo-e-learning-reset-at-v1';
const SESSION_KEY = 'demo-e-learning-session-v1';
const TEACHER_SESSION_KEY = 'demo-e-learning-teacher-session-v1';
const STUDENT_SESSION_KEY = 'demo-e-learning-student-session-v1';
const DEMO_DATA_TTL_MS = 4 * 60 * 1000;

const DEMO_VIDEO_URLS = [
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm',
  'https://www.w3schools.com/html/mov_bbb.mp4',
  'https://www.w3schools.com/html/movie.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
];

const DEFAULT_TEACHER: DemoTeacher = {
  id: 'teacher-demo-1',
  name: 'Admin',
  lastname: 'Demo',
  email: 'admin@demo.com',
  phone_number: '+216 20 000 000',
  IsAdmin: true,
};

const DEFAULT_STUDENT: DemoStudent = {
  id: 'student-demo-1',
  name: 'Student',
  lastname: 'Demo',
  email: 'student@demo.com',
  phone_number: '+216 21 000 000',
};

const DEFAULT_GRADES: DemoGrade[] = [
  {
    id: 'grade-1',
    name: '7ème année de base',
    level: 'COLLEGE',
    schoolType: 'college',
    teacherId: DEFAULT_TEACHER.id,
    subjects: [
      { id: 'grade-1-math', gradeId: 'grade-1', subjectCode: 'MATH', teacherId: DEFAULT_TEACHER.id },
      { id: 'grade-1-ar', gradeId: 'grade-1', subjectCode: 'AR', teacherId: DEFAULT_TEACHER.id },
      { id: 'grade-1-fr', gradeId: 'grade-1', subjectCode: 'FR', teacherId: DEFAULT_TEACHER.id },
    ],
  },
  {
    id: 'grade-2',
    name: '1ère année secondaire',
    level: 'SECONDARY',
    schoolType: 'lycee',
    teacherId: DEFAULT_TEACHER.id,
    subjects: [
      { id: 'grade-2-phy', gradeId: 'grade-2', subjectCode: 'PHY', teacherId: DEFAULT_TEACHER.id },
      { id: 'grade-2-math', gradeId: 'grade-2', subjectCode: 'MATH', teacherId: DEFAULT_TEACHER.id },
      { id: 'grade-2-fr', gradeId: 'grade-2', subjectCode: 'FR', teacherId: DEFAULT_TEACHER.id },
    ],
  },
];

const DEFAULT_ACCESS_CODES: DemoAccessCode[] = [
  // ── ACTIVE (UNUSED) CODES ──
  {
    id: 'access-demo-1',
    code: 'MATH-7EME-2026',
    gradeId: 'grade-1',
    subjectCode: 'MATH',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: null,
    usedByStudent: null,
    duration: 'ONE_MONTH',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-2',
    code: 'PHY-1ERE-2026',
    gradeId: 'grade-2',
    subjectCode: 'PHY',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: null,
    usedByStudent: null,
    duration: 'THREE_MONTHS',
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-3',
    code: 'AR-7EME-PLUS',
    gradeId: 'grade-1',
    subjectCode: 'AR',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: null,
    usedByStudent: null,
    duration: 'ONE_YEAR',
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-4',
    code: 'FR-1ERE-TEST',
    gradeId: 'grade-2',
    subjectCode: 'FR',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: null,
    usedByStudent: null,
    duration: 'ONE_MONTH',
    expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // ── USED CODES (ACTIVATED BY STUDENTS) ──
  {
    id: 'access-demo-5',
    code: 'USED-MATH-STUDENT1',
    gradeId: 'grade-1',
    subjectCode: 'MATH',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: DEFAULT_STUDENT.id,
    usedByStudent: { id: DEFAULT_STUDENT.id, name: DEFAULT_STUDENT.name, lastname: DEFAULT_STUDENT.lastname, email: DEFAULT_STUDENT.email },
    duration: 'THREE_MONTHS',
    expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-6',
    code: 'USED-PHY-STUDENT2',
    gradeId: 'grade-2',
    subjectCode: 'PHY',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: 'student-demo-2',
    usedByStudent: { id: 'student-demo-2', name: 'Youssef', lastname: 'Ben Ali', email: 'youssef@demo.tn' },
    duration: 'ONE_YEAR',
    expiresAt: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-7',
    code: 'USED-FR-STUDENT3',
    gradeId: 'grade-1',
    subjectCode: 'FR',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: 'student-demo-3',
    usedByStudent: { id: 'student-demo-3', name: 'Sarra', lastname: 'Mansouri', email: 'sarra@demo.tn' },
    duration: 'ONE_MONTH',
    expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },

  // ── EXPIRED CODES ──
  {
    id: 'access-demo-8',
    code: 'EXPIRED-CODE-2025',
    gradeId: 'grade-1',
    subjectCode: 'MATH',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: null,
    usedByStudent: null,
    duration: 'ONE_MONTH',
    expiresAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-9',
    code: 'EXPIRED-PHY-PASS',
    gradeId: 'grade-2',
    subjectCode: 'PHY',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: 'student-demo-4',
    usedByStudent: { id: 'student-demo-4', name: 'Amine', lastname: 'Kacem', email: 'amine@demo.tn' },
    duration: 'ONE_MONTH',
    expiresAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'access-demo-10',
    code: 'OLD-SUMMER-PASS',
    gradeId: 'grade-2',
    subjectCode: 'MATH',
    createdById: DEFAULT_TEACHER.id,
    createdBy: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    usedBy: null,
    usedByStudent: null,
    duration: 'THREE_MONTHS',
    expiresAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const buildThumbnailSvg = (title: string, accentA: string, accentB: string) => {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${accentA}"/>
          <stop offset="100%" stop-color="${accentB}"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#bg)"/>
      <circle cx="1020" cy="120" r="180" fill="rgba(255,255,255,0.12)"/>
      <circle cx="220" cy="540" r="230" fill="rgba(255,255,255,0.08)"/>
      <rect x="90" y="90" width="140" height="62" rx="18" fill="rgba(255,255,255,0.18)"/>
      <text x="95" y="130" fill="white" font-size="28" font-family="Arial, sans-serif" font-weight="700">VIDEO</text>
      <g transform="translate(115 230)">
        <circle cx="100" cy="100" r="68" fill="rgba(255,255,255,0.18)"/>
        <path d="M84 62 L154 101 L84 140 Z" fill="white"/>
      </g>
      <text x="90" y="490" fill="white" font-size="56" font-family="Arial, sans-serif" font-weight="700">${safeTitle}</text>
      <text x="90" y="550" fill="rgba(255,255,255,0.82)" font-size="26" font-family="Arial, sans-serif">Lesson preview</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const buildDemoVideo = (id: string, title: string, description: string, gradeId: string, subjectCode: string, albumId: string, createdAt: number, hasPdf = false) => {
  const accentA = subjectCode === 'MATH' ? '#1d4ed8' : subjectCode === 'PHY' ? '#0f766e' : subjectCode === 'AR' ? '#7c3aed' : subjectCode === 'FR' ? '#dc2626' : '#2563eb';
  const accentB = subjectCode === 'MATH' ? '#60a5fa' : subjectCode === 'PHY' ? '#2dd4bf' : subjectCode === 'AR' ? '#c084fc' : subjectCode === 'FR' ? '#f87171' : '#93c5fd';

  return {
    id,
    title,
    description,
    status: 'ready' as const,
    gradeId,
    subjectCode,
    createdAt: new Date(createdAt).toISOString(),
    updatedAt: new Date(createdAt + 60000).toISOString(),
    albumId,
    originalPath: '/demo/demo-video.mp4',
    processedPath: DEMO_VIDEO_URLS[(id.charCodeAt(id.length - 1) + createdAt) % DEMO_VIDEO_URLS.length],
    thumbnail: buildThumbnailSvg(title, accentA, accentB),
    hasPdf,
    teacher: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    video: { processedUrl: DEMO_VIDEO_URLS[(id.charCodeAt(id.length - 1) + createdAt + 1) % DEMO_VIDEO_URLS.length] },
    ...(hasPdf ? { pdf: { name: `${title.toLowerCase().replace(/\s+/g, '-')}.pdf`, dataUrl: '/demo/demo-sheet.pdf' } } : {}),
  };
};

const DEFAULT_ALBUMS: DemoAlbum[] = [
  { id: 'album-math-1', name: 'Cours 1 — Nombres et opérations', description: 'Fondations du calcul et des nombres relatifs', gradeId: 'grade-1', subjectCode: 'MATH', createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-math-2', name: 'Cours 2 — Fractions et proportions', description: 'Manipulations et applications domestiques', gradeId: 'grade-1', subjectCode: 'MATH', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-math-3', name: 'Cours 3 — Géométrie', description: 'Angles, droites, triangles et périmètres', gradeId: 'grade-1', subjectCode: 'MATH', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-ar-1', name: 'Lecture et compréhension', description: 'Texte narratif et analyse de phrases', gradeId: 'grade-1', subjectCode: 'AR', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-fr-1', name: 'Grammaire et écriture', description: 'Conjugaison, accord et expression écrite', gradeId: 'grade-1', subjectCode: 'FR', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-phy-1', name: 'Mécanique fondamentale', description: 'Force, mouvement et énergie', gradeId: 'grade-2', subjectCode: 'PHY', createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-phy-2', name: 'Électricité et circuits', description: 'Courant, tension et montages simples', gradeId: 'grade-2', subjectCode: 'PHY', createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-phy-3', name: 'Ondes et lumière', description: 'Vitesse de propagation et réfraction', gradeId: 'grade-2', subjectCode: 'PHY', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-math-lycee-1', name: 'Analyse et suites', description: 'Suites numériques et limites', gradeId: 'grade-2', subjectCode: 'MATH', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'album-fr-lycee-1', name: 'Expression écrite', description: 'Dissertation et synthèse argumentée', gradeId: 'grade-2', subjectCode: 'FR', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
];

const DEFAULT_VIDEOS: DemoVideo[] = [
  buildDemoVideo('video-1', 'Introduction au calcul', 'Les bases du calcul et des nombres décimaux.', 'grade-1', 'MATH', 'album-math-1', Date.now() - 8 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-2', 'Fractions et comparaisons', 'Comparer et simplifier des fractions.', 'grade-1', 'MATH', 'album-math-2', Date.now() - 7 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-3', 'Proportions et pourcentages', 'Appliquer le pourcentage dans des cas concrets.', 'grade-1', 'MATH', 'album-math-2', Date.now() - 6 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-4', 'Triangles et périmètres', 'Calculer les périmètres et angles.', 'grade-1', 'MATH', 'album-math-3', Date.now() - 5 * 24 * 60 * 60 * 1000, false),
  buildDemoVideo('video-5', 'Lecture dirigée', 'Identifier les idées principales d’un texte.', 'grade-1', 'AR', 'album-ar-1', Date.now() - 4 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-6', 'Orthographe et ponctuation', 'Maîtriser les règles de base.', 'grade-1', 'AR', 'album-ar-1', Date.now() - 3 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-7', 'La phrase simple et complexe', 'Structurer vos idées et vos phrases.', 'grade-1', 'FR', 'album-fr-1', Date.now() - 3 * 24 * 60 * 60 * 1000, false),
  buildDemoVideo('video-8', 'La conjugaison au présent', 'Chaque verbe, mode et temps', 'grade-1', 'FR', 'album-fr-1', Date.now() - 2 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-9', 'Mouvement et vitesse', 'La relation entre distance, temps et vitesse.', 'grade-2', 'PHY', 'album-phy-1', Date.now() - 7 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-10', 'Lois de Newton', 'Comprendre la force et l’inertie.', 'grade-2', 'PHY', 'album-phy-1', Date.now() - 6 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-11', 'Circuit électrique', 'Branchement et mesure de la tension.', 'grade-2', 'PHY', 'album-phy-2', Date.now() - 5 * 24 * 60 * 60 * 1000, false),
  buildDemoVideo('video-12', 'Résistance et puissance', 'Calculer et comparer différents montages.', 'grade-2', 'PHY', 'album-phy-2', Date.now() - 4 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-13', 'Propagation de la lumière', 'Ondes lumineuses et réflexion.', 'grade-2', 'PHY', 'album-phy-3', Date.now() - 3 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-14', 'Suites numériques', 'Découvrir les motifs et les formules.', 'grade-2', 'MATH', 'album-math-lycee-1', Date.now() - 3 * 24 * 60 * 60 * 1000, true),
  buildDemoVideo('video-15', 'Limites et continuité', 'Approche intuitive des limites.', 'grade-2', 'MATH', 'album-math-lycee-1', Date.now() - 2 * 24 * 60 * 60 * 1000, false),
  buildDemoVideo('video-16', 'Plan de dissertation', 'Organiser vos idées comme un bon texte.', 'grade-2', 'FR', 'album-fr-lycee-1', Date.now() - 2 * 24 * 60 * 60 * 1000, true),
];

const DEFAULT_ANNOUNCEMENTS: DemoAnnouncement[] = [
  {
    id: 'announcement-1',
    title: 'Rendez-vous 1',
    content: 'Merci de vérifier les devoirs avant la séance de demain.',
    gradeId: 'grade-1',
    subjectCode: 'MATH',
    priority: 'high',
    pinned: true,
    createdAt: new Date().toISOString(),
    createdBy: DEFAULT_TEACHER.id,
    target: 'student',
  },
  {
    id: 'announcement-2',
    title: 'Nouveau support',
    content: 'Un nouveau document a été ajouté dans la matière de physique.',
    gradeId: 'grade-2',
    subjectCode: 'PHY',
    priority: 'medium',
    createdAt: new Date().toISOString(),
    createdBy: DEFAULT_TEACHER.id,
    target: 'teacher',
  },
];

const DEFAULT_NOTIFICATIONS: DemoNotification[] = [
  {
    id: 'notif-1',
    userType: 'teacher',
    title: 'teacher_comment_reply',
    message: 'Un élève a répondu à votre commentaire.',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif-2',
    userType: 'student',
    title: 'announcement',
    message: 'Un nouvel avis a été publié pour votre classe.',
    read: false,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_COMMENTS: DemoComment[] = [
  {
    id: 'comment-1',
    videoId: 'video-1',
    content: 'Très bonne explication.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    student: { id: DEFAULT_STUDENT.id, name: DEFAULT_STUDENT.name, lastname: DEFAULT_STUDENT.lastname },
    replies: [{
      id: 'reply-1',
      content: 'Merci, je vais compléter avec un exercice supplémentaire.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      teacher: { id: DEFAULT_TEACHER.id, name: DEFAULT_TEACHER.name, lastname: DEFAULT_TEACHER.lastname },
    }],
  },
];

const DEFAULT_STUDENT_SUBJECTS: DemoStudentSubject[] = [
  {
    id: 'student-subject-1',
    gradeId: 'grade-1',
    subjectCode: 'MATH',
    subjectName: 'Mathématiques',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'student-subject-2',
    gradeId: 'grade-1',
    subjectCode: 'AR',
    subjectName: 'Arabe',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'student-subject-3',
    gradeId: 'grade-2',
    subjectCode: 'PHY',
    subjectName: 'Physique',
    expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'student-subject-4',
    gradeId: 'grade-2',
    subjectCode: 'MATH',
    subjectName: 'Mathématiques',
    expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const cloneDefaultState = (): DemoState => JSON.parse(JSON.stringify(DEFAULT_STATE));

const DEFAULT_STATE: DemoState = {
  teacher: DEFAULT_TEACHER,
  student: DEFAULT_STUDENT,
  grades: DEFAULT_GRADES,
  accessCodes: DEFAULT_ACCESS_CODES,
  announcements: DEFAULT_ANNOUNCEMENTS,
  notifications: DEFAULT_NOTIFICATIONS,
  videos: DEFAULT_VIDEOS,
  albums: DEFAULT_ALBUMS,
  comments: DEFAULT_COMMENTS,
  studentSubjects: DEFAULT_STUDENT_SUBJECTS,
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setDemoResetAt() {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(RESET_KEY, String(Date.now() + DEMO_DATA_TTL_MS));
}

function clearExpiredDemoDataIfNeeded() {
  if (typeof window === 'undefined') return;
  const resetAtRaw = Number(window.localStorage.getItem(RESET_KEY) || '0');
  if (!resetAtRaw || Date.now() > resetAtRaw) {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(RESET_KEY);
    const fresh = cloneDefaultState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setDemoResetAt();
    return true;
  }
  return false;
}

export function readDemoState(): DemoState {
  if (typeof window === 'undefined') return cloneDefaultState();

  const fresh = cloneDefaultState();
  try {
    const hasExpiredData = clearExpiredDemoDataIfNeeded();
    if (hasExpiredData) return readStorage(STORAGE_KEY, fresh);

    const stored = readStorage(STORAGE_KEY, fresh);
    if (!stored || !stored.teacher || !stored.student) {
      const reset = cloneDefaultState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
      setDemoResetAt();
      return reset;
    }
    return stored;
  } catch {
    const reset = cloneDefaultState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
    setDemoResetAt();
    return reset;
  }
}

export function writeDemoState(nextState: DemoState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  setDemoResetAt();
}

export function getDemoAccessCodes() {
  return readDemoState().accessCodes;
}

export function writeDemoAccessCodes(codes: DemoAccessCode[]) {
  const state = readDemoState();
  state.accessCodes = codes;
  writeDemoState(state);
}

export function getDemoGrades() {
  return readDemoState().grades;
}

export function writeDemoGrades(grades: DemoGrade[]) {
  const state = readDemoState();
  state.grades = grades;
  writeDemoState(state);
}

export function getDemoStudentSubjects() {
  return readDemoState().studentSubjects;
}

export function writeDemoStudentSubjects(subjects: DemoStudentSubject[]) {
  const state = readDemoState();
  state.studentSubjects = subjects;
  writeDemoState(state);
}

export function getDemoNotifications() {
  return readDemoState().notifications;
}

export function writeDemoNotifications(notifications: DemoNotification[]) {
  const state = readDemoState();
  state.notifications = notifications;
  writeDemoState(state);
}

export function getDemoAnnouncements() {
  return readDemoState().announcements;
}

export function writeDemoAnnouncements(announcements: DemoAnnouncement[]) {
  const state = readDemoState();
  state.announcements = announcements;
  writeDemoState(state);
}

export function getDemoVideos() {
  return readDemoState().videos;
}

export function writeDemoVideos(videos: DemoVideo[]) {
  const state = readDemoState();
  state.videos = videos;
  writeDemoState(state);
}

export function getDemoAlbums() {
  return readDemoState().albums;
}

export function writeDemoAlbums(albums: DemoAlbum[]) {
  const state = readDemoState();
  state.albums = albums;
  writeDemoState(state);
}

export function getDemoComments() {
  return readDemoState().comments;
}

export function writeDemoComments(comments: DemoComment[]) {
  const state = readDemoState();
  state.comments = comments;
  writeDemoState(state);
}

export function readDemoSession(): { role: DemoRole; user: DemoTeacher | DemoStudent } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeDemoSession(session: { role: DemoRole; user: DemoTeacher | DemoStudent } | null) {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearDemoSession() {
  writeDemoSession(null);
}

// Teacher session (separate storage) - with backward compatibility
export function readTeacherSession(): DemoTeacher | null {
  if (typeof window === 'undefined') return null;
  try {
    // First try new storage key
    const raw = window.localStorage.getItem(TEACHER_SESSION_KEY);
    if (raw) return JSON.parse(raw);

    // Fallback: check old session format for teacher
    const oldRaw = window.localStorage.getItem(SESSION_KEY);
    if (oldRaw) {
      const oldSession = JSON.parse(oldRaw);
      if (oldSession?.role === 'teacher' && oldSession?.user) {
        // Migrate to new key
        writeTeacherSession(oldSession.user);
        return oldSession.user;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function writeTeacherSession(teacher: DemoTeacher | null) {
  if (typeof window === 'undefined') return;
  if (!teacher) {
    window.localStorage.removeItem(TEACHER_SESSION_KEY);
    return;
  }
  window.localStorage.setItem(TEACHER_SESSION_KEY, JSON.stringify(teacher));
}

export function clearTeacherSession() {
  writeTeacherSession(null);
}

// Student session (separate storage) - with backward compatibility
export function readStudentSession(): DemoStudent | null {
  if (typeof window === 'undefined') return null;
  try {
    // First try new storage key
    const raw = window.localStorage.getItem(STUDENT_SESSION_KEY);
    if (raw) return JSON.parse(raw);

    // Fallback: check old session format for student
    const oldRaw = window.localStorage.getItem(SESSION_KEY);
    if (oldRaw) {
      const oldSession = JSON.parse(oldRaw);
      if (oldSession?.role === 'student' && oldSession?.user) {
        // Migrate to new key
        writeStudentSession(oldSession.user);
        return oldSession.user;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function writeStudentSession(student: DemoStudent | null) {
  if (typeof window === 'undefined') return;
  if (!student) {
    window.localStorage.removeItem(STUDENT_SESSION_KEY);
    return;
  }
  window.localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(student));
}

export function clearStudentSession() {
  writeStudentSession(null);
}

export function getDemoTeacher() {
  return readDemoState().teacher;
}

export function getDemoStudent() {
  return readDemoState().student;
}
