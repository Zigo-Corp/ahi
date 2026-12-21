import { supabase } from '@lib/supabaseClient';
import { AUTH_NOT_CONFIGURED_MESSAGE } from '@services/auth';
import { normalizeWishlist } from '@services/wishlist';
import type { Privacy, WishLevel, Wishlist, WishlistInput } from '@services/wishlist';

/**
 * Listas y reservas contra Supabase (proyecto exclusivo de Ahí).
 *
 * - El dueño (con sesión) CRUD de su lista vía RLS.
 * - El invitado (sin cuenta) solo usa RPC security definer:
 *   guest_wishlist, reserve_wish y cancel_reservation. Nunca puede
 *   leer la tabla reservations, y el dueño tampoco: el secreto de
 *   quién reservó qué está garantizado en la base de datos.
 */

function isMissingImageColumn(error: { code?: string; message?: string }): boolean {
  const text = `${error.code ?? ''} ${error.message ?? ''}`.toLowerCase();
  return text.includes('image_url');
}

function requireClient() {
  if (!supabase) throw new Error(AUTH_NOT_CONFIGURED_MESSAGE);
  return supabase;
}

function slugify(text: string): string {
  const base = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  return base || 'lista';
}

function randomSuffix(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let suffix = '';
  const values = new Uint8Array(6);
  crypto.getRandomValues(values);
  values.forEach((value) => {
    suffix += alphabet[value % alphabet.length];
  });
  return suffix;
}

interface WishlistRow {
  id: string;
  slug: string;
  title: string;
  occasion: string;
  event_date: string | null;
  privacy: Privacy;
  created_at: string;
  updated_at: string;
}

interface WishRow {
  id: string;
  title: string;
  description: string | null;
  why: string | null;
  estimated_price: number | null;
  category: string | null;
  level: WishLevel;
  url: string | null;
  image_url?: string | null;
  priority: string;
  sort_order: number;
}

