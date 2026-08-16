/**
 * Maps French grade names (stored in the DB) to translation keys.
 * The DB always stores the French canonical name; the UI translates it.
 */
const GRADE_NAME_TO_KEY: Record<string, string> = {
  // Primary
  '1ère année primaire': 'grade_1_primary',
  '2ème année primaire': 'grade_2_primary',
  '3ème année primaire': 'grade_3_primary',
  '4ème année primaire': 'grade_4_primary',
  '5ème année primaire': 'grade_5_primary',
  '6ème année primaire': 'grade_6_primary',
  // College
  '7ème année de base': 'grade_7_base',
  '8ème année de base': 'grade_8_base',
  '9ème année de base': 'grade_9_base',
  // Secondary
  '1ère année secondaire': 'grade_1_secondary',
  '2ème année secondaire': 'grade_2_secondary',
  '3ème année secondaire': 'grade_3_secondary',
  '4ème année secondaire (Baccalauréat)': 'grade_4_bac',
};

/**
 * Maps French branch names to translation keys.
 */
const BRANCH_NAME_TO_KEY: Record<string, string> = {
  'Lettres': 'branch_lettres',
  'Sciences Expérimentales': 'branch_sciences_exp',
  'Mathématiques': 'branch_math',
  'Économie et Services': 'branch_eco_services',
  'Économie et Gestion': 'branch_eco_gestion',
  'Technique': 'branch_technique',
  "Sciences de l'Informatique": 'branch_info',
  'Sport': 'branch_sport',
};

/**
 * Translate a grade name stored in the database using the `t()` function.
 * Falls back to the raw DB value if no mapping exists.
 */
export function translateGradeName(name: string, t: (key: string) => string): string {
  const key = GRADE_NAME_TO_KEY[name];
  if (!key) return name; // fallback: show as-is
  const translated = t(key);
  // If t() returns the key itself (key missing in translation), return raw name
  return translated === key ? name : translated;
}

/**
 * Translate a branch name stored in the database using the `t()` function.
 * Falls back to the raw DB value if no mapping exists.
 */
export function translateBranchName(branch: string | undefined, t: (key: string) => string): string | undefined {
  if (!branch) return undefined;
  const key = BRANCH_NAME_TO_KEY[branch];
  if (!key) return branch;
  const translated = t(key);
  return translated === key ? branch : translated;
}
