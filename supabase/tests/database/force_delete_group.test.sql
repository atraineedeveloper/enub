-- Isolated QA only. All fixtures roll back.
BEGIN;
SET search_path = public, extensions;
SELECT plan(14);
INSERT INTO auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
VALUES
('00000000-0000-0000-0000-000000000000','59000000-0000-0000-0000-000000000001','authenticated','authenticated','force-admin@example.test','x',now(),'{}','{}',now(),now()),
('00000000-0000-0000-0000-000000000000','59000000-0000-0000-0000-000000000002','authenticated','authenticated','force-staff@example.test','x',now(),'{}','{}',now(),now());
INSERT INTO public.profiles(id,role,worker_id) VALUES
('59000000-0000-0000-0000-000000000001','admin',NULL),
('59000000-0000-0000-0000-000000000002','staff',NULL);
INSERT INTO public.degrees(code,name) VALUES ('FDQA','Force delete QA') RETURNING id AS degree_id \gset

SELECT ok(NOT has_function_privilege('anon','public.force_delete_group(bigint,integer,text,integer)','EXECUTE'),'anonymous force delete denied');
SELECT ok(has_function_privilege('authenticated','public.force_delete_group(bigint,integer,text,integer)','EXECUTE'),'authenticated may call wrapper');

SET LOCAL role authenticated;
SET LOCAL "request.jwt.claim.sub" = '59000000-0000-0000-0000-000000000001';
INSERT INTO public.groups(year_of_admission,letter,degree_id) VALUES (2095,'F',:degree_id) RETURNING id AS group_id \gset
INSERT INTO public.schedule_assignments(group_id,weekday,start_time,end_time) VALUES
  (:group_id,'Lunes','07:00','08:50'),(:group_id,'Martes','07:00','08:50');

SELECT throws_ok(format('SELECT public.delete_group(%s,1,%L)',:group_id,'QA plain'),'GRP02',NULL,'plain delete still protected');

SET LOCAL "request.jwt.claim.sub" = '59000000-0000-0000-0000-000000000002';
SELECT throws_ok(format('SELECT public.force_delete_group(%s,1,%L,2)',:group_id,'staff attempt'),'42501',NULL,'staff cannot force delete');

SET LOCAL "request.jwt.claim.sub" = '59000000-0000-0000-0000-000000000001';
SELECT throws_ok(format('SELECT public.force_delete_group(%s,1,%L,2)',:group_id,' '),'GRP05',NULL,'reason required');
SELECT throws_ok(format('SELECT public.force_delete_group(%s,9,%L,2)',:group_id,'stale'),'GRP01',NULL,'stale version rejected');
SELECT throws_ok(format('SELECT public.force_delete_group(%s,1,%L,1)',:group_id,'unseen schedules'),'GRP07',NULL,'schedule count mismatch rejected');
SELECT is((SELECT count(*) FROM public.schedule_assignments WHERE group_id=:group_id),2::bigint,'schedules intact after rejections');

SELECT is((public.force_delete_group(:group_id,1,'QA force delete',2)).id,:group_id::bigint,'admin force deletes referenced group');
SELECT is((SELECT count(*) FROM public.groups WHERE id=:group_id),0::bigint,'group removed');
SELECT is((SELECT count(*) FROM public.schedule_assignments WHERE group_id=:group_id),0::bigint,'schedules removed');
SELECT is((SELECT action FROM public.get_group_audit(:group_id) LIMIT 1),'delete','delete event recorded');
SELECT is((SELECT jsonb_array_length(before_state->'removed_schedule_assignments') FROM public.get_group_audit(:group_id) LIMIT 1),2,'removed schedules kept in audit');

INSERT INTO public.groups(year_of_admission,letter,degree_id) VALUES (2096,'G',:degree_id) RETURNING id AS empty_id \gset
SELECT is((public.force_delete_group(:empty_id,1,'QA empty',0)).id,:empty_id::bigint,'force delete works without schedules');
RESET role;

SELECT * FROM finish();
ROLLBACK;
