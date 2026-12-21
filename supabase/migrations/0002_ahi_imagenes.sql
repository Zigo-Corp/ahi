-- =====================================================================
-- ahí.com — 0002: foto por ilusión + dueño identificable en RPC
-- Idempotente: se puede ejecutar más de una vez sin romper nada.
-- ORDEN: ejecutar este archivo en SQL Editor de Supabase ANTES de
-- desplegar el código nuevo (el código tolera su ausencia, pero la
-- foto y el ocultamiento de reservas al dueño lo necesitan).
-- =====================================================================

-- Foto de la ilusión (URL pública de Storage o de la tienda).
alter table public.wishes
  add column if not exists image_url text
  check (image_url is null or image_url ~ '^https?://');

-- Bucket público de lectura para fotos subidas desde el teléfono.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wish-images', 'wish-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Storage: cualquiera puede ver las fotos; solo el dueño autenticado
-- sube/edita/borra dentro de su carpeta (<su uid>/...).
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

-- RPC actualizadas: devuelven image_url y owner_id.
-- owner_id permite a la app NO mostrar al dueño el estado de
-- reserva ni el botón "Yo me encargo" en su propia lista/perfil.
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

revoke all on function public.guest_wishlist(text) from public;
revoke all on function public.public_profile(text) from public;
grant execute on function public.guest_wishlist(text) to anon, authenticated;
grant execute on function public.public_profile(text) to anon, authenticated;
