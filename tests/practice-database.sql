\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values ('10000000-0000-0000-0000-000000000001'),('10000000-0000-0000-0000-000000000002');
create function pg_temp.must_fail(statement text) returns void language plpgsql as $$ begin begin execute statement; exception when others then return; end; raise exception 'Expected failure'; end $$;
create function pg_temp.assert_true(ok boolean) returns void language plpgsql as $$begin if not coalesce(ok,false) then raise exception 'Assertion failed'; end if; end$$;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claims','{"is_anonymous":false}',true);
select pg_temp.must_fail('select public.start_practice()');
reset role;
insert into public.attempts(user_id,assessment,submitted_at) values('10000000-0000-0000-0000-000000000001','{}',now());
set local role authenticated;
select id as run_id from public.start_practice() \gset
select version from public.save_practice(:'run_id',0,'{"stage":2,"items":{"guided-01":{"draft":["10","0","0"],"hints":1,"attempts":[],"solution":false}},"independent":null}',false,'10000000-0000-0000-0000-000000000010');
select pg_temp.assert_true((select version=1 and state->'items'->'guided-01'->>'hints'='1' from public.practice_runs where id=:'run_id'));
select pg_temp.assert_true((select version=1 from public.save_practice(:'run_id',0,'{}',false,'10000000-0000-0000-0000-000000000010')));
select pg_temp.must_fail(format('select public.save_practice(%L,0,%L::jsonb,false,%L)',:'run_id','{}','10000000-0000-0000-0000-000000000011'));
select set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',true);
select pg_temp.assert_true((select count(*)=0 from public.practice_runs));
select pg_temp.must_fail(format('select public.save_practice(%L,1,%L::jsonb,false,%L)',:'run_id','{}','10000000-0000-0000-0000-000000000011'));
reset role;
set local role anon;
select pg_temp.must_fail('select * from public.practice_runs');
select pg_temp.must_fail('select public.start_practice()');
reset role;
rollback;
