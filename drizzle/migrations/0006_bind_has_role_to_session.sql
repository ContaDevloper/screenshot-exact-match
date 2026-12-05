drop policy "public read" on public.products;
create policy "anon read active" on public.products for select to anon using (active);
create policy "auth read" on public.products for select to authenticated using (active or public.has_role(auth.uid(), 'admin'));
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select (_user_id = auth.uid() or auth.role() = 'service_role')
    and exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
do $$
begin
  if exists (select 1 from pg_policies where roles && array['public', 'anon']::name[] and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') then
    raise exception 'a policy that calls has_role still applies to anon';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;