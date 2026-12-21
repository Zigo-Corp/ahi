-- =====================================================================
-- ahí.com — MVP V3 aprobada: perfiles, ilusiones y reservas secretas
-- Proyecto Supabase NUEVO y exclusivo de Ahí (no usar el de Zigo Ride).
-- Ejecutar completo, una sola vez, en SQL Editor de un proyecto nuevo.
--
-- Secreto: el dueño NUNCA puede leer reservations (RLS sin políticas
-- directas + revoke). Solo RPC security definer con estados.
-- Privacidad: 'link' (defecto, solo quien tiene el enlace),
-- 'public' (perfil en Explorar), 'friends' (preparado; sin contactos
-- aún, se comporta como 'link').
-- =====================================================================

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------------------------------------------------------------------
-- Perfiles: uno por persona, username único ahí.com/usuario
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null
    check (username ~ '^[a-z0-9][a-z0-9._]{2,29}$')
    check (username not in ('crear','mi-lista','registro','ingresar',
      'recuperar','nueva-contrasena','perfil','explorar','l','admin',
      'ahi','ayuda','privacidad','terminos','api','auth')),
  display_name text not null default '',
  avatar_url text,
  bio text not null default '' check (char_length(bio) <= 300),
  birthday date,
  interests text not null default '' check (char_length(interests) <= 200),
  privacy text not null default 'link'
    check (privacy in ('public','friends','link')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_username_unique
  on public.profiles (lower(username));

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_username text;
begin
  v_username := lower(trim(coalesce(new.raw_user_meta_data ->> 'username', '')));
  if v_username !~ '^[a-z0-9][a-z0-9._]{2,29}$' then
    v_username := 'usuario-' || substr(replace(new.id::text,'-',''), 1, 8);
  end if;
  insert into public.profiles (id, username, display_name, avatar_url)
  values (new.id, v_username,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Listas e ilusiones
-- ---------------------------------------------------------------------
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,59}$'),
  title text not null check (char_length(trim(title)) between 1 and 80),
  occasion text not null default 'cumpleanos'
    check (occasion in ('cumpleanos','aniversario','navidad','boda','baby-shower','otra')),
  event_date date,
  privacy text not null default 'link'
    check (privacy in ('public','friends','link')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wishlists_owner_idx
  on public.wishlists (owner_id, updated_at desc);
drop trigger if exists wishlists_set_updated_at on public.wishlists;
create trigger wishlists_set_updated_at before update on public.wishlists
  for each row execute function public.set_updated_at();

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text check (description is null or char_length(description) <= 400),
  why text check (why is null or char_length(why) <= 400),
  estimated_price numeric(12,2)
    check (estimated_price is null or estimated_price > 0),
  category text check (category is null or char_length(category) <= 40),
  level text not null default 'regalos'
    check (level in ('detalles','regalos','premium','suenos')),
  url text check (url is null or url ~ '^https?://'),
  image_url text check (image_url is null or image_url ~ '^https?://'),
  priority text not null default 'media'
    check (priority in ('alta','media','baja')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wishes_wishlist_idx
  on public.wishes (wishlist_id, sort_order);
drop trigger if exists wishes_set_updated_at on public.wishes;
create trigger wishes_set_updated_at before update on public.wishes
  for each row execute function public.set_updated_at();

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  wish_id uuid not null unique references public.wishes (id) on delete cascade,
  reserver_name text check (reserver_name is null or char_length(reserver_name) <= 60),
  guest_token_hash text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishes enable row level security;
alter table public.reservations enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select
  to authenticated using (id = auth.uid());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert
  to authenticated with check (id = auth.uid());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update
  to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "wishlists_owner_all" on public.wishlists;
create policy "wishlists_owner_all" on public.wishlists for all
  to authenticated using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
-- Lectura directa solo si es pública: 'link'/'friends' no se pueden
-- enumerar por API; se entra conociendo el slug vía RPC.
drop policy if exists "wishlists_public_select" on public.wishlists;
create policy "wishlists_public_select" on public.wishlists for select
  to anon, authenticated using (privacy = 'public');

drop policy if exists "wishes_owner_all" on public.wishes;
create policy "wishes_owner_all" on public.wishes for all
  to authenticated
  using (exists (select 1 from public.wishlists w
    where w.id = wishes.wishlist_id and w.owner_id = auth.uid()))
  with check (exists (select 1 from public.wishlists w
    where w.id = wishes.wishlist_id and w.owner_id = auth.uid()));
drop policy if exists "wishes_public_select" on public.wishes;
create policy "wishes_public_select" on public.wishes for select
  to anon, authenticated
  using (exists (select 1 from public.wishlists w
    where w.id = wishes.wishlist_id and w.privacy = 'public'));

-- Permisos de API explícitos (proyecto creado sin acceso automático a
-- tablas nuevas): RLS decide fila por fila; reservas sin ningún permiso.
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.wishlists to authenticated;
grant select, insert, update, delete on public.wishes to authenticated;
grant select on public.wishlists to anon;
grant select on public.wishes to anon;
revoke all on public.reservations from anon, authenticated;


-- ---------------------------------------------------------------------
-- Storage: fotos de ilusiones (bucket público de lectura; cada
-- dueño sube solo en su carpeta <uid>/...). Ver también 0002.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wish-images', 'wish-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "wish_images_public_read" on storage.objects;
create policy "wish_images_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'wish-images');

drop policy if exists "wish_images_owner_insert" on storage.objects;
create policy "wish_images_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'wish-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "wish_images_owner_update" on storage.objects;
create policy "wish_images_owner_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'wish-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'wish-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "wish_images_owner_delete" on storage.objects;
create policy "wish_images_owner_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'wish-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------
-- RPC
-- ---------------------------------------------------------------------
create or replace function public.username_available(p_username text)
returns boolean language sql security definer set search_path = public stable as $$
  select not exists (
    select 1 from public.profiles
    where lower(username) = lower(trim(coalesce(p_username,'')))
  );
$$;

create or replace function public.guest_wishlist(p_slug text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare result jsonb;
begin
  select jsonb_build_object(
    'id', w.id, 'owner_id', w.owner_id, 'slug', w.slug, 'title', w.title,
    'owner_display_name', nullif(p.display_name, ''),
    'owner_username', p.username,
    'privacy', w.privacy,
    'occasion', w.occasion, 'event_date', w.event_date,
    'wishes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', wi.id, 'title', wi.title, 'description', wi.description,
        'why', wi.why, 'estimated_price', wi.estimated_price,
        'category', wi.category, 'level', wi.level, 'url', wi.url,
        'image_url', wi.image_url,
        'priority', wi.priority,
        'reserved', exists (select 1 from public.reservations r where r.wish_id = wi.id)
      ) order by wi.sort_order, wi.created_at)
      from public.wishes wi where wi.wishlist_id = w.id
    ), '[]'::jsonb)
  ) into result
  from public.wishlists w
  left join public.profiles p on p.id = w.owner_id
  where w.slug = p_slug;
  return result;
