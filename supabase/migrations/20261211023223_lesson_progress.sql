create table public.practice_runs (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
 lesson_id text not null, content_version integer not null, created_at timestamptz not null default now(),
 completed_at timestamptz, version integer not null default 0, state jsonb not null, last_operation uuid
);
create index practice_runs_user_id_idx on public.practice_runs(user_id);
alter table public.practice_runs enable row level security;
create policy own_practice on public.practice_runs for select to authenticated using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
revoke all on public.practice_runs from public, anon, authenticated;
grant select on public.practice_runs to authenticated;
create function mathbridge_private.start_practice() returns public.practice_runs language plpgsql security definer set search_path='' as $$
declare result public.practice_runs;
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if not exists (select 1 from public.attempts where user_id=auth.uid() and submitted_at is not null) then raise exception 'Submit a diagnostic first'; end if;
 insert into public.practice_runs(user_id,lesson_id,content_version,state) values(auth.uid(),'college-algebra-w1-s2-like-terms',1,'{"stage":0,"items":{},"independent":null}'::jsonb) returning * into result;
 return result;
end $$;
create function mathbridge_private.save_practice(run_id uuid, expected_version integer, next_state jsonb, complete boolean, operation_id uuid) returns public.practice_runs language plpgsql security definer set search_path='' as $$
declare result public.practice_runs;
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if operation_id is null or jsonb_typeof(next_state) <> 'object' or octet_length(next_state::text)>100000 then raise exception 'Invalid progress'; end if;
 select * into result from public.practice_runs where id=run_id and user_id=auth.uid() for update;
 if not found then raise exception 'Practice unavailable'; end if;
 if result.last_operation=operation_id then return result; end if;
 if result.version<>expected_version then raise exception 'Practice changed on another device'; end if;
 if result.completed_at is not null and (next_state->'independent' is distinct from result.state->'independent' or not complete) then raise exception 'Independent check already recorded'; end if;
 update public.practice_runs set state=next_state,version=version+1,last_operation=operation_id,completed_at=case when complete then coalesce(completed_at,now()) else completed_at end where id=run_id returning * into result;
 return result;
end $$;
revoke all on function mathbridge_private.start_practice(),mathbridge_private.save_practice(uuid,integer,jsonb,boolean,uuid) from public,anon;
grant execute on function mathbridge_private.start_practice(),mathbridge_private.save_practice(uuid,integer,jsonb,boolean,uuid) to authenticated;
create function public.start_practice() returns public.practice_runs language sql security invoker set search_path='' as $$ select mathbridge_private.start_practice() $$;
create function public.save_practice(run_id uuid,expected_version integer,next_state jsonb,complete boolean,operation_id uuid) returns public.practice_runs language sql security invoker set search_path='' as $$ select mathbridge_private.save_practice(run_id,expected_version,next_state,complete,operation_id) $$;
revoke all on function public.start_practice(),public.save_practice(uuid,integer,jsonb,boolean,uuid) from public,anon;
grant execute on function public.start_practice(),public.save_practice(uuid,integer,jsonb,boolean,uuid) to authenticated;
