-- Keep privileged implementations outside the Data API's exposed schema.
alter function public.start_attempt() set schema mathbridge_private;
alter function public.save_response(uuid,integer,text,jsonb) set schema mathbridge_private;
alter function public.submit_attempt(uuid,integer) set schema mathbridge_private;
grant usage on schema mathbridge_private to authenticated;
create function public.start_attempt() returns public.attempts language sql security invoker set search_path = '' as $$ select mathbridge_private.start_attempt() $$;
create function public.save_response(attempt uuid, expected_version integer, question text, response jsonb) returns public.attempts language sql security invoker set search_path = '' as $$ select mathbridge_private.save_response(attempt, expected_version, question, response) $$;
create function public.submit_attempt(attempt uuid, expected_version integer) returns public.attempts language sql security invoker set search_path = '' as $$ select mathbridge_private.submit_attempt(attempt, expected_version) $$;
revoke all on function public.start_attempt(), public.save_response(uuid,integer,text,jsonb), public.submit_attempt(uuid,integer) from public, anon;
grant execute on function public.start_attempt(), public.save_response(uuid,integer,text,jsonb), public.submit_attempt(uuid,integer) to authenticated;
alter policy own_attempts on public.attempts using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
alter policy own_events on public.response_events using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create index attempts_user_id_idx on public.attempts(user_id);
create index response_events_user_id_idx on public.response_events(user_id);
create index response_events_attempt_id_idx on public.response_events(attempt_id);
