export interface GradeTemplate {
  name: string;
  level: 'PRIMARY' | 'COLLEGE' | 'SECONDARY';
  hasBranches?: boolean;
}

export const SCHOOL_TYPES_DATA = {
  primary: {
    key: 'primary',
    grades: [
      { name: '1ère année primaire', level: 'PRIMARY' },
      { name: '2ème année primaire', level: 'PRIMARY' },
      { name: '3ème année primaire', level: 'PRIMARY' },
      { name: '4ème année primaire', level: 'PRIMARY' },
      { name: '5ème année primaire', level: 'PRIMARY' },
      { name: '6ème année primaire', level: 'PRIMARY' },
    ] as GradeTemplate[],
    subjects: ['AR', 'MATH', 'EVS', 'EI', 'MUS', 'ART', 'EPS', 'FR', 'EN', 'EC', 'HG'],
  },
  college: {
    key: 'college',
    grades: [
      { name: '7ème année de base', level: 'COLLEGE' },
      { name: '8ème année de base', level: 'COLLEGE' },
      { name: '9ème année de base', level: 'COLLEGE' },
    ] as GradeTemplate[],
    subjects: ['AR', 'FR', 'EN', 'MATH', 'SVT', 'PHY', 'TECH', 'EI', 'EC', 'HG', 'EPS', 'MUS', 'ART', 'INFO'],
  },
  lycee: {
    key: 'lycee',
    grades: [
      { name: '1ère année secondaire', level: 'SECONDARY', hasBranches: false },
      { name: '2ème année secondaire', level: 'SECONDARY', hasBranches: true },
      { name: '3ème année secondaire', level: 'SECONDARY', hasBranches: true },
      { name: '4ème année secondaire (Baccalauréat)', level: 'SECONDARY', hasBranches: true },
    ] as GradeTemplate[],
    subjects: [
      'AR', 'FR', 'EN', 'MATH', 'PHY', 'SVT', 'TECH', 'INFO', 'HG', 'PHIL',
      'EI', 'EC', 'GER', 'ESP', 'ITA', 'CHI', 'ART', 'MUS', 'GEST', 'ECO', 'PI'
    ],
    branches: [
      'Lettres',
      'Sciences Expérimentales',
      'Mathématiques',
      'Économie et Services',
      'Économie et Gestion',
      'Technique',
      'Sciences de l\'Informatique',
      'Sport'
    ],
  },
};
