import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Container from '@components/Container';
import Button from '@components/Button';
import DemoNotice from '@components/DemoNotice';
import WishlistForm from '@components/wishlist/WishlistForm';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import { buildWishlist, loadOwnWishlist, saveOwnWishlist } from '@services/wishlist';
import type { Wishlist, WishlistInput } from '@services/wishlist';
import { fetchOwnWishlist, saveRemoteWishlist } from '@services/wishlistRemote';

/**
 * Crear lista. Requiere sesión (ProtectedRoute): la lista queda en el
 * perfil de la persona. En modo demo sin backend se guarda local.
 */
export default function CreateList() {
  const { configured, user, profile } = useAuth();
  const navigate = useNavigate();
  const [existing, setExisting] = useState<Wishlist | null>(null);
  const [checking, setChecking] = useState(true);
  const [pendingInput, setPendingInput] = useState<WishlistInput | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadExisting() {
      try {
        const found =
          configured && user ? await fetchOwnWishlist(user.id) : loadOwnWishlist();
        if (active) setExisting(found);
      } catch {
        if (active) setExisting(null);
      } finally {
        if (active) setChecking(false);
      }
    }
    void loadExisting();
    return () => {
      active = false;
    };
  }, [configured, user]);

  async function save(input: WishlistInput) {
    setSaving(true);
    setSaveError(null);
    try {
      if (configured && user) {
        await saveRemoteWishlist(user.id, input, existing);
      } else {
        saveOwnWishlist(buildWishlist(input));
      }
      navigate(ROUTES.myList, { state: { justCreated: true } });
    } catch {
      setSaveError(
        'No pudimos guardar tu lista. Revisa tu conexión y los datos, e inténtalo de nuevo.'
      );
      setPendingInput(null);
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(input: WishlistInput) {
    setSaveError(null);
    if (existing) {
      setPendingInput(input);
      return;
    }
    void save(input);
  }

  return (
    <section className="bg-cream py-14 sm:py-20">
      <Container size="narrow">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">
          Crea tu lista de ilusiones
        </h1>
        <p className="text-navy/70 mt-3">
          {configured
            ? `Hola${profile?.displayName ? `, ${profile.displayName}` : ''}: tu lista quedará guardada en tu perfil y obtendrás un enlace corto para compartir por WhatsApp.`
            : 'Al terminar obtienes un enlace para compartir por WhatsApp con quienes te quieren.'}
        </p>

        {!configured && (
          <div className="mt-6">
            <DemoNotice />
          </div>
        )}

        {existing && !pendingInput && (
          <p className="mt-6 rounded-control bg-gray-light px-4 py-3 text-sm text-navy">
            Ya tienes una lista guardada.{' '}
            <Link
              to={ROUTES.myList}
              className="font-bold underline decoration-orange decoration-2 underline-offset-4"
            >
              Ver mi lista
            </Link>
            . Si creas una nueva aquí, actualizará la misma lista y su enlace seguirá
            siendo el mismo.
          </p>
        )}

        {saveError && (
          <p
            role="alert"
            className="bg-wine/10 mt-6 rounded-control px-4 py-3 text-sm font-semibold text-wine"
          >
            {saveError}
          </p>
        )}

        {checking ? (
          <p className="text-navy/70 mt-10" aria-live="polite">
            Cargando…
          </p>
        ) : pendingInput ? (
          <div className="mt-8 rounded-card border border-gray-light bg-white p-6 shadow-card">
            <h2 className="text-xl font-bold text-navy">¿Actualizar tu lista actual?</h2>
            <p className="text-navy/70 mt-2 text-sm">
              Tu lista guardada de {existing?.recipientName} se actualizará con estos
              deseos. El enlace que ya compartiste seguirá funcionando y mostrará la lista
              nueva.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="sm:flex-1"
                disabled={saving}
                onClick={() => void save(pendingInput)}
              >
                {saving ? 'Guardando…' : 'Sí, actualizar mi lista'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setPendingInput(null)}
              >
                Mejor no
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-10">
            <WishlistForm submitLabel="Crear mi lista" onSubmit={handleSubmit} />
          </div>
        )}
      </Container>
    </section>
  );
}
