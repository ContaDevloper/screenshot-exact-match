create or replace function public.grant_owner_admin() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if lower(new.email) = 'danilo3212111@gmail.com' then
    insert into public.user_roles(user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created_owner_admin on auth.users;
create trigger on_auth_user_created_owner_admin after insert on auth.users for each row execute function public.grant_owner_admin();
insert into public.user_roles(user_id, role) select id, 'admin' from auth.users where lower(email)='danilo3212111@gmail.com' on conflict do nothing;