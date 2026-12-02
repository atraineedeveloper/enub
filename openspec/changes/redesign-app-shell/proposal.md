# Redesign app shell and records template

## Why
The admin shell had not changed in two years. On phones the sidebar opened on load and covered the page. Navigation hid every section behind a large "Administrar registros" toggle, had no link to the dashboard and mixed icons from five libraries. Each records page placed its title, buttons and filters differently, tables squeezed or broke words on narrow screens, status was plain text, rows did not respond to clicks and loading showed a blank spinner.

## What changes
- **Shell** (`AppLayout`, `Sidebar`, new `AdminTopBar`, `CommandPalette`, `adminNavConfig`):
  - Sidebar grouped as General, Personal, Académico, Horarios, Configuración, with one outline icon set and a dashboard link.
  - Desktop: collapses to a 6.8rem icon rail; the choice persists in `localStorage` (`enub:sidebar-collapsed`).
  - Mobile (<= 900px): off-canvas drawer that starts closed, closes on navigation, scrim click or Escape.
  - Account menu moved to the sidebar footer (`AccountPopover` gains `placement` and `compact`).
  - Slim sticky top bar with group / page breadcrumb, a Ctrl/Cmd+K section search and the theme toggle.
  - `MainNav.tsx` removed. `WorkerAppLayout` and its `Header` are unchanged.
- **Records template** (`PageHeader`, `Table`, `StatusPill`, `FilterChips`, `ModalTableRow`, `SearchBar`, `Pagination`):
  - Page header with title, record count, description and actions.
  - Table with a toolbar slot, sticky sentence-case header, skeleton rows while loading, empty states, and a card layout below 640px of table width.
  - Row click or Enter runs the record's primary action (edit) where one exists; clicks on buttons, links or menus inside the row never trigger it. Destructive actions stay in the ⋮ menu.
  - Pagination shows "1–10 de N" with numbered pages.
- Applied to Licenciaturas, Trabajadores (type filters, status pill, documents shortcut), Asignaturas, Grupos (status chips), Programas de estudio, Roles, Roles estatales, Otros datos and Semestres.
- `Button` aligns icon and text; `--color-accent-text` token gives brand text enough contrast in dark mode.
- Fix: the worker form no longer reports unsaved changes when opened without edits (it now counts changed fields instead of `formState.isDirty`).

## Non-goals
No route, permission, Supabase query, form logic or dependency changes. Dashboard and the semester schedule pages keep their content and only gain the new shell. Degrees and Subjects keep their existing menu items (their "Editar" entries have no form yet, so those rows are not clickable).
