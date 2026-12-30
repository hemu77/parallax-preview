var e=`-- A small leave planner. Staff ask for leave, and a manager decides in the back office.
create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null default auth.uid() references auth.users (id),
  starts_on date not null,
  days integer not null check (days between 1 and 30),
  status text not null default 'pending' check (status in ('pending', 'approved', 'refused')),
  created_at timestamptz not null default now()
);
create table public.leave_balances (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null unique references auth.users (id),
  balance integer not null default 24
);
alter table public.leave_requests enable row level security;
alter table public.leave_balances enable row level security;
grant select, insert, update on public.leave_requests to authenticated;
grant select, update on public.leave_balances to authenticated;

create policy "read own requests" on public.leave_requests
  for select to authenticated using (employee_id = auth.uid());
create policy "ask for leave" on public.leave_requests
  for insert to authenticated with check (employee_id = auth.uid() and status = 'pending');
-- Staff may move the dates of a request. Nothing here keeps them away from status.
create policy "edit own request" on public.leave_requests
  for update to authenticated using (employee_id = auth.uid());

create policy "read own balance" on public.leave_balances
  for select to authenticated using (employee_id = auth.uid());
-- Added so that the page could refresh the balance. It also lets staff write it.
create policy "refresh own balance" on public.leave_balances
  for update to authenticated using (employee_id = auth.uid());
`;export{e as default};