/**
 * Tipos y modo DEMO local de listas de deseos.
 *
 * Con Supabase configurado, la fuente de verdad es la base de datos
 * (ver services/wishlistRemote.ts): cada persona registrada tiene su
 * perfil, su lista vive en el servidor con un slug corto (/l/:slug)
 * y las reservas de invitados se sincronizan sin que el dueño pueda
 * verlas (RLS + RPC, ver supabase/migrations/0001_ahi_mvp.sql).
 *
 * Sin Supabase configurado, la app funciona en modo demo claramente
 * separado: la lista se guarda en localStorage y viaja codificada en
 * el enlace (/l/:data). En demo las reservas viven solo en el
 * dispositivo de quien reserva.
 */

export const OCCASIONS = [
  { value: 'cumpleanos', label: 'Cumpleaños' },
  { value: 'aniversario', label: 'Aniversario' },
  { value: 'navidad', label: 'Navidad' },
  { value: 'boda', label: 'Boda' },
  { value: 'baby-shower', label: 'Baby shower' },
  { value: 'otra', label: 'Cualquier ocasión' },
] as const;

export type Occasion = (typeof OCCASIONS)[number]['value'];

export const PRIORITIES = [
  { value: 'alta', label: 'Lo quiero mucho' },
  { value: 'media', label: 'Me encantaría' },
  { value: 'baja', label: 'Sería un detalle bonito' },
] as const;

export type Priority = (typeof PRIORITIES)[number]['value'];

/** Clasificación emocional (Prompt Maestro / V3 aprobada). */
export const WISH_LEVELS = [
  { value: 'detalles', label: 'Detalles', hint: 'Detalles económicos que alegran el día' },
  { value: 'regalos', label: 'Regalos', hint: 'Regalos de rango medio' },
  { value: 'premium', label: 'Premium', hint: 'Ilusiones de mayor valor' },
  { value: 'suenos', label: 'Sueños', hint: 'Deseos aspiracionales' },
] as const;
export type WishLevel = (typeof WISH_LEVELS)[number]['value'];

export const WISH_CATEGORIES = [
  'Tecnología', 'Moda', 'Hogar', 'Deportes', 'Videojuegos', 'Música',
  'Libros', 'Viajes', 'Cocina', 'Arte', 'Herramientas', 'Mascotas',
  'Experiencias', 'Otra',
] as const;

/** Privacidad de lista/perfil. Defecto: solo con enlace. */
export const PRIVACY_LEVELS = [
  { value: 'link', label: 'Solo con enlace', hint: 'Solo quien reciba tu enlace puede verla.' },
  { value: 'public', label: 'Público', hint: 'Tu perfil puede aparecer en Explorar.' },
  { value: 'friends', label: 'Solo amigos', hint: 'Preparado: por ahora funciona como solo con enlace, porque aún no hay contactos.' },
] as const;
export type Privacy = (typeof PRIVACY_LEVELS)[number]['value'];

export function levelLabel(v: WishLevel): string {
  return WISH_LEVELS.find((l) => l.value === v)?.label ?? 'Regalos';
}
export function privacyLabel(v: Privacy): string {
  return PRIVACY_LEVELS.find((l) => l.value === v)?.label ?? 'Solo con enlace';
}

export interface Wish {
  id: string;
  title: string;
  /** Descripción / nota: talla, color, modelo, etc. */
  note?: string;
  /** ¿Por qué lo quieres? El significado de la ilusión. */
  why?: string;
  /** Precio estimado en MXN, opcional. */
  estimatedPrice?: number;
  category?: string;
  level: WishLevel;
  /** Enlace opcional a la tienda (solo http/https). */
  link?: string;
  /** Foto de la ilusión: URL pública o data URL en demo. */
  imageUrl?: string;
  priority: Priority;
}

export interface Wishlist {
  version: 1;
  id: string;
  /** Slug corto del enlace público cuando la lista vive en Supabase. */
  slug?: string;
  recipientName: string;
  occasion: Occasion;
  /** Fecha ISO yyyy-mm-dd, opcional. */
  eventDate?: string;
  privacy: Privacy;
  wishes: Wish[];
  createdAt: string;
  updatedAt: string;
}

export interface WishlistInput {
  recipientName: string;
  occasion: Occasion;
  eventDate?: string;
  privacy?: Privacy;
  wishes: Array<Omit<Wish, 'id'> & { id?: string }>;
}

export interface Reservation {
  listId: string;
  wishId: string;
  /** Nombre opcional de quien reserva; nunca lo ve el dueño. */
  name?: string;
  reservedAt: string;
}

const OWN_LIST_KEY = 'ahi:wishlist:v1';
const RESERVATIONS_KEY = 'ahi:reservations:v1';
const MAX_WISHES = 50;

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function occasionLabel(value: Occasion): string {
  return OCCASIONS.find((o) => o.value === value)?.label ?? 'Cualquier ocasión';
}