function rowToWishlist(row: WishlistRow, wishes: WishRow[]): Wishlist | null {
  return normalizeWishlist({
    version: 1,
    id: row.id,
    slug: row.slug,
    recipientName: row.title,
    occasion: row.occasion,
    eventDate: row.event_date ?? undefined,
    privacy: row.privacy ?? 'link',
    wishes: wishes.map((wish) => ({
      id: wish.id,
      title: wish.title,
      note: wish.description ?? undefined,
      why: wish.why ?? undefined,
      estimatedPrice: wish.estimated_price ?? undefined,
      category: wish.category ?? undefined,
      level: wish.level ?? 'regalos',
      link: wish.url ?? undefined,
      imageUrl: wish.image_url ?? undefined,
      priority: wish.priority,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

export async function fetchOwnWishlist(ownerId: string): Promise<Wishlist | null> {
  const client = requireClient();
  const { data: row, error } = await client
    .from('wishlists')
    .select('id, slug, title, occasion, event_date, privacy, created_at, updated_at')
    .eq('owner_id', ownerId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!row) return null;

  // Tolerante si aún no se corrió la migración 0002 (sin image_url).
  let wishesResult: { data: WishRow[] | null; error: { code?: string; message?: string } | null } =
    await client
    .from('wishes')
    .select('id, title, description, why, estimated_price, category, level, url, image_url, priority, sort_order')
    .eq('wishlist_id', row.id)
    .order('sort_order', { ascending: true });
  if (wishesResult.error && isMissingImageColumn(wishesResult.error)) {
    wishesResult = await client
      .from('wishes')
      .select('id, title, description, why, estimated_price, category, level, url, priority, sort_order')
      .eq('wishlist_id', row.id)
      .order('sort_order', { ascending: true });
  }
  const { data: wishes, error: wishesError } = wishesResult;
  if (wishesError) throw wishesError;
  return rowToWishlist(row as WishlistRow, (wishes ?? []) as WishRow[]);
}

/**
 * Crea o actualiza la lista del dueño. Al editar, conserva los id de
 * los deseos que siguen existiendo (y con ellos sus reservas, que el
 * dueño nunca ve); solo borra los deseos eliminados del formulario.
 */
export async function saveRemoteWishlist(
  ownerId: string,
  input: WishlistInput,
  existing?: Wishlist | null
): Promise<Wishlist> {
  const client = requireClient();

  let wishlistId = existing?.id;
  let slug = existing?.slug;

  if (!wishlistId) {
    // Slug corto y difícil de adivinar: nombre + sufijo aleatorio.
    for (let attempt = 0; attempt < 5 && !wishlistId; attempt += 1) {
      slug = `${slugify(input.recipientName)}-${randomSuffix()}`;
      const { data, error } = await client
        .from('wishlists')
        .insert({
          owner_id: ownerId,
          slug,
          title: input.recipientName.trim(),
          occasion: input.occasion,
          event_date: input.eventDate || null,
          privacy: input.privacy ?? 'link',
        })
        .select('id')
        .single();
      if (!error && data) {
        wishlistId = data.id as string;
      } else if (error && error.code !== '23505') {
        throw error;
      }
    }
    if (!wishlistId) {
      throw new Error('No pudimos crear el enlace de tu lista. Inténtalo de nuevo.');
    }
  } else {
    const { error } = await client
      .from('wishlists')
      .update({
        title: input.recipientName.trim(),
        occasion: input.occasion,
        event_date: input.eventDate || null,
        privacy: input.privacy ?? existing?.privacy ?? 'link',
      })
      .eq('id', wishlistId)
      .eq('owner_id', ownerId);
    if (error) throw error;
  }

  const existingWishIds = new Set(existing?.wishes.map((w) => w.id) ?? []);
  const keptIds = new Set<string>();

  for (const [index, wish] of input.wishes.entries()) {
    const payload = {
      wishlist_id: wishlistId,
      title: wish.title.trim(),
      description: wish.note?.trim() || null,
      why: wish.why?.trim() || null,
      estimated_price: wish.estimatedPrice ?? null,
      category: wish.category?.trim() || null,
      level: wish.level ?? 'regalos',
      url: wish.link?.trim() || null,
      image_url: wish.imageUrl?.trim() || null,
      priority: wish.priority,
      sort_order: index,
    };
    // Tolerante si aún no se corrió 0002: reintenta sin image_url.
    const payloadSinImagen = { ...payload, image_url: undefined };
    delete (payloadSinImagen as Record<string, unknown>).image_url;
    if (wish.id && existingWishIds.has(wish.id)) {
      let { error } = await client
        .from('wishes')
        .update(payload)
        .eq('id', wish.id)
        .eq('wishlist_id', wishlistId);
      if (error && isMissingImageColumn(error)) {
        ({ error } = await client
          .from('wishes')
          .update(payloadSinImagen)
          .eq('id', wish.id)
          .eq('wishlist_id', wishlistId));
      }
      if (error) throw error;
      keptIds.add(wish.id);
    } else {
      let { error } = await client.from('wishes').insert(payload);
      if (error && isMissingImageColumn(error)) {
        ({ error } = await client.from('wishes').insert(payloadSinImagen));
      }
      if (error) throw error;
    }
  }

  const removedIds = [...existingWishIds].filter((id) => !keptIds.has(id));
  if (removedIds.length > 0) {
    const { error } = await client
      .from('wishes')
      .delete()
      .in('id', removedIds)
      .eq('wishlist_id', wishlistId);
    if (error) throw error;
  }

  const saved = await fetchOwnWishlist(ownerId);
  if (!saved) throw new Error('La lista se guardó pero no pudimos leerla de vuelta.');
  return saved;
}

export async function deleteRemoteWishlist(
  ownerId: string,
  wishlistId: string
): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from('wishlists')
    .delete()
    .eq('id', wishlistId)
    .eq('owner_id', ownerId);
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Vista invitada y reservas secretas (RPC).                           */
/* ------------------------------------------------------------------ */

export interface GuestWish {
  id: string;
  title: string;
  note?: string;
  why?: string;
  estimatedPrice?: number;
  category?: string;
  level: WishLevel;
  link?: string;
  imageUrl?: string;
  priority: Wishlist['wishes'][number]['priority'];
  reserved: boolean;
}

export interface GuestWishlist {
  id: string;
  /** Dueño de la lista (RPC 0002+); para no mostrarle reservas. */
  ownerId?: string;
  slug: string;
  recipientName: string;
  ownerDisplayName: string | null;
  ownerUsername: string | null;
  privacy: Privacy;
  occasion: Wishlist['occasion'];
  eventDate?: string;
  wishes: GuestWish[];
}

export async function fetchGuestWishlist(slug: string): Promise<GuestWishlist | null> {
  const client = requireClient();
  const { data, error } = await client.rpc('guest_wishlist', {
    p_slug: slug,
  });
  if (error) throw error;
  if (!data) return null;
  const raw = data as {
    id: string;
    owner_id?: string | null;
    slug: string;
    title: string;
    owner_display_name: string | null;
    owner_username: string | null;
    privacy: Privacy;
    occasion: Wishlist['occasion'];
    event_date: string | null;
    wishes: Array<{
      id: string;
      title: string;
      description: string | null;
      why: string | null;
      estimated_price: number | null;
      category: string | null;
      level: WishLevel;
      url: string | null;
      image_url?: string | null;
      priority: GuestWish['priority'];
      reserved: boolean;
    }>;
  };
  return {
    id: raw.id,
    ownerId: raw.owner_id ?? undefined,
    slug: raw.slug,
    recipientName: raw.title,
    ownerDisplayName: raw.owner_display_name,
    ownerUsername: raw.owner_username,
    privacy: raw.privacy ?? 'link',
    occasion: raw.occasion,
    eventDate: raw.event_date ?? undefined,
    wishes: (raw.wishes ?? []).map((wish) => ({
      id: wish.id,
      title: wish.title,
      note: wish.description ?? undefined,
      why: wish.why ?? undefined,
      estimatedPrice: wish.estimated_price ?? undefined,
      category: wish.category ?? undefined,
      level: wish.level ?? 'regalos',
      link: wish.url ?? undefined,
      imageUrl: wish.image_url ?? undefined,
      priority: wish.priority,
      reserved: Boolean(wish.reserved),
    })),
  };
}

const GUEST_TOKEN_KEY = 'ahi:guest-token:v1';
const GUEST_RESERVATIONS_KEY = 'ahi:guest-reservations:v1';

/** Token anónimo del invitado: prueba que la reserva es suya sin cuenta. */
export function getGuestToken(): string {
  try {
    const existing = window.localStorage.getItem(GUEST_TOKEN_KEY);
    if (existing) return existing;
    const token = `${crypto.randomUUID()}-${crypto.randomUUID()}`;
    window.localStorage.setItem(GUEST_TOKEN_KEY, token);
    return token;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}-guest-token`;
  }
}

export function loadMyGuestReservations(): Set<string> {
  try {
    const raw = window.localStorage.getItem(GUEST_RESERVATIONS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : []
    );
  } catch {
    return new Set();
  }
}

function saveMyGuestReservations(ids: Set<string>): void {
  try {
    window.localStorage.setItem(GUEST_RESERVATIONS_KEY, JSON.stringify([...ids]));
  } catch {
    // Sin storage, la reserva sigue en el servidor; solo se pierde
    // el recordatorio local de cuál deseo elegí.
  }
}

export type ReserveStatus =
  | 'reserved'
  | 'already_yours'
  | 'already_reserved'
  | 'owner_cannot_reserve'
  | 'not_found';

export async function reserveRemoteWish(
  wishId: string,
  reserverName?: string
): Promise<ReserveStatus> {
  const client = requireClient();
  const { data, error } = await client.rpc('reserve_wish', {
    p_wish_id: wishId,
    p_reserver_name: reserverName?.trim() || null,
    p_guest_token: getGuestToken(),
  });
  if (error) throw error;
  const status = (data as { status?: ReserveStatus } | null)?.status;
  if (status === 'reserved' || status === 'already_yours') {
    const mine = loadMyGuestReservations();
    mine.add(wishId);
    saveMyGuestReservations(mine);
  }
  return status ?? 'not_found';
}

export async function cancelRemoteReservation(wishId: string): Promise<boolean> {
  const client = requireClient();
  const { data, error } = await client.rpc('cancel_reservation', {
    p_wish_id: wishId,
    p_guest_token: getGuestToken(),
  });
  if (error) throw error;
  const cancelled = Boolean((data as { cancelled?: boolean } | null)?.cancelled);
  if (cancelled) {
    const mine = loadMyGuestReservations();
    mine.delete(wishId);
    saveMyGuestReservations(mine);
  }
  return cancelled;
}


/* ------------------------------------------------------------------ */
/* Perfiles públicos y Explorar (solo perfiles públicos, sin correos) */
/* ------------------------------------------------------------------ */

export interface PublicProfileCard {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  interests: string;
  /** Mes-día del cumpleaños (MM-DD), nunca el año. */
  birthdayMonthDay: string | null;
}

export interface PublicProfile extends PublicProfileCard {
  ownerId?: string;
  wishlist: GuestWishlist | null;
}

export async function fetchPublicProfiles(): Promise<PublicProfileCard[]> {
  const client = requireClient();
  const { data, error } = await client.rpc('public_profiles');
  if (error) throw error;
  const rows = (data ?? []) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    username: String(r.username ?? ''),
    displayName: String(r.display_name ?? ''),
    avatarUrl: (r.avatar_url as string | null) ?? null,
    bio: String(r.bio ?? ''),
    interests: String(r.interests ?? ''),
    birthdayMonthDay: (r.birthday_month_day as string | null) ?? null,
  })).filter((r) => r.username);
}

export async function fetchPublicProfile(
  username: string
): Promise<PublicProfile | null> {
  const client = requireClient();
  const { data, error } = await client.rpc('public_profile', {
    p_username: username.toLowerCase(),
  });
  if (error) throw error;
  if (!data) return null;
  const raw = data as Record<string, unknown>;
  const slug = raw.wishlist_slug as string | null;
  return {
    ownerId: (raw.owner_id as string | null) ?? undefined,
    username: String(raw.username ?? username),
    displayName: String(raw.display_name ?? ''),
    avatarUrl: (raw.avatar_url as string | null) ?? null,
    bio: String(raw.bio ?? ''),
    interests: String(raw.interests ?? ''),
    birthdayMonthDay: (raw.birthday_month_day as string | null) ?? null,
    wishlist: slug ? await fetchGuestWishlist(slug) : null,
  };
}
