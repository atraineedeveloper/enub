# Fix total hours in the academic staff template

## Why
The "Imprimir plantilla académica" PDF (`src/pdf/WorkerSheetSemester.tsx`) showed 2 extra hours in "TOTAL DE HORAS" for every teacher without a full-time load (e.g. 8 h teaching + 2 h activity printed as 12 instead of 10). Teacher hour counts start from a base of 2 (the Homenaje/Tutoría block that only applies to a full 40 h load). Teacher assignment views remove that base unless the total is exactly 40; the template never removed it.

## What changes
- New helper `src/helpers/teacherTotalHours.ts` (`displayedTeacherTotalHours`, `TEACHER_HOURS_BASE`) with tests.
- The template's three tables (teachers, administrative, hiring) print the total with that rule.
- `TeacherAssignment.tsx` and `TeacherAssignmentPDF.tsx` use the same helper (no behavior change there).

## Non-goals
No data, query or layout changes.
