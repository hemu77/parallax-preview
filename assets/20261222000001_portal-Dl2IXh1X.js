var e=`-- The portal before sharing: each applicant sees and edits only their own records.
create table public.flats (
  flat_id bigint generated always as identity primary key,
  title text not null,
  monthly_rent integer not null check (monthly_rent > 0)
);
alter table public.flats enable row level security;
create policy flats_public_read on public.flats for select to anon, authenticated using (true);
grant select on public.flats to anon, authenticated;

create table public.applications (
  application_id bigint generated always as identity primary key,
  owner_id text not null default auth.uid(),
  flat_id bigint not null references public.flats (flat_id),
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  note text not null default ''
);
create index applications_owner_idx on public.applications (owner_id);
create index applications_flat_idx on public.applications (flat_id);
alter table public.applications enable row level security;
create policy applications_read on public.applications for select to authenticated
  using (owner_id = (select auth.uid()));
create policy applications_insert on public.applications for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'draft');
create policy applications_update on public.applications for update to authenticated
  using (owner_id = (select auth.uid()) and status = 'draft')
  with check (owner_id = (select auth.uid()));
create policy applications_delete on public.applications for delete to authenticated
  using (owner_id = (select auth.uid()) and status = 'draft');
grant select, insert, update, delete on public.applications to authenticated;

create table public.income_entries (
  entry_id bigint generated always as identity primary key,
  application_id bigint not null references public.applications (application_id) on delete cascade,
  employer text not null,
  monthly_amount integer not null check (monthly_amount >= 0)
);
create index income_entries_application_idx on public.income_entries (application_id);
alter table public.income_entries enable row level security;
-- Readable exactly when the parent application is readable to the same caller.
create policy income_read on public.income_entries for select to authenticated
  using (exists (select 1 from public.applications a
                 where a.application_id = income_entries.application_id));
grant select on public.income_entries to authenticated;
`;export{e as default};