# Modernize worker form

## Why
The add/edit worker form (`CreateEditWorkerForm`) shows one section at a time, labels plaza and admission rows only with placeholders, gives a single generic "required" message, offers no warning about formats, and closes without asking when there are unsaved changes. On phones the section tabs are cut and the footer has three equal buttons.

## What changes
- One scroll with all four sections and a sticky index (current, complete, with errors). A live ID card shows photo, name, RFC, type, status, plaza count and required-field progress. Below 760px of form width the card becomes a compact header with section chips.
- Photo: avatar with initials, click or drag and drop, 5 MB limit visible, "Quitar foto" / "Restaurar foto"; non-image files are rejected.
- Type of worker as option cards, status as an Activo/Inactivo switch (new workers default to Activo), sustenance and admission type as segmented buttons, real labels on plaza rows, seniority shown next to each admission date.
- Validation:
  - Blocking (unchanged except phone): name, RFC (not empty), street, neighborhood, post code, city, state, specialty, type of worker.
  - **Phone is no longer required**; it is marked "recomendado" with a warning when empty or not 10 digits.
  - Advisory warnings that never block saving: RFC format, post code (5 digits), email format.
  - Plaza and admission rows show inline the same errors the service/database already reject (incomplete row, repeated payment key, repeated admission type).
  - Error summary with links to each problem after a failed submit.
- Unsaved changes: indicator in the top bar, confirmation before discarding on Cancel, X, Escape or outside click, Ctrl/Cmd+S to save.
- `Modal.Window` exposes an optional close guard (`ModalCloseGuardContext`); windows that do not register one behave as before.

## Non-goals
No database, RLS, service or dependency changes. Mutation payloads, relation diffing (`selectChangedWorkerRelations`) and photo upload contracts are unchanged.
