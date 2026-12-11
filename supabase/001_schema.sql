-- Apply once to the EXISTING GYANOMIRAI Supabase project using SQL Editor.
begin;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 name text not null default '', weekly_hours integer not null default 8 check(weekly_hours between 1 and 80),
 data jsonb not null default '{}'::jsonb check(jsonb_typeof(data)='object'), revision integer not null default 0 check(revision>=0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.skills(id uuid primary key, name text unique not null, description text not null, hours_per_level integer not null check(hours_per_level>0), prerequisites jsonb not null default '[]', created_at timestamptz not null default now());
create table public.careers(id uuid primary key, slug text unique not null, title text not null, category text not null, overview text not null, responsibilities jsonb not null, created_at timestamptz not null default now());
create table public.career_skills(id uuid primary key default gen_random_uuid(), career_id uuid not null references public.careers(id) on delete cascade, skill_id uuid not null references public.skills(id), target integer not null check(target between 1 and 5), weight integer not null check(weight between 1 and 5), unique(career_id,skill_id));
create table public.user_skills(id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, skill_id uuid not null references public.skills(id), proficiency integer not null check(proficiency between 0 and 5), updated_at timestamptz not null default now(), unique(user_id,skill_id));
create table public.roadmaps(id uuid primary key, user_id uuid not null references public.profiles(id) on delete cascade, career_id uuid not null references public.careers(id), weekly_hours integer not null check(weekly_hours between 1 and 80), snapshot jsonb not null, created_at timestamptz not null default now(), unique(id,user_id));
create table public.roadmap_milestones(id uuid primary key default gen_random_uuid(), roadmap_id uuid not null, user_id uuid not null, milestone_key text not null, title text not null, phase integer not null check(phase between 1 and 4), estimated_hours numeric not null check(estimated_hours>=0), logged_hours numeric not null default 0 check(logged_hours between 0 and 10000), status text not null check(status in('Not Started','In Progress','Completed')), details jsonb not null, updated_at timestamptz not null default now(), foreign key(roadmap_id,user_id) references public.roadmaps(id,user_id) on delete cascade, unique(roadmap_id,milestone_key));
create table public.resources(id uuid primary key,title text not null, provider text not null,url text not null check(url like 'https://%'),description text not null,skills jsonb not null, difficulty text not null,resource_type text not null,free_access_status text not null,last_verified date not null);
create table public.milestone_resources(id uuid primary key default gen_random_uuid(), milestone_id uuid not null references public.roadmap_milestones(id) on delete cascade,resource_id uuid not null references public.resources(id),unique(milestone_id,resource_id));
create table public.user_activity(id uuid primary key,user_id uuid not null references public.profiles(id) on delete cascade,label text not null,created_at timestamptz not null default now());
create table public.career_projects(id uuid primary key default gen_random_uuid(),career_id uuid not null references public.careers(id),title text not null,description text not null,unique(career_id,title));
create index user_skills_owner on public.user_skills(user_id);
create index roadmaps_owner on public.roadmaps(user_id,created_at desc);
create index milestones_owner on public.roadmap_milestones(user_id);
create index user_activity_owner on public.user_activity(user_id,created_at desc);
create index career_skills_skill on public.career_skills(skill_id);
create index milestone_resource_lookup on public.milestone_resources(resource_id);
-- Authenticated users can only write their own records; catalogues are read-only.
do $$ declare t text; begin
 foreach t in array array['profiles','skills','careers','career_skills','user_skills','roadmaps','roadmap_milestones','resources','milestone_resources','user_activity','career_projects'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon',t);
 end loop;
 foreach t in array array['skills','careers','career_skills','resources','career_projects'] loop
 execute format('grant select on public.%I to authenticated',t);
 execute format('create policy catalog_read on public.%I for select to authenticated using (true)',t);
 end loop;
 foreach t in array array['user_skills','roadmaps','roadmap_milestones','user_activity'] loop
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 execute format('create policy owner_access on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',t);
 end loop;
end $$;
grant select,insert,update,delete on public.profiles,public.milestone_resources to authenticated;
create policy own_profile on public.profiles for all to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy own_milestone_resource on public.milestone_resources for all to authenticated using(exists(select 1 from public.roadmap_milestones m where m.id=milestone_id and m.user_id=(select auth.uid()))) with check(exists(select 1 from public.roadmap_milestones m where m.id=milestone_id and m.user_id=(select auth.uid())));
-- Atomic snapshot + relational projections. SECURITY INVOKER keeps all RLS checks active.
create function public.save_workspace(payload jsonb, expected_revision integer) returns integer
language plpgsql security invoker set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); rev integer; s record; r jsonb; m jsonb; a jsonb; rid uuid; mid uuid;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(payload->'profile') is distinct from 'object' or jsonb_typeof(payload->'skills') is distinct from 'object' or jsonb_typeof(payload->'roadmaps') is distinct from 'array' then raise exception 'Invalid workspace';end if;
 if length(payload::text)>2000000 then raise exception 'Workspace too large';end if;
 insert into public.profiles(id) values(uid) on conflict(id) do nothing;
 select revision into rev from public.profiles where id=uid for update;
 if rev<>expected_revision then raise exception 'Your data changed in another session. Reload before saving.';end if;
 update public.profiles set name=left(payload->'profile'->>'name',80),weekly_hours=(payload->'profile'->>'weekly')::integer,data=payload,revision=rev+1,updated_at=now() where id=uid;
 delete from public.user_skills where user_id=uid;
 for s in select * from jsonb_each_text(payload->'skills') loop
 insert into public.user_skills(user_id,skill_id,proficiency) values(uid,s.key::uuid,s.value::integer);
 end loop;
 for r in select value from jsonb_array_elements(payload->'roadmaps') loop
 select id into rid from public.careers where slug=r->>'career';
 if rid is null then raise exception 'Unknown career';end if;
 insert into public.roadmaps(id,user_id,career_id,weekly_hours,snapshot,created_at) values((r->>'id')::uuid,uid,rid,(r->>'weekly')::integer,r,(r->>'created')::timestamptz)
 on conflict(id) do update set snapshot=excluded.snapshot;
 for m in select value from jsonb_array_elements(r->'milestones') loop
 insert into public.roadmap_milestones(roadmap_id,user_id,milestone_key,title,phase,estimated_hours,logged_hours,status,details)
 values((r->>'id')::uuid,uid,m->>'key',m->>'title',(m->>'phase')::integer,(m->>'hours')::numeric,coalesce((m->>'logged')::numeric,0),m->>'status',m)
 on conflict(roadmap_id,milestone_key) do update set logged_hours=excluded.logged_hours,status=excluded.status,details=excluded.details,updated_at=now() returning id into mid;
 for s in select value from jsonb_array_elements_text(m->'resources') loop
 insert into public.milestone_resources(milestone_id,resource_id) values(mid,s.value::uuid) on conflict do nothing;
 end loop;
 end loop;
 end loop;
 for a in select value from jsonb_array_elements(payload->'activity') loop
 insert into public.user_activity(id,user_id,label,created_at) values((a->>'id')::uuid,uid,a->>'label',(a->>'at')::timestamptz) on conflict(id) do nothing;
 end loop;
 return rev+1;
end $$;
revoke all on function public.save_workspace(jsonb,integer) from public,anon;
grant execute on function public.save_workspace(jsonb,integer) to authenticated;
commit;
