import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarDays, PartyPopper, Pencil, Trash2 } from 'lucide-react';
import Container from '@components/Container';
import Button from '@components/Button';
import ButtonLink from '@components/ButtonLink';
import DemoNotice from '@components/DemoNotice';
import ShareActions from '@components/wishlist/ShareActions';
import GroupedWishes from '@components/wishlist/GroupedWishes';
import WishlistForm from '@components/wishlist/WishlistForm';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import {
  buildWishlist,
  clearOwnWishlist,
  loadOwnWishlist,
  occasionLabel,
  privacyLabel,
  saveOwnWishlist,
} from '@services/wishlist';
import type { Wishlist, WishlistInput } from '@services/wishlist';
import {
  deleteRemoteWishlist,
  fetchOwnWishlist,
  saveRemoteWishlist,
} from '@services/wishlistRemote';

function formatEventDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Mi lista (requiere sesión). El dueño nunca ve reservas: esta
 * pantalla no consulta reservations y la base de datos tampoco se lo
 * permite (RLS sin políticas de lectura para esa tabla).
 */
export default function MyList() {
  const { configured, user, profile } = useAuth();
  const location = useLocation();
  const justCreated = Boolean(
    (location.state as { justCreated?: boolean } | null)?.justCreated
  );
  const [list, setList] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(
    justCreated ? '¡Tu lista está lista! Compártela con este enlace.' : null
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const found =
          configured && user ? await fetchOwnWishlist(user.id) : loadOwnWishlist();
        if (active) setList(found);
      } catch {
        if (active) {
          setLoadError(
            'No pudimos cargar tu lista. Revisa tu conexión e inténtalo de nuevo.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [configured, user]);

  async function handleEdit(input: WishlistInput) {
    if (!list) return;
    setBusy(true);
    try {
      const updated =
        configured && user
          ? await saveRemoteWishlist(user.id, input, list)
          : buildWishlist(input, list);
      if (!configured) saveOwnWishlist(updated);
      setList(updated);
      setEditing(false);
      setNotice(
        configured
          ? 'Cambios guardados. Tu enlace sigue siendo el mismo y ya muestra la lista actualizada.'
          : 'Cambios guardados. Comparte de nuevo el enlace para que vean la lista actualizada.'
      );
    } catch {
      setNotice(
        'No pudimos guardar los cambios. Revisa tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!list) return;
    setBusy(true);
    try {
      if (configured && user) {
        await deleteRemoteWishlist(user.id, list.id);
      } else {
        clearOwnWishlist();
      }
      setList(null);
      setConfirmingDelete(false);
      setEditing(false);
    } catch {
      setNotice('No pudimos borrar la lista. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <p className="text-navy/70" aria-live="polite">
            Cargando tu lista…
          </p>
        </Container>
      </section>
    );
  }

  if (!list) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <h1 className="text-3xl font-bold text-navy">Todavía no tienes una lista</h1>
          <p className="text-navy/70 mx-auto mt-3 max-w-md">
            {loadError ??
              'Crea tu primera lista de deseos y compártela con quienes te quieren.'}
          </p>
          {!configured && (
            <div className="mx-auto mt-6 max-w-md text-left">
              <DemoNotice />
            </div>
          )}
          <ButtonLink to={ROUTES.create} size="lg" className="mt-8">
            Crear mi lista
          </ButtonLink>
        </Container>
      </section>
    );
  }

  return (
    <section className="bg-cream py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="inline-block rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy">
            Mi lista
          </p>
          <h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            Ilusiones de {list.recipientName}
          </h1>
          <p className="text-navy/70 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              {occasionLabel(list.occasion)}
            </span>
            {list.eventDate && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {formatEventDate(list.eventDate)}
              </span>
            )}
          </p>

          {!configured && (
            <div className="mt-6">
              <DemoNotice />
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

          {editing ? (
            <div className="mt-10">
              <WishlistForm
                initial={list}
                submitLabel={busy ? 'Guardando…' : 'Guardar cambios'}
                onSubmit={(input) => void handleEdit(input)}
                onCancel={() => setEditing(false)}
              />
            </div>
          ) : (
            <>
              <div className="mt-8 rounded-card border border-gray-light bg-white p-6 shadow-card">
                <h2 className="mb-4 text-lg font-bold text-navy">Comparte tu lista</h2>
                <ShareActions list={list} />
                <p className="mt-4 text-sm text-plum/70">
                  Privacidad: <strong>{privacyLabel(list.privacy)}</strong>.
                  {list.privacy === 'friends' &&
                    ' Por ahora funciona como solo con enlace, porque aún no hay contactos.'}
                  {profile?.username && (
                    <>
                      {' '}Tu perfil es{' '}
                      <strong>ahí.com/{profile.username}</strong>
                      {profile.privacy === 'public'
                        ? ' y aparece en Explorar.'
                        : ' (solo se ve en Explorar si lo haces público en tu perfil).'}
                    </>
                  )}{' '}
                  Quien abra el enlace podrá marcar “Yo me encargo” sin crear
                  cuenta. Tú nunca verás qué eligieron: la sorpresa se mantiene.
                </p>
                {(list.eventDate || profile?.birthday) && (
                  <p className="mt-3 rounded-control bg-lavender/10 px-4 py-3 text-sm font-semibold text-navy">
                    Recordatorio:{' '}
                    {list.eventDate &&
                      `tu ocasión es el ${formatEventDate(list.eventDate)}. `}
                    {profile?.birthday &&
                      'Tu cumpleaños está guardado en tu perfil para recordatorios futuros.'}
                  </p>
                )}
              </div>

              <h2 className="mt-12 text-2xl font-extrabold text-navy">
                Tus ilusiones ({list.wishes.length})
              </h2>
              <div className="mt-6">
                <GroupedWishes wishes={list.wishes} />
              </div>

              <div className="mt-12 flex flex-col gap-3 border-t border-gray-light pt-8 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setEditing(true);
                    setNotice(null);
                  }}
                >
                  <Pencil className="h-5 w-5" aria-hidden="true" />
                  Editar lista
                </Button>
                {!confirmingDelete ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    className="hover:bg-wine/10 text-wine"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                    Borrar lista
                  </Button>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <p className="text-sm font-semibold text-wine">
                      ¿Seguro? El enlace dejará de funcionar.
                    </p>
                    <Button
                      type="button"
                      size="md"
                      className="bg-wine text-white"
                      disabled={busy}
                      onClick={() => void handleDelete()}
                    >
                      Sí, borrar
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() => setConfirmingDelete(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
