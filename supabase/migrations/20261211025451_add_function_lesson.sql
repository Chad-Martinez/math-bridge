create function mathbridge_private.start_function_practice() returns public.practice_runs language plpgsql security definer set search_path='' as $$
declare result public.practice_runs;
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if not exists (select 1 from public.attempts where user_id=auth.uid() and submitted_at is not null) then raise exception 'Submit a diagnostic first'; end if;
 insert into public.practice_runs(user_id,lesson_id,content_version,state) values(auth.uid(),'college-algebra-w1-s4-evaluate-functions',1,'{"stage":0,"items":{},"independent":null}'::jsonb) returning * into result;
 return result;
end $$;
revoke all on function mathbridge_private.start_function_practice() from public,anon;
grant execute on function mathbridge_private.start_function_practice() to authenticated;
create function public.start_function_practice() returns public.practice_runs language sql security invoker set search_path='' as $$ select mathbridge_private.start_function_practice() $$;
revoke all on function public.start_function_practice() from public,anon;
grant execute on function public.start_function_practice() to authenticated;
