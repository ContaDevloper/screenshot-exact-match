create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id,role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create table public.products (
 id uuid primary key default gen_random_uuid(),
 slug text unique not null, name text not null, category text not null default 'Script',
 short_description text not null default '', description text not null default '',
 features text[] not null default '{}', price_cents integer not null default 0,
 cover_url text, gallery text[] not null default '{}', youtube_id text,
 file_path text, featured boolean not null default false, active boolean not null default true,
 created_at timestamptz not null default now());
grant select on public.products to anon, authenticated; grant insert, update, delete on public.products to authenticated; grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read" on public.products for select to anon, authenticated using (active or public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.orders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null,
 product_id uuid not null references public.products(id), amount_cents integer not null,
 status text not null default 'pending', mp_payment_id text, qr_code text, qr_code_base64 text,
 created_at timestamptz not null default now(), paid_at timestamptz);
grant select on public.orders to authenticated; grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "own orders" on public.orders for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

insert into public.products (slug,name,category,short_description,description,features,price_cents,youtube_id,featured) values
('sistema-de-combate-pro','Sistema de Combate PRO','Script','Combate corpo a corpo com combos, hitbox precisa e efeitos.','Sistema completo de combate em Luau, modular e otimizado para servidores com muitos jogadores.',array['Combos encadeados','Hitbox no servidor (anti-exploit)','Animações e VFX inclusos','Configuração por módulo'],4990,'dQw4w9WgXcQ',true),
('tycoon-neon-city','Tycoon Neon City','Jogo','Jogo tycoon completo pronto para publicar.','Mapa, economia, rebirths, loja de gamepasses e salvamento de dados. Basta publicar.',array['Sistema de rebirth','DataStore com backup','Gamepasses prontos','Mapa neon otimizado'],14990,null,true),
('mapa-cyber-arena','Mapa Cyber Arena','Mapa','Arena futurista para PvP com iluminação neon.','Mapa detalhado com iluminação Future, otimizado para mobile.',array['Iluminação Future','Otimizado para mobile','Spawns balanceados'],2990,null,true),
('ui-kit-nrg','UI Kit NRG','Interface','Pacote de interfaces modernas: loja, inventário e menus.','Interfaces responsivas com animações em TweenService.',array['Loja e inventário','Menu principal','Animações suaves','Funciona em mobile e PC'],1990,null,false);