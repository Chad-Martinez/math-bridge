-- The canonical draft assessment is owned by the database, not supplied by learners.
-- No private answer key is installed.
create schema if not exists mathbridge_private;
revoke all on schema mathbridge_private from public, anon, authenticated;
create table mathbridge_private.assessments (id text primary key, snapshot jsonb not null);
insert into mathbridge_private.assessments(id, snapshot) values ('0.1-reconstructed', $assessment${
  "id": "college-algebra-diagnostic-reconstructed",
  "version": "0.1-reconstructed",
  "status": "requires_review",
  "estimatedMinutes": "75–90",
  "questions": [
    {
      "id": "MB-DIAG-001",
      "order": 1,
      "prompt": "Simplify: 3/4 + 5/6.",
      "skillId": "skill-01",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-002",
      "order": 2,
      "prompt": "Simplify: 5x² + 3x² − 2x.",
      "skillId": "skill-01",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-003",
      "order": 3,
      "prompt": "Evaluate 2a² − 3b when a = −2 and b = 3.",
      "skillId": "skill-01",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-004",
      "order": 4,
      "prompt": "Simplify: 4(2x − 3) − 2(x + 5).",
      "skillId": "skill-01",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-005",
      "order": 5,
      "prompt": "Simplify: (3x²y)(−2xy³).",
      "skillId": "skill-01",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-006",
      "order": 6,
      "prompt": "Solve: 3x − 7 = 11.",
      "skillId": "skill-02",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-007",
      "order": 7,
      "prompt": "Solve: 2(x − 3) = 3x + 4.",
      "skillId": "skill-02",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-008",
      "order": 8,
      "prompt": "Solve: 5 − 2x > 11.",
      "skillId": "skill-02",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-009",
      "order": 9,
      "prompt": "Solve: |x − 2| = 5.",
      "skillId": "skill-02",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-010",
      "order": 10,
      "prompt": "Solve the system: x + y = 7 and x − y = 1.",
      "skillId": "skill-02",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-011",
      "order": 11,
      "prompt": "Simplify: x³ · x⁵.",
      "skillId": "skill-03",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-012",
      "order": 12,
      "prompt": "Simplify: (2x³)².",
      "skillId": "skill-03",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-013",
      "order": 13,
      "prompt": "Simplify: x⁻³, with x ≠ 0.",
      "skillId": "skill-03",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-014",
      "order": 14,
      "prompt": "Simplify: √72.",
      "skillId": "skill-03",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-015",
      "order": 15,
      "prompt": "Solve over the real numbers: √(x + 1) = 4.",
      "skillId": "skill-03",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-016",
      "order": 16,
      "prompt": "Factor completely: x² + 7x + 12.",
      "skillId": "skill-04",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-017",
      "order": 17,
      "prompt": "Factor completely: 9x² − 25.",
      "skillId": "skill-04",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-018",
      "order": 18,
      "prompt": "Solve: x² − 5x + 6 = 0.",
      "skillId": "skill-04",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-019",
      "order": 19,
      "prompt": "Expand: (x − 2)(x + 5).",
      "skillId": "skill-04",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-020",
      "order": 20,
      "prompt": "Solve: x² = 49.",
      "skillId": "skill-04",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-021",
      "order": 21,
      "prompt": "If f(x) = 2x² − 3, find f(−2).",
      "skillId": "skill-05",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-022",
      "order": 22,
      "prompt": "Find the domain of f(x) = √(x − 3), over the real numbers.",
      "skillId": "skill-05",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-023",
      "order": 23,
      "prompt": "Using the graph, give the vertex.",
      "skillId": "skill-05",
      "answerType": "math_or_text",
      "graphic": "parabola-01.svg"
    },
    {
      "id": "MB-DIAG-024",
      "order": 24,
      "prompt": "Using the graph, give the x-intercepts.",
      "skillId": "skill-05",
      "answerType": "math_or_text",
      "graphic": "parabola-01.svg"
    },
    {
      "id": "MB-DIAG-025",
      "order": 25,
      "prompt": "Using the graph, give the y-intercept.",
      "skillId": "skill-05",
      "answerType": "math_or_text",
      "graphic": "parabola-01.svg"
    },
    {
      "id": "MB-DIAG-026",
      "order": 26,
      "prompt": "Using the graph, give the range.",
      "skillId": "skill-05",
      "answerType": "math_or_text",
      "graphic": "parabola-01.svg"
    },
    {
      "id": "MB-DIAG-027",
      "order": 27,
      "prompt": "Using the graph, state the interval where the function is increasing.",
      "skillId": "skill-05",
      "answerType": "math_or_text",
      "graphic": "parabola-01.svg"
    },
    {
      "id": "MB-DIAG-028",
      "order": 28,
      "prompt": "If f(x) = x + 2 and g(x) = 3x, find (f ∘ g)(x).",
      "skillId": "skill-05",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-029",
      "order": 29,
      "prompt": "Simplify (x² − 9)/(x − 3), and state the original restriction.",
      "skillId": "skill-06",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-030",
      "order": 30,
      "prompt": "Solve: 1/x = 1/3.",
      "skillId": "skill-06",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-031",
      "order": 31,
      "prompt": "Simplify: 1/x + 1/(2x), with x ≠ 0.",
      "skillId": "skill-06",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-032",
      "order": 32,
      "prompt": "Find the domain of 1/(x² − 4).",
      "skillId": "skill-06",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-033",
      "order": 33,
      "prompt": "Solve: (x + 1)/(x − 2) = 2.",
      "skillId": "skill-06",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-034",
      "order": 34,
      "prompt": "Evaluate: 2³.",
      "skillId": "skill-07",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-035",
      "order": 35,
      "prompt": "Solve: 2ˣ = 16.",
      "skillId": "skill-07",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-036",
      "order": 36,
      "prompt": "Evaluate: log₁₀(1000).",
      "skillId": "skill-07",
      "answerType": "math_or_text"
    },
    {
      "id": "MB-DIAG-037",
      "order": 37,
      "prompt": "Solve: log₂(x) = 3.",
      "skillId": "skill-07",
      "answerType": "math_or_text"
    }
  ]
}
$assessment$::jsonb);

