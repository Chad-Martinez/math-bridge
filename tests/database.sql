\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
create function pg_temp.assert_true(ok boolean, message text) returns void language plpgsql as $$ begin if not coalesce(ok,false) then raise exception 'FAIL: %', message; end if; end $$;
create function pg_temp.must_fail(statement text) returns void language plpgsql as $$ begin begin execute statement; exception when others then return; end; raise exception 'Expected statement to fail: %', statement; end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claims','{"is_anonymous":false}',true);
select id as attempt_id from public.start_attempt() \gset
select pg_temp.assert_true((select count(*) = 1 from public.attempts), 'owner can read attempt');
select pg_temp.assert_true((select jsonb_array_length(assessment->'questions') = 37 from public.attempts where id=:'attempt_id'), 'snapshot is canonical');
select pg_temp.must_fail('insert into public.attempts(user_id, assessment) values (auth.uid(), ''{}'')');
select pg_temp.must_fail('select * from mathbridge_private.assessments');
select version from public.save_response(:'attempt_id',0,'MB-DIAG-001','{"answer":"19/12"}'::jsonb);
select pg_temp.must_fail(format('select public.save_response(%L,0,%L,%L::jsonb)', :'attempt_id', 'MB-DIAG-001','{"answer":"old"}'));
select pg_temp.must_fail(format('select public.save_response(%L,1,%L,%L::jsonb)', :'attempt_id', 'invalid','{}'));
select pg_temp.assert_true((select count(*)=1 from public.response_events), 'one event appended');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
select pg_temp.assert_true((select count(*)=0 from public.attempts), 'other user cannot read attempts');
select pg_temp.assert_true((select count(*)=0 from public.response_events), 'other user cannot read events');
select pg_temp.must_fail(format('select public.save_response(%L,1,%L,%L::jsonb)', :'attempt_id', 'MB-DIAG-001','{}'));
select pg_temp.must_fail(format('select public.submit_attempt(%L,1)', :'attempt_id'));
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
select version from public.submit_attempt(:'attempt_id',1);
select pg_temp.must_fail(format('select public.save_response(%L,2,%L,%L::jsonb)', :'attempt_id','MB-DIAG-001','{}'));
select pg_temp.must_fail(format('select public.submit_attempt(%L,2)', :'attempt_id'));
select pg_temp.must_fail(format('update public.attempts set submitted_at = null where id = %L', :'attempt_id'));
select set_config('request.jwt.claims','{"is_anonymous":true}',true);
select pg_temp.assert_true((select count(*)=0 from public.attempts), 'anonymous-auth users cannot read');
select pg_temp.must_fail('select public.start_attempt()');
reset role;
set local role anon;
select pg_temp.must_fail('select * from public.attempts');
select pg_temp.must_fail('select public.start_attempt()');
reset role;
rollback;
\echo 'Database authorization and concurrency checks passed.'