export function priorityLabel(value: Priority): string {
  return PRIORITIES.find((p) => p.value === value)?.label ?? 'Me encantaría';
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function isOccasion(value: unknown): value is Occasion {
  return OCCASIONS.some((o) => o.value === value);
}

function isPriority(value: unknown): value is Priority {
  return PRIORITIES.some((p) => p.value === value);
}
function isLevel(value: unknown): value is WishLevel {
  return WISH_LEVELS.some((l) => l.value === value);
}
export function isPrivacy(value: unknown): value is Privacy {
  return PRIVACY_LEVELS.some((l) => l.value === value);
}

/**
 * Normaliza datos que vienen de localStorage o de un enlace
 * compartido (entrada no confiable). Devuelve null si la estructura
 * no es una lista válida.
 */
export function normalizeWishlist(raw: unknown): Wishlist | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;

  const recipientName = cleanText(data.recipientName, 80);
  if (!recipientName || !isOccasion(data.occasion)) return null;
  if (!Array.isArray(data.wishes)) return null;

  const wishes: Wish[] = [];
  for (const item of data.wishes.slice(0, MAX_WISHES)) {
    if (!item || typeof item !== 'object') continue;
    const wish = item as Record<string, unknown>;
    const title = cleanText(wish.title, 120);
    if (!title) continue;
    const link = cleanText(wish.link, 500);
    const imageUrl = cleanText(wish.imageUrl, 400000);
    const price = Number(wish.estimatedPrice);
    wishes.push({
      id: cleanText(wish.id, 80) || createId(),
      title,
      note: cleanText(wish.note ?? wish.description, 400) || undefined,
      why: cleanText(wish.why, 400) || undefined,
      estimatedPrice:
        Number.isFinite(price) && price > 0 ? Math.min(price, 10000000) : undefined,
      category: cleanText(wish.category, 40) || undefined,
      level: isLevel(wish.level) ? wish.level : 'regalos',
      link: link && isValidHttpUrl(link) ? link : undefined,
      imageUrl:
        imageUrl &&
        (isValidHttpUrl(imageUrl) || imageUrl.startsWith('data:image/'))
          ? imageUrl
          : undefined,
      priority: isPriority(wish.priority) ? wish.priority : 'media',
    });
  }
  if (wishes.length === 0) return null;

  const eventDate = cleanText(data.eventDate, 10);
  const slug = cleanText(data.slug, 60);
  const now = new Date().toISOString();
  return {
    version: 1,
    id: cleanText(data.id, 80) || createId(),
    slug: /^[a-z0-9][a-z0-9-]*$/.test(slug) ? slug : undefined,
    recipientName,
    occasion: data.occasion,
    eventDate: /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? eventDate : undefined,
    privacy: isPrivacy(data.privacy) ? data.privacy : 'link',
    wishes,
    createdAt: cleanText(data.createdAt, 40) || now,
    updatedAt: cleanText(data.updatedAt, 40) || now,
  };
}