end; $$;

create or replace function public.reserve_wish(
  p_wish_id uuid, p_reserver_name text, p_guest_token text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_owner_id uuid; v_token_hash text;
  v_inserted_id uuid; v_existing_hash text;
begin
  if p_guest_token is null or char_length(p_guest_token) < 16 then
    return jsonb_build_object('status', 'not_found');
  end if;
  select w.owner_id into v_owner_id
  from public.wishes wi join public.wishlists w on w.id = wi.wishlist_id
  where wi.id = p_wish_id;
  if v_owner_id is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  if auth.uid() is not null and auth.uid() = v_owner_id then
    return jsonb_build_object('status', 'owner_cannot_reserve');
  end if;
  v_token_hash := encode(digest(p_guest_token, 'sha256'), 'hex');
  insert into public.reservations (wish_id, reserver_name, guest_token_hash)
  values (p_wish_id,
    nullif(left(trim(coalesce(p_reserver_name, '')), 60), ''), v_token_hash)
  on conflict (wish_id) do nothing returning id into v_inserted_id;
  if v_inserted_id is not null then
    return jsonb_build_object('status', 'reserved');
  end if;
  select guest_token_hash into v_existing_hash
  from public.reservations where wish_id = p_wish_id;
  if v_existing_hash = v_token_hash then
    return jsonb_build_object('status', 'already_yours');
  end if;
  return jsonb_build_object('status', 'already_reserved');
end; $$;

create or replace function public.cancel_reservation(
  p_wish_id uuid, p_guest_token text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_deleted integer;
begin
  if p_guest_token is null or char_length(p_guest_token) < 16 then
    return jsonb_build_object('cancelled', false);
  end if;
  delete from public.reservations
  where wish_id = p_wish_id
    and guest_token_hash = encode(digest(p_guest_token, 'sha256'), 'hex');
  get diagnostics v_deleted = row_count;
  return jsonb_build_object('cancelled', v_deleted > 0);
end; $$;

-- Explorar: solo perfiles públicos, sin correos ni año de cumpleaños.
create or replace function public.public_profiles()
returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'username', username, 'display_name', display_name,
    'avatar_url', avatar_url, 'bio', bio, 'interests', interests,
    'birthday_month_day',
      case when birthday is null then null
           else to_char(birthday, 'MM-DD') end
  ) order by display_name), '[]'::jsonb)
  from public.profiles where privacy = 'public';
$$;

create or replace function public.public_profile(p_username text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare result jsonb;
begin
  select jsonb_build_object(
    'owner_id', p.id,
    'username', p.username, 'display_name', p.display_name,
    'avatar_url', p.avatar_url, 'bio', p.bio, 'interests', p.interests,
    'birthday_month_day',
      case when p.birthday is null then null
           else to_char(p.birthday, 'MM-DD') end,
    'wishlist_slug', (
      select w.slug from public.wishlists w
      where w.owner_id = p.id and w.privacy = 'public'
      order by w.updated_at desc limit 1)
  ) into result
  from public.profiles p
  where lower(p.username) = lower(trim(coalesce(p_username,'')))
    and p.privacy = 'public';
  return result;
end; $$;

revoke all on function public.username_available(text) from public;
revoke all on function public.guest_wishlist(text) from public;
revoke all on function public.reserve_wish(uuid, text, text) from public;
revoke all on function public.cancel_reservation(uuid, text) from public;
revoke all on function public.public_profiles() from public;
revoke all on function public.public_profile(text) from public;

grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.guest_wishlist(text) to anon, authenticated;
grant execute on function public.reserve_wish(uuid, text, text) to anon, authenticated;
grant execute on function public.cancel_reservation(uuid, text) to anon, authenticated;
grant execute on function public.public_profiles() to anon, authenticated;
grant execute on function public.public_profile(text) to anon, authenticated;
