# Tasks

- [x] Add migration with `group_admin_private.force_delete_group` and the `public.force_delete_group` wrapper.
- [x] Add pgTAP coverage (`supabase/tests/database/force_delete_group.test.sql`).
- [x] Add `getGroupSchedules`, `forceDeleteGroup`, GRP07 message and generated RPC type.
- [x] Add two-step `GroupDeleteForm` and wire it into `GroupRow`.
- [x] Verify: typecheck, lint, frontend tests, build, `supabase test db --local`, `supabase db lint --local`.
- [x] Apply migration to production (approved 2026-12-01; applied via Management API in one transaction with its schema_migrations row; PostgREST schema reloaded).
