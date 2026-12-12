const OFFICIAL_CTET_LANGUAGES = [
  'Hindi',
  'English',
  'Sanskrit',
  'Urdu',
  'Punjabi',
  'Bengali',
  'Assamese',
  'Gujarati',
  'Marathi',
  'Manipuri',
  'Malayalam',
  'Odia',
  'Tamil',
  'Telugu',
  'Kannada',
  'Nepali',
  'Kashmiri',
  'Garo',
  'Khasi',
  'Kokborok',
  'Mizo',
  'Dogri',
  'Konkani',
  'Maithili',
  'Santhali',
  'Bodo',
  'Lepcha',
  'Tibetan',
];

const EXAM_PATTERNS = {
  PAPER_I: [
    { code: 'CDP', name: 'Child Development and Pedagogy', count: 30, order: 1 },
    { code: 'LANG_I', name: 'Language I', count: 30, order: 2 },
    { code: 'LANG_II', name: 'Language II', count: 30, order: 3 },
    { code: 'MATH_P1', name: 'Mathematics', count: 30, order: 4 },
    { code: 'EVS', name: 'Environmental Studies', count: 30, order: 5 },
  ],
  PAPER_II_MATH_SCIENCE: [
    { code: 'CDP', name: 'Child Development and Pedagogy', count: 30, order: 1 },
    { code: 'LANG_I', name: 'Language I', count: 30, order: 2 },
    { code: 'LANG_II', name: 'Language II', count: 30, order: 3 },
    { code: 'MATH_SCI', name: 'Mathematics and Science', count: 60, order: 4 },
  ],
  PAPER_II_SOCIAL_STUDIES: [
    { code: 'CDP', name: 'Child Development and Pedagogy', count: 30, order: 1 },
    { code: 'LANG_I', name: 'Language I', count: 30, order: 2 },
    { code: 'LANG_II', name: 'Language II', count: 30, order: 3 },
    { code: 'SOC_STD', name: 'Social Studies / Social Science', count: 60, order: 4 },
  ],
};

const DEFAULT_DIFFICULTY_DISTRIBUTION = {
  EASY: 30,
  MODERATE: 50,
  DIFFICULT: 20,
};

const LOW_SCORE_THRESHOLD = 50;
const LOW_SCORE_MESSAGE = 'Teacher nahi student banna chahiye!';

const DISPLAY_LABELS = ['A', 'B', 'C', 'D'];

module.exports = {
  OFFICIAL_CTET_LANGUAGES,
  EXAM_PATTERNS,
  DEFAULT_DIFFICULTY_DISTRIBUTION,
  LOW_SCORE_THRESHOLD,
  LOW_SCORE_MESSAGE,
  DISPLAY_LABELS,
};