export function buildWishlist(
  input: WishlistInput,
  existing?: Wishlist | null
): Wishlist {
  const now = new Date().toISOString();
  const list: Wishlist = {
    version: 1,
    id: existing?.id ?? createId(),
    slug: existing?.slug,
    recipientName: input.recipientName.trim(),
    occasion: input.occasion,
    eventDate: input.eventDate || undefined,
    privacy: input.privacy ?? existing?.privacy ?? 'link',
    wishes: input.wishes.map((wish) => ({
      id: wish.id ?? createId(),
      title: wish.title.trim(),
      note: wish.note?.trim() || undefined,
      why: wish.why?.trim() || undefined,
      estimatedPrice: wish.estimatedPrice,
      category: wish.category?.trim() || undefined,
      level: wish.level ?? 'regalos',
      link: wish.link?.trim() || undefined,
      imageUrl: wish.imageUrl?.trim() || undefined,
      priority: wish.priority,
    })),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  const normalized = normalizeWishlist(list);
  if (!normalized) {
    throw new Error('La lista no es válida. Revisa los datos e inténtalo de nuevo.');
  }
  return normalized;
}

/* ------------------------------------------------------------------ */
/* Persistencia local (fase 1). En fase 2: Supabase.                   */
/* ------------------------------------------------------------------ */

export function loadOwnWishlist(): Wishlist | null {
  try {
    const raw = window.localStorage.getItem(OWN_LIST_KEY);
    return raw ? normalizeWishlist(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveOwnWishlist(list: Wishlist): void {
  window.localStorage.setItem(OWN_LIST_KEY, JSON.stringify(list));
}

export function clearOwnWishlist(): void {
  try {
    window.localStorage.removeItem(OWN_LIST_KEY);
  } catch {
    // Storage bloqueado: no hay nada que borrar.
  }
}

/* ------------------------------------------------------------------ */
/* Enlace compartible sin backend: JSON UTF-8 -> base64url.            */
/* ------------------------------------------------------------------ */

export function encodeWishlist(list: Wishlist): string {
  const bytes = new TextEncoder().encode(JSON.stringify(list));
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeWishlist(data: string): Wishlist | null {
  try {
    const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return normalizeWishlist(JSON.parse(json));
  } catch {
    return null;
  }
}

export function buildShareUrl(list: Wishlist, origin?: string): string {
  const base = origin ?? window.location.origin;
  // Con backend: enlace corto por slug. En demo: lista codificada.
  if (list.slug) return `${base}/l/${list.slug}`;
  return `${base}/l/${encodeWishlist(list)}`;
}

function occasionPhrase(occasion: Occasion, owner: boolean): string {
  switch (occasion) {
    case 'navidad':
      return ' para Navidad';
    case 'cumpleanos':
      return owner ? ' para mi cumpleaños' : ' para su cumpleaños';
    case 'aniversario':
      return owner ? ' para mi aniversario' : ' para su aniversario';
    case 'boda':
      return owner ? ' para mi boda' : ' para su boda';
    case 'baby-shower':
      return owner ? ' para mi baby shower' : ' para su baby shower';
    case 'otra':
      return '';
  }
}

/**
 * Texto para compartir la lista. Cuando comparte el dueño va en
 * primera persona; el nombre solo se usa si comparte otra persona.
 * Siempre invita a quien lo recibe a crear su propia lista.
 */
export function buildShareText(
  list: Wishlist,
  origin?: string,
  isOwner = true,
): string {
  const shareUrl = buildShareUrl(list, origin);
  const base = origin ?? window.location.origin;
  const registerUrl = `${base}/registro`;
  const occasion = occasionPhrase(list.occasion, isOwner);
  const intro = isOwner
    ? `Hola, te comparto mi lista de deseos${occasion} 🎁 ` +
      `Ahí puedes ver qué me gustaría recibir y elegir en secreto, sin que yo sepa: ${shareUrl}`
    : `Hola, te comparto la lista de deseos de ${list.recipientName}${occasion} 🎁 ` +
      `Ahí puedes ver qué le gustaría recibir y elegir en secreto, sin que se entere: ${shareUrl}`;
  const invite = isOwner
    ? `Y tú, ¿ya tienes la tuya? Crea tu lista gratis en ahí.com y compártela conmigo, para acertar tu regalo también: ${registerUrl}`
    : `Y tú, ¿ya tienes la tuya? Crea tu lista gratis en ahí.com y compártela con quien quieras, para que acierten tu regalo también: ${registerUrl}`;
  return `${intro}\n\n${invite}`;
}

export function buildWhatsAppShareUrl(
  list: Wishlist,
  origin?: string,
  isOwner = true,
): string {
  return `https://wa.me/?text=${encodeURIComponent(buildShareText(list, origin, isOwner))}`;
}

/* ------------------------------------------------------------------ */
/* Reservas locales del invitado (fase 1).                             */
/* El dueño de la lista nunca lee estas reservas.                      */
/* ------------------------------------------------------------------ */

function loadAllReservations(): Record<string, Reservation> {
  try {
    const raw = window.localStorage.getItem(RESERVATIONS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, Reservation>;
  } catch {
    return {};
  }
}

function reservationKey(listId: string, wishId: string): string {
  return `${listId}:${wishId}`;
}

export function loadReservationsForList(listId: string): Record<string, Reservation> {
  const all = loadAllReservations();
  const result: Record<string, Reservation> = {};
  Object.values(all).forEach((reservation) => {
    if (reservation && reservation.listId === listId) {
      result[reservation.wishId] = reservation;
    }
  });
  return result;
}

export function reserveWish(listId: string, wishId: string, name?: string): Reservation {
  const reservation: Reservation = {
    listId,
    wishId,
    name: name?.trim() || undefined,
    reservedAt: new Date().toISOString(),
  };
  const all = loadAllReservations();
  all[reservationKey(listId, wishId)] = reservation;
  window.localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(all));
  return reservation;
}

export function cancelReservation(listId: string, wishId: string): void {
  const all = loadAllReservations();
  delete all[reservationKey(listId, wishId)];
  try {
    window.localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(all));
  } catch {
    // Storage bloqueado: la reserva simplemente no persistió.
  }
}

export function buildFacebookShareUrl(
  list: Wishlist,
  origin?: string,
  isOwner = true,
): string {
  const shareUrl = buildShareUrl(list, origin);
  const quote = buildShareText(list, origin, isOwner);
  return (
    'https://www.facebook.com/sharer/sharer.php' +
    `?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(quote)}`
  );
}
export function formatPrice(price?: number): string | null {
  if (!price) return null;
  return new Intl.NumberFormat('es-MX', {
    style: 'currency', currency: 'MXN', maximumFractionDigits: 0,
  }).format(price);
}
