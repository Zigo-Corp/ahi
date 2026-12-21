import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Lock, PartyPopper } from 'lucide-react';
import Container from '@components/Container';
import Button from '@components/Button';
import ButtonLink from '@components/ButtonLink';
import GroupedWishes from '@components/wishlist/GroupedWishes';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import {
  cancelReservation,
  decodeWishlist,
  loadOwnWishlist,
  loadReservationsForList,
  occasionLabel,
  reserveWish,
} from '@services/wishlist';
import type { Occasion, Wish } from '@services/wishlist';
import { isDeviceOwnerOf } from '@services/deviceOwner';
import {
  cancelRemoteReservation,
  fetchGuestWishlist,
  loadMyGuestReservations,
  reserveRemoteWish,
} from '@services/wishlistRemote';

interface SharedWish extends Wish {
  /** Reservado por alguien (solo se sabe el sí/no, nunca quién). */
  reserved: boolean;
  /** Reservado desde este dispositivo por la persona que está viendo. */
  mine: boolean;
}

interface SharedView {
  listId: string;
  ownerId?: string;
  ownerUsername?: string | null;
  recipientName: string;
  occasion: Occasion;
  eventDate?: string;
  wishes: SharedWish[];
  mode: 'remote' | 'demo';
}

function formatEventDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{2,59}$/;

/**
 * Vista invitada pública: quien recibe el enlace elige un deseo y lo
 * reserva en secreto, sin crear cuenta.
 *
 * Con Supabase: /l/:slug lee vía RPC guest_wishlist (deseos con
 * reserved sí/no) y reserva vía RPC reserve_wish. El dueño nunca
 * puede ver las reservas (RLS sin lectura directa de reservations).
 * En demo sin backend: la lista viaja codificada en el enlace y la
 * reserva se guarda solo en este dispositivo.
 */
