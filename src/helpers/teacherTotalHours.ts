// Every teacher-hour count in the schedules module starts from a base of 2:
// the institutional Homenaje/Tutoría block (Monday 07:00-08:50), which only
// belongs to full-time teachers. A raw count of exactly 40 is a full-time
// load and is shown as 40 (block included); any other count is shown
// without that base, i.e. only the hours actually scheduled.
// Same rule as TeacherAssignment.tsx and TeacherAssignmentPDF.tsx.
export const TEACHER_HOURS_BASE = 2;
export const FULL_TIME_HOURS = 40;

export function displayedTeacherTotalHours(rawTotalWithBase: number): number {
  return rawTotalWithBase === FULL_TIME_HOURS
    ? rawTotalWithBase
    : rawTotalWithBase - TEACHER_HOURS_BASE;
}
