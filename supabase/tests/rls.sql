-- Run against a disposable Supabase database after applying schema.sql.
-- The transaction rolls back all test rows.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
insert into public.decks (id, device_id, name, course, created_at)
values ('rls-test-owner-a', '11111111-1111-4111-8111-111111111111', 'A', 'Test', 1);
insert into public.study_days (device_id, day)
values ('11111111-1111-4111-8111-111111111111', '2099-01-01');

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
do $$
begin
  if exists (select 1 from public.decks where id = 'rls-test-owner-a')
    or exists (select 1 from public.study_days where device_id = '11111111-1111-4111-8111-111111111111') then
    raise exception 'Cross-user read was permitted';
  end if;
  update public.decks set name = 'changed' where id = 'rls-test-owner-a';
  if found then raise exception 'Cross-user update was permitted'; end if;
  delete from public.decks where id = 'rls-test-owner-a';
  if found then raise exception 'Cross-user delete was permitted'; end if;
  begin
    insert into public.decks (id, device_id, name, course, created_at)
    values ('rls-test-forged', '11111111-1111-4111-8111-111111111111', 'Forged', 'Test', 1);
    raise exception 'Forged ownership was permitted';
  exception when insufficient_privilege then null;
  end;
end $$;
insert into public.decks (id, device_id, name, course, created_at)
values ('rls-test-owner-b', '22222222-2222-4222-8222-222222222222', 'B', 'Test', 1);
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
do $$
begin
  if not exists (select 1 from public.decks where id = 'rls-test-owner-a') then
    raise exception 'Owner cannot read own deck';
  end if;
  if exists (select 1 from public.decks where id = 'rls-test-owner-b') then
    raise exception 'Second owner deck leaked';
  end if;
end $$;
rollback;