export default function SharedList() {
  const { slug } = useParams<{ slug: string }>();
  const { configured, user } = useAuth();
  const isRemoteSlug = Boolean(configured && slug && SLUG_PATTERN.test(slug));

  const demoList = useMemo(
    () => (!isRemoteSlug && slug ? decodeWishlist(slug) : null),
    [isRemoteSlug, slug]
  );

  const [view, setView] = useState<SharedView | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestName, setGuestName] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [busyWishId, setBusyWishId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        if (isRemoteSlug && slug) {
          const guest = await fetchGuestWishlist(slug);
          if (!active) return;
          if (!guest) {
            setView(null);
            return;
          }
          const mine = loadMyGuestReservations();
          const deviceOwner = isDeviceOwnerOf({
            username: guest.ownerUsername,
            ownerId: guest.ownerId,
          });
          setView({
            listId: guest.id,
            ownerId: guest.ownerId,
            ownerUsername: guest.ownerUsername,
            recipientName: guest.recipientName,
            occasion: guest.occasion,
            eventDate: guest.eventDate,
            mode: 'remote',
            // En el dispositivo del dueño ni siquiera guardamos el
            // estado: no debe filtrarse por pantalla ni por datos.
            wishes: guest.wishes.map((wish) => ({
              ...wish,
              reserved: deviceOwner ? false : wish.reserved,
              mine: deviceOwner ? false : mine.has(wish.id),
            })),
          });
        } else if (demoList) {
          const reservations = loadReservationsForList(demoList.id);
          if (!active) return;
          setView({
            listId: demoList.id,
            recipientName: demoList.recipientName,
            occasion: demoList.occasion,
            eventDate: demoList.eventDate,
            mode: 'demo',
            wishes: demoList.wishes.map((wish) => ({
              ...wish,
              reserved: Boolean(reservations[wish.id]),
              mine: Boolean(reservations[wish.id]),
            })),
          });
        } else {
          setView(null);
        }
      } catch {
        if (active) setView(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [isRemoteSlug, slug, demoList]);

  if (loading) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <p className="text-navy/70" aria-live="polite">
            Abriendo la lista…
          </p>
        </Container>
      </section>
    );
  }

  if (!view) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <h1 className="text-3xl font-bold text-navy">Este enlace no se pudo abrir</h1>
          <p className="text-navy/70 mx-auto mt-3 max-w-md">
            Puede estar incompleto, haber vencido o la lista ya no existe. Pídele a la
            persona que te lo compartió que te lo envíe de nuevo.
          </p>
          <ButtonLink to={ROUTES.home} size="lg" className="mt-8">
            Ir al inicio
          </ButtonLink>
        </Container>
      </section>
    );
  }

  // El dueño nunca ve estado de reserva ni botón: no arruinar la
  // sorpresa. Vale logueado y también sin sesión en su dispositivo.
  const isLoggedOwner =
    view.mode === 'remote'
      ? Boolean(user && view.ownerId && user.id === view.ownerId)
      : loadOwnWishlist()?.id === view.listId;
  const isDeviceOwner =
    view.mode === 'remote' &&
    !user &&
    isDeviceOwnerOf({ username: view.ownerUsername, ownerId: view.ownerId });
  const isOwner = isLoggedOwner || isDeviceOwner;

  async function handleReserve(wish: SharedWish) {
    if (!view) return;
    setBusyWishId(wish.id);
    setNotice(null);
    try {
      if (view.mode === 'remote') {
        const status = await reserveRemoteWish(wish.id, guestName);
        if (status === 'reserved' || status === 'already_yours') {
          setView((current) =>
            current
              ? {
                  ...current,
                  wishes: current.wishes.map((item) =>
                    item.id === wish.id ? { ...item, reserved: true, mine: true } : item
                  ),
                }
              : current
          );
          setNotice(
            `Listo: te encargas de “${wish.title}”. ${view.recipientName} no se enterará.`
          );
        } else if (status === 'already_reserved') {
          setView((current) =>
            current
              ? {
                  ...current,
                  wishes: current.wishes.map((item) =>
                    item.id === wish.id ? { ...item, reserved: true } : item
                  ),
                }
              : current
          );
          setNotice(
            'Alguien más ya se encargó de esa ilusión. Elige otra para no repetir el regalo.'
          );
        } else if (status === 'owner_cannot_reserve') {
          setNotice(
            'Esta es tu propia lista: no puedes encargarte de tus ilusiones. Comparte el enlace con quienes te quieren.'
          );
        } else {
          setNotice('No pudimos completar la reserva. Inténtalo de nuevo.');
        }
      } else {
        reserveWish(view.listId, wish.id, guestName);
        setView((current) =>
          current
            ? {
                ...current,
                wishes: current.wishes.map((item) =>
                  item.id === wish.id ? { ...item, reserved: true, mine: true } : item
                ),
              }
            : current
        );
        setNotice(
          `Listo: te encargas de “${wish.title}”. ${view.recipientName} no se enterará.`
        );
      }
    } catch {
      setNotice(
        'No pudimos completar la reserva. Revisa tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setBusyWishId(null);
    }
  }

  async function handleCancel(wish: SharedWish) {
    if (!view) return;
    setBusyWishId(wish.id);
    setNotice(null);
    try {
      const cancelled =
        view.mode === 'remote'
          ? await cancelRemoteReservation(wish.id)
          : (cancelReservation(view.listId, wish.id), true);
      if (cancelled) {
        setView((current) =>
          current
            ? {
                ...current,
                wishes: current.wishes.map((item) =>
                  item.id === wish.id ? { ...item, reserved: false, mine: false } : item
                ),
              }
            : current
        );
        setNotice('Ya no te encargas de esa ilusión. Puedes elegir otra.');
      } else {
        setNotice('No pudimos cancelar desde este dispositivo. La reserva sigue activa.');
      }
    } catch {
      setNotice(
        'No pudimos cancelar la reserva. Revisa tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setBusyWishId(null);
    }
  }

  return (
    <section className="bg-cream py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="inline-block rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy">
            Lista de ilusiones
          </p>
          <h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            Lo que {view.recipientName} desea recibir
          </h1>
          <p className="text-navy/70 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              {occasionLabel(view.occasion)}
            </span>
            {view.eventDate && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {formatEventDate(view.eventDate)}
              </span>
            )}
          </p>
          {isOwner ? (
            <p
              aria-live="polite"
              className="mt-4 rounded-control bg-lavender/10 px-4 py-3 text-sm font-semibold text-navy"
            >
              {isDeviceOwner
                ? 'Esta es tu lista en tu dispositivo: para no arruinar la sorpresa no ves qué ya se encargaron. Inicia sesión para administrarla.'
                : 'Estás viendo tu lista como dueño: tus invitados sí ven qué ya se encargaron, tú no, para no arruinar la sorpresa.'}
            </p>
          ) : (
            <p className="text-navy/70 mt-4">
              Elige una ilusión y marca “Yo me encargo”: {view.recipientName} no sabrá
              qué elegiste ni quién lo eligió. Tú compras el regalo donde prefieras,
              sin crear cuenta.
            </p>
          )}

          {!isOwner && (
          <div className="mt-8 max-w-sm">
            <label
              htmlFor="guest-name"
              className="mb-1.5 block text-sm font-bold text-navy"
            >
              Tu nombre{' '}
              <span className="text-navy/60 font-semibold">
                (opcional, nunca lo verá {view.recipientName})
              </span>
            </label>
            <input
              id="guest-name"
              className="border-navy/20 w-full rounded-control border bg-white px-4 py-3 text-base text-navy placeholder:text-gray-institutional focus:border-lavender"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Ej. Tía Rosa"
              autoComplete="name"
              maxLength={60}
            />
          </div>
          )}

          {notice && (
            <p
              aria-live="polite"
              className="bg-success/10 mt-6 rounded-control px-4 py-3 text-sm font-semibold text-navy"
            >
              {notice}
            </p>
          )}

          <div className="mt-10">
            <GroupedWishes
              wishes={view.wishes}
              renderAction={(wish) =>
                isOwner ? null : wish.mine ? (
                  <div className="flex flex-col gap-2">
                    <p className="inline-flex items-center gap-1.5 font-extrabold text-navy">
                      <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                      Tú te encargas
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="self-start"
                      disabled={busyWishId === wish.id}
                      onClick={() => void handleCancel(wish)}
                    >
                      Ya no me encargo
                    </Button>
                  </div>
                ) : wish.reserved ? (
                  <p className="inline-flex items-center gap-1.5 font-extrabold text-plum/60">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    Ya se encargaron
                  </p>
                ) : (
                  <Button
                    type="button"
                    className="w-full"
                    disabled={busyWishId === wish.id}
                    onClick={() => void handleReserve(wish)}
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    {busyWishId === wish.id ? 'Guardando…' : 'Yo me encargo'}
                  </Button>
                )
              }
            />
          </div>

          {view.mode === 'demo' && (
            <p className="mt-10 rounded-control bg-gray-light px-4 py-3 text-sm text-navy">
              En esta primera versión demo, tu reserva queda guardada en este dispositivo
              como recordatorio de tu elección.
            </p>
          )}

          <div className="mt-12 rounded-card bg-navy p-8 text-center">
            <h2 className="text-2xl font-bold text-white">¿Y tú, ya hiciste tu lista?</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-institutional">
              Crea tu cuenta y tu lista en menos de un minuto, y deja que quienes te
              quieren acierten siempre.
            </p>
            <ButtonLink to={ROUTES.create} size="lg" className="mt-6">
              Crear mi lista
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
