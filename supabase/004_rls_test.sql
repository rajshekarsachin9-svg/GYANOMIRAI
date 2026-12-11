-- Transactional integration test: synthetic records are ALWAYS rolled back.
-- Run as postgres in SQL Editor after migrations and seeds.
begin;
insert into auth.users(id,email) values
('a0000000-0000-4000-8000-000000000001','gyanomirai-test-a@example.invalid'),
('a0000000-0000-4000-8000-000000000002','gyanomirai-test-b@example.invalid');
insert into public.profiles(id,name) values
('a0000000-0000-4000-8000-000000000001','Test A'),
('a0000000-0000-4000-8000-000000000002','Test B');
set local role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
do $$ declare n integer; v integer; denied boolean:=false; payload jsonb; begin
 select count(*) into n from public.profiles where id in ('a0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000002');
 if n<>1 then raise exception 'FAIL: cross-user profile visibility'; end if;
 update public.profiles set name='Forbidden' where id='a0000000-0000-4000-8000-000000000002';
 get diagnostics n=row_count;
 if n<>0 then raise exception 'FAIL: cross-user profile modification';end if;
 begin
 insert into public.user_skills(user_id,skill_id,proficiency) values('a0000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001',3);
 exception when insufficient_privilege then denied:=true;
 end;
 if not denied then raise exception 'FAIL: cross-user skill insertion';end if;
 payload:='{"profile":{"name":"Test A","weekly":8,"onboarded":true},"skills":{"10000000-0000-4000-8000-000000000001":2},"target":"software","favorites":[],"active":"b0000000-0000-4000-8000-000000000001","activity":[],"roadmaps":[{"id":"b0000000-0000-4000-8000-000000000001","career":"software","weekly":8,"created":"2026-12-04T00:00:00Z","milestones":[{"key":"test","title":"Test milestone","phase":1,"hours":10,"logged":2,"status":"In Progress","resources":["30000000-0000-4000-8000-000000000001"]}]}]}'::jsonb;
 v:=public.save_workspace(payload,0);
 if v<>1 then raise exception 'FAIL: first revision';end if;
 select count(*) into n from public.user_skills where user_id=auth.uid();if n<>1 then raise exception 'FAIL: relational skill projection';end if;
 select count(*) into n from public.roadmap_milestones where user_id=auth.uid();if n<>1 then raise exception 'FAIL: relational roadmap projection';end if;
 select count(*) into n from public.milestone_resources;if n<>1 then raise exception 'FAIL: resource mapping';end if;
 denied:=false;
 begin perform public.save_workspace(payload,0);
 exception when raise_exception then if sqlerrm like 'Your data changed%' then denied:=true;else raise;end if;
 end;
 if not denied then raise exception 'FAIL: stale revision accepted';end if;
end $$;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000002',true);
do $$ declare n integer; begin
 select count(*) into n from public.roadmaps where user_id='a0000000-0000-4000-8000-000000000001';if n<>0 then raise exception 'FAIL: cross-user roadmap read';end if;
 select count(*) into n from public.roadmap_milestones where user_id='a0000000-0000-4000-8000-000000000001';if n<>0 then raise exception 'FAIL: cross-user milestone read';end if;
 select count(*) into n from public.milestone_resources;if n<>0 then raise exception 'FAIL: cross-user resource association read';end if;
end $$;
select 'PASS: owner isolation, atomic save, projections and stale-write protection' as result;
rollback;