create table public.attempts (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
 created_at timestamptz not null default now(), submitted_at timestamptz,
 version integer not null default 0, assessment jsonb not null, responses jsonb not null default '{}'::jsonb
);
create table public.response_events (
 id bigint generated always as identity primary key, attempt_id uuid not null references public.attempts(id),
 user_id uuid not null references auth.users(id), created_at timestamptz not null default now(),
 question_id text not null, response jsonb not null
);
alter table public.attempts enable row level security;
alter table public.response_events enable row level security;
create policy own_attempts on public.attempts for select to authenticated using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous')::boolean, false) = false);
create policy own_events on public.response_events for select to authenticated using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous')::boolean, false) = false);
revoke all on public.attempts, public.response_events from anon, authenticated;
grant select on public.attempts, public.response_events to authenticated;

create function public.start_attempt() returns public.attempts language plpgsql security definer set search_path = '' as $$
declare result public.attempts;
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'Sign in required'; end if;
 insert into public.attempts(user_id, assessment) select auth.uid(), snapshot from mathbridge_private.assessments where id = '0.1-reconstructed' returning * into result;
 if not found then raise exception 'Assessment unavailable'; end if;
 return result;
end $$;
create function public.save_response(attempt uuid, expected_version integer, question text, response jsonb) returns public.attempts language plpgsql security definer set search_path = '' as $$
declare result public.attempts;
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'Sign in required'; end if;
 if jsonb_typeof(response) <> 'object' or octet_length(response::text) > 30000 then raise exception 'Invalid response'; end if;
 update public.attempts set responses = jsonb_set(responses, array[question], response, true), version = version + 1
 where id = attempt and user_id = auth.uid() and submitted_at is null and version = expected_version
 and exists (select 1 from jsonb_array_elements(assessment->'questions') q where q->>'id' = question)
 returning * into result;
 if not found then raise exception 'Attempt changed, submitted, or unavailable'; end if;
 insert into public.response_events(attempt_id,user_id,question_id,response) values(attempt,auth.uid(),question,response);
 return result;
end $$;
create function public.submit_attempt(attempt uuid, expected_version integer) returns public.attempts language plpgsql security definer set search_path = '' as $$
declare result public.attempts;
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'Sign in required'; end if;
 update public.attempts set submitted_at = now(), version = version + 1 where id = attempt and user_id = auth.uid() and submitted_at is null and version = expected_version returning * into result;
 if not found then raise exception 'Attempt changed, submitted, or unavailable'; end if;
 return result;
end $$;
revoke all on function public.start_attempt(), public.save_response(uuid,integer,text,jsonb), public.submit_attempt(uuid,integer) from public, anon;
grant execute on function public.start_attempt(), public.save_response(uuid,integer,text,jsonb), public.submit_attempt(uuid,integer) to authenticated;
