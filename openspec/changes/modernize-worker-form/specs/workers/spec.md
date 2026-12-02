## ADDED Requirements

### Requirement: Worker form advisory validation
The worker form SHALL warn, without blocking the save, about an RFC with invalid format, a missing or non 10-digit phone, a post code that is not 5 digits and an email with invalid format.

#### Scenario: Save with warnings
- WHEN the required fields are filled and the RFC format or phone triggers a warning
- THEN the worker can be saved

#### Scenario: Phone empty
- WHEN the phone is empty
- THEN the field shows it as recommended and the save is not blocked

### Requirement: Worker form relation rows
The worker form SHALL flag inline incomplete plaza or admission rows, repeated payment keys and repeated admission types before submitting.

### Requirement: Unsaved changes confirmation
Closing the worker form with unsaved changes (Cancel, X, Escape or outside click) SHALL ask for confirmation before discarding them.
