# Force delete groups with schedules

## Why
Administrators cannot delete a group that has schedule assignments (`delete_group` raises GRP02) and the UI does not show which schedules block the deletion. The school needs to remove such groups deliberately, after seeing exactly what will be lost.

## What changes
- New admin-only RPC `public.force_delete_group(p_id, p_version, p_reason, p_expected_schedules)` (wrapper over `group_admin_private.force_delete_group`, SECURITY DEFINER). It locks the group and its schedule assignments, rejects stale versions (GRP01) and a schedule count different from the one the administrator reviewed (new GRP07), deletes the assignments and the group, and records one `delete` audit event whose `before_state` embeds `removed_schedule_assignments`.
- The existing `delete_group` keeps its GRP02 protection unchanged.
- The group "Eliminar" modal becomes a two-step flow (`GroupDeleteForm`): warning 1 lists the group's schedules (semester, weekday, time, subject, teacher); warning 2 asks for the administrative reason and an explicit confirmation checkbox.
- `GroupActionForm` no longer handles deletion.

## Impact
- Migration: `supabase/migrations/20261201230000_force_delete_group_with_schedules.sql` (additive; new functions only).
- Deliberately supersedes the "no cascade deletion" non-goal of `group-lifecycle-management` for administrators only, behind double confirmation and audit.
- Deleted schedules are not restorable from the UI; their data survives only in the audit event.
