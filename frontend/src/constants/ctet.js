export const OFFICIAL_CTET_LANGUAGES = [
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

export const PAPER_I_STRUCTURE = [
  { subject: 'Child Development and Pedagogy', questions: 30 },
  { subject: 'Language I', questions: 30 },
  { subject: 'Language II', questions: 30 },
  { subject: 'Mathematics', questions: 30 },
  { subject: 'Environmental Studies', questions: 30 },
];

export const PAPER_II_STRUCTURE = [
  { subject: 'Child Development and Pedagogy', questions: 30 },
  { subject: 'Language I', questions: 30 },
  { subject: 'Language II', questions: 30 },
  { subject: 'Mathematics and Science OR Social Studies / Social Science', questions: 60 },
];

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(sec / 60);
  const remSec = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(remSec).padStart(2, '0')}`;
}

export function formatTimeTaken(totalSeconds) {
  const sec = Math.max(0, Number(totalSeconds) || 0);
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${rem}s`;
  return `${mins}m ${rem}s`;
}
