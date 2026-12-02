## ADDED Requirements

### Requirement: Grouped, collapsible admin navigation
The admin sidebar SHALL group sections (General, Personal, Académico, Horarios, Configuración), collapse to an icon rail on desktop remembering the choice, and act as a drawer on screens up to 900px that is closed on load and closes after navigating.

#### Scenario: Phone load
- WHEN an admin opens any page on a phone
- THEN the content is visible and the menu is closed

### Requirement: Section search
Pressing Ctrl+K or Cmd+K in the admin shell SHALL open a search that navigates to any section by name, ignoring accents.

### Requirement: Records page template
Every admin records page SHALL show a header with title and record count, a toolbar with search and filters attached to the table, skeleton rows while loading and an explanatory empty state.

### Requirement: Clickable record rows
Where a record has an edit form, clicking its row or pressing Enter on it SHALL open that form; clicks on controls inside the row SHALL NOT.
