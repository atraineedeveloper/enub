-- Admin-only forced deletion of a group together with its schedule assignments.
-- The regular delete_group keeps rejecting referenced groups (GRP02); this RPC is
-- the explicit, doubly confirmed path. The client must send the number of
-- schedule assignments it showed to the administrator; if the stored count
-- differs, the operation is rejected (GRP07) so nobody deletes rows they never saw.
-- The removed assignments are embedded in the audit event's before_state.

CREATE FUNCTION group_admin_private.force_delete_group(
  p_id bigint, p_version integer, p_reason text, p_expected_schedules integer
) RETURNS public.groups
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor uuid := auth.uid();
  before_row public.groups%ROWTYPE;
  reason text := nullif(btrim(p_reason),'');
  removed jsonb;
  removed_count integer;
BEGIN
  IF actor IS NULL OR coalesce(public.current_app_role(),'') <> 'admin' THEN
    RAISE EXCEPTION 'Group mutation not authorized' USING ERRCODE='42501';
  END IF;
  IF current_setting('transaction_isolation') <> 'read committed' THEN
    RAISE EXCEPTION 'Group lifecycle requires read committed' USING ERRCODE='GRP06';
  END IF;
  IF p_id IS NULL OR p_version IS NULL OR p_version < 1 OR reason IS NULL
     OR char_length(reason) > 500 OR p_expected_schedules IS NULL OR p_expected_schedules < 0 THEN
    RAISE EXCEPTION 'Invalid group mutation' USING ERRCODE='GRP05';
  END IF;
  SELECT * INTO before_row FROM public.groups WHERE id=p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Group not found' USING ERRCODE='GRP04'; END IF;
  IF before_row.version <> p_version THEN
    RAISE EXCEPTION 'Group version conflict' USING ERRCODE='GRP01';
  END IF;
  -- Lock the dependent rows so the count cannot change before the delete.
  PERFORM 1 FROM public.schedule_assignments WHERE group_id=p_id FOR UPDATE;
  SELECT count(*)::integer, coalesce(jsonb_agg(to_jsonb(s) ORDER BY s.id),'[]'::jsonb)
    INTO removed_count, removed
    FROM public.schedule_assignments s WHERE s.group_id=p_id;
  IF removed_count <> p_expected_schedules THEN
    RAISE EXCEPTION 'Group schedules changed' USING ERRCODE='GRP07';
  END IF;
  DELETE FROM public.schedule_assignments WHERE group_id=p_id;
  DELETE FROM public.groups WHERE id=p_id;
  INSERT INTO group_admin_private.events(group_id,actor_id,action,before_state,after_state,reason)
    VALUES(p_id,actor,'delete',
      to_jsonb(before_row) || jsonb_build_object('removed_schedule_assignments',removed),
      NULL,reason);
  RETURN before_row;
END;
$$;
REVOKE ALL ON FUNCTION group_admin_private.force_delete_group(bigint,integer,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION group_admin_private.force_delete_group(bigint,integer,text,integer) TO authenticated;

CREATE FUNCTION public.force_delete_group(p_id bigint,p_version integer,p_reason text,p_expected_schedules integer)
RETURNS public.groups LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  SELECT group_admin_private.force_delete_group(p_id,p_version,p_reason,p_expected_schedules);
$$;
REVOKE ALL ON FUNCTION public.force_delete_group(bigint,integer,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.force_delete_group(bigint,integer,text,integer) TO authenticated;
