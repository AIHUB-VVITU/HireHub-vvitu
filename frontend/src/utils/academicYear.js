/**
 * Derive B.Tech year-of-study from VVIT email admission / joining year.
 * Pass-out is typically joiningYear + 4.
 *
 * Academic year in India is treated as starting in July:
 * before July, progress is counted against the previous calendar year.
 */

const YEAR_LABELS = {
  1: 'First Year',
  2: 'Second Year',
  3: 'Third Year',
  4: 'Final Year',
};

export const deriveAcademicProgress = (admissionYear, now = new Date()) => {
  const joiningYear = Number(admissionYear);
  if (!Number.isFinite(joiningYear) || joiningYear < 1990 || joiningYear > 2100) {
    return {
      joiningYear: null,
      passoutYear: null,
      yearNumber: null,
      yearLabel: '',
    };
  }

  const calendarYear = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan
  const academicAnchorYear = month >= 6 ? calendarYear : calendarYear - 1;
  let yearNumber = academicAnchorYear - joiningYear + 1;

  if (yearNumber < 1) yearNumber = 1;
  if (yearNumber > 4) yearNumber = 4;

  return {
    joiningYear,
    passoutYear: joiningYear + 4,
    yearNumber,
    yearLabel: YEAR_LABELS[yearNumber] || 'Final Year',
  };
};

export default deriveAcademicProgress;
