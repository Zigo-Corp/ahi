-- =====================================================================
-- ahí.com — 0003: el dueño nunca recibe el estado de reserva
-- Idempotente. La promesa se cumple en el servidor, no solo en
-- pantalla: si quien pide la lista/perfil es el dueño
-- (auth.uid() = owner), reserved vuelve siempre false, sin
-- conteos ni etiquetas que filtren la sorpresa. Invitados y
-- otros usuarios sí ven reserved true/false para no repetir.
-- =====================================================================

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
    'viewer_is_owner', (auth.uid() is not null and auth.uid() = w.owner_id),
    'wishes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', wi.id, 'title', wi.title, 'description', wi.description,
        'why', wi.why, 'estimated_price', wi.estimated_price,
        'category', wi.category, 'level', wi.level, 'url', wi.url,
        'image_url', wi.image_url,
        'priority', wi.priority,
        'reserved', case
          when auth.uid() is not null and auth.uid() = w.owner_id then false
          else exists (select 1 from public.reservations r where r.wish_id = wi.id)
        end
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
    'viewer_is_owner', (auth.uid() is not null and auth.uid() = p.id),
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
