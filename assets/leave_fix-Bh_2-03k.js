var e=`-- Staff read their balance and never write it.
drop policy "refresh own balance" on public.leave_balances;
revoke update on public.leave_balances from authenticated;

-- A request can be edited only while it is pending, and it stays pending.
drop policy "edit own request" on public.leave_requests;
create policy "edit own request" on public.leave_requests
  for update to authenticated
  using (employee_id = auth.uid() and status = 'pending')
  with check (employee_id = auth.uid() and status = 'pending');
`;export{e as default};