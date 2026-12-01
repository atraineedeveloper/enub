## ADDED Requirements

### Requirement: Forced deletion of a group with schedules
Administrators SHALL be able to delete a group together with its schedule assignments after reviewing them and confirming twice.

#### Scenario: Review schedules before deleting
- WHEN an administrator opens "Eliminar" for a group
- THEN the first warning lists every schedule assignment of the group (semester, weekday, time, subject, teacher), or states that there are none

#### Scenario: Confirm deletion
- WHEN the administrator continues, writes a reason and checks the confirmation
- THEN the group and its schedule assignments are deleted atomically and one delete audit event stores the removed assignments

#### Scenario: Schedules changed after review
- WHEN the stored number of schedule assignments differs from the number shown to the administrator
- THEN the deletion is rejected with GRP07 and nothing is deleted

#### Scenario: Non-administrator
- WHEN a staff or unassigned user calls `force_delete_group`
- THEN the call is rejected with 42501
