-- Run in an empty Supabase project with the SQL editor.
begin;
create schema untify;
revoke all on schema untify from public, anon, authenticated;
create table untify.students(
 id uuid primary key references auth.users(id) on delete cascade,
 name text not null check (char_length(btrim(name)) between 1 and 35),
 avatar int not null check(avatar between 0 and 5),
 grade text not null check(grade in ('9','10','11','12','grad','other')),
 goal int not null check(goal between 1 and 100), exam date,
 role text not null default 'student' check(role in ('student','teacher','admin'))
);
create table untify.subjects(id int primary key, title text not null unique);
create table untify.topics(id int generated always as identity primary key,
 subject int not null references untify.subjects, title text not null check(length(trim(title)) between 1 and 800),unique(subject,title));
create table untify.questions(
 id text primary key, topic int not null references untify.topics,
 prompt text not null check(length(trim(prompt)) between 1 and 800),
 opts jsonb not null check(jsonb_array_length(opts)=4),
 correct int not null check(correct between 0 and 3),
 explanation text not null check(length(trim(explanation)) between 1 and 800),
 active boolean not null default true);
create table untify.favorites(student uuid references untify.students on delete cascade,
 question text references untify.questions,primary key(student,question));
create table untify.attempts(id uuid primary key default gen_random_uuid(),
 student uuid not null references untify.students on delete cascade,
 stamp timestamptz not null default clock_timestamp(),score int not null, total int not null check(total between 1 and 120),
 check(score between 0 and total));
create index attempts_by_student on untify.attempts(student,stamp desc);
create table untify.responses(attempt uuid references untify.attempts on delete cascade,
 question text references untify.questions,position int not null,snapshot jsonb not null,
 primary key(attempt,question));
alter table untify.students enable row level security;
alter table untify.subjects enable row level security;
alter table untify.topics enable row level security;
alter table untify.questions enable row level security;
alter table untify.favorites enable row level security;
alter table untify.attempts enable row level security;
alter table untify.responses enable row level security;
create index topic_lookup on untify.questions(topic);
create index answer_lookup on untify.responses(question);
create index favorite_lookup on untify.favorites(question);
create view untify.bank with (security_invoker=true) as select q.id,t.subject s,t.title t,q.prompt q,q.opts,q.correct i,q.explanation e
 from untify.questions q join untify.topics t on t.id=q.topic where q.active;
revoke all on all tables in schema untify from public,anon,authenticated;
create function untify.study(payload jsonb) returns jsonb
language plpgsql security definer set search_path = pg_catalog,untify,pg_temp as $$
declare
 uid uuid:=auth.uid();
 op text:=payload->>'op';
 v jsonb:=payload->'item';
 prof students%rowtype;
 key_id text;
 topic_id int;
 test_id uuid;
 items jsonb;
begin
 if uid is null then raise insufficient_privilege; end if;
 select * into prof from students where id=uid;
 if op='register' then
  insert into students(id,name,avatar,grade,goal,exam) values(uid,trim(v->>'name'),(v->>'avatar')::int,v->>'grade',(v->>'goal')::int,nullif(v->>'exam','')::date);
 elsif prof.id is null then
  if op='status' then return '{"onboarding":true}'::jsonb; end if;
  raise insufficient_privilege;
 elsif op='profile' then
  update students set name=trim(v->>'name'),avatar=(v->>'avatar')::int,grade=v->>'grade',goal=(v->>'goal')::int,exam=nullif(v->>'exam','')::date where id=uid;
 elsif op='favorite' then
  key_id:=payload->>'item';
  delete from favorites where student=uid and question=key_id;
  if not found then insert into favorites select uid,id from bank where id=key_id; end if;
 elsif op in ('save','delete','role') then
  if prof.role<>'admin' then raise insufficient_privilege; end if;
  if op='role' then
   if v->>'role' in ('student','teacher') then
    update students set role=v->>'role' where id=(v->>'id')::uuid and role<>'admin';
   else raise insufficient_privilege; end if;
  elsif op='delete' then
   update questions set active=false where id=v->>'id';
   delete from favorites where question=v->>'id';
  else
   key_id:=coalesce(nullif(v->>'id',''),gen_random_uuid()::text);
   if (select count(distinct trim(value)) from jsonb_array_elements_text(v->'opts') where char_length(trim(value)) between 1 and 800)<>4 then raise exception 'Invalid options';end if;
   insert into topics(subject,title) values((v->>'s')::int,trim(v->>'t')) on conflict(subject,title) do update set title=excluded.title returning id into topic_id;
   insert into questions values(key_id,topic_id,v->>'q',v->'opts',(v->>'i')::int,v->>'e',true)
   on conflict(id) do update set topic=excluded.topic,prompt=excluded.prompt,opts=excluded.opts,correct=excluded.correct,explanation=excluded.explanation,active=true;
  end if;
 elsif op='finish' then
  if coalesce(jsonb_array_length(payload->'ids'),0) not between 1 and 120 then raise exception 'Invalid length';end if;
  select jsonb_agg(to_jsonb(b)||jsonb_build_object('ans',coalesce((payload->'answers'->>b.id)::int,-1)) order by z.pos)
  into items from jsonb_array_elements_text(payload->'ids') with ordinality z(key,pos) join bank b on b.id=z.key;
  if items is null or jsonb_array_length(items)<>jsonb_array_length(payload->'ids') then raise exception 'Missing question';end if;
  insert into attempts(student,score,total) select uid,count(*) filter(where a->>'ans'=a->>'i'),count(*) from jsonb_array_elements(items) a returning id into test_id;
  insert into responses select test_id,j->>'id',n,j from jsonb_array_elements(items) with ordinality z(j,n);
 elsif op not in ('status','load') then raise exception 'Unknown operation';
 end if;
 select * into prof from students where id=uid;
 return jsonb_build_object(
 'me', to_jsonb(prof)||jsonb_build_object('favorites',coalesce((select jsonb_agg(question) from favorites where student=uid),'[]')),
 'history',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'time',floor(extract(epoch from a.stamp)*1000),'score',a.score,'total',a.total,'data',(select jsonb_agg(snapshot order by position) from responses where attempt=a.id)) order by a.stamp desc) from (select * from attempts where student=uid order by stamp desc limit 50) a),'[]'),
 'ranking',coalesce((select jsonb_agg(to_jsonb(r) order by points desc) from (select s.name,sum(a.score) points,sum(a.total) total from students s join attempts a on a.student=s.id group by s.id order by points desc limit 100) r),'[]'),
 'users',case when prof.role='admin' then (select jsonb_agg(jsonb_build_object('id',id,'name',name,'role',role)) from students) else '[]'::jsonb end,
 'bank',coalesce((select jsonb_agg(to_jsonb(b) order by length(b.id),b.id) from bank b),'[]')
 );
end $$;
revoke all on function untify.study(jsonb) from public,anon;
grant usage on schema untify to authenticated;
grant execute on function untify.study(jsonb) to authenticated;
create function public.untify_study(payload jsonb) returns jsonb language sql security invoker set search_path='' as $$
 select untify.study(payload)
$$;
revoke all on function public.untify_study(jsonb) from public,anon;
grant execute on function public.untify_study(jsonb) to authenticated;
commit;
