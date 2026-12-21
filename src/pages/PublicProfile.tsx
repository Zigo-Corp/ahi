import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Cake, CheckCircle2, Lock } from 'lucide-react';
import Container from '@components/Container';
import Button from '@components/Button';
import ButtonLink from '@components/ButtonLink';
import GroupedWishes from '@components/wishlist/GroupedWishes';
import { useAuth } from '@hooks/useAuth';
import { isDeviceOwnerOf } from '@services/deviceOwner';
import { ROUTES } from '@constants/routes';
import { BRAND_COPY } from '@constants/copy';
import {
  cancelRemoteReservation,
  fetchPublicProfile,
  loadMyGuestReservations,
  reserveRemoteWish,
} from '@services/wishlistRemote';
import type { GuestWish, PublicProfile as PublicProfileData } from '@services/wishlistRemote';

interface ProfileWish extends GuestWish { mine: boolean }

/** Perfil público ahí.com/usuario (solo si la persona lo hizo público). */
export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();
  const { configured, user, profile: ownProfile } = useAuth();
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [wishes, setWishes] = useState<ProfileWish[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        if (!configured || !username) { setProfile(null); return; }
        const found = await fetchPublicProfile(username);
        if (!active) return;
        setProfile(found);
        const mine = loadMyGuestReservations();
        const deviceOwner = Boolean(
          found &&
            isDeviceOwnerOf({ username: found.username, ownerId: found.ownerId })
        );
        setWishes((found?.wishlist?.wishes ?? []).map((w) => ({
          ...w,
          reserved: deviceOwner ? false : w.reserved,
          mine: deviceOwner ? false : mine.has(w.id),
        })));
      } catch {
        if (active) setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [configured, username]);

  async function handleReserve(wish: ProfileWish) {
    setBusyId(wish.id); setNotice(null);
    try {
      const status = await reserveRemoteWish(wish.id);
      if (status === 'reserved' || status === 'already_yours') {
        setWishes((c) => c.map((w) => w.id === wish.id ? { ...w, reserved: true, mine: true } : w));
        setNotice(`Listo: te encargas de “${wish.title}”. ${profile?.displayName} no se enterará.`);
      } else if (status === 'already_reserved') {
        setWishes((c) => c.map((w) => w.id === wish.id ? { ...w, reserved: true } : w));
        setNotice('Alguien más ya se encargó de esa ilusión. Elige otra.');
      } else if (status === 'owner_cannot_reserve') {
        setNotice('Este es tu propio perfil: comparte tu enlace con quienes te quieren.');
      } else {
        setNotice('No pudimos completar la reserva. Inténtalo de nuevo.');
      }
    } catch {
      setNotice('No pudimos completar la reserva. Revisa tu conexión.');
    } finally { setBusyId(null); }
  }

  async function handleCancel(wish: ProfileWish) {
    setBusyId(wish.id); setNotice(null);
    try {
      if (await cancelRemoteReservation(wish.id)) {
        setWishes((c) => c.map((w) => w.id === wish.id ? { ...w, reserved: false, mine: false } : w));
        setNotice('Ya no te encargas de esa ilusión.');
      }
    } catch {
      setNotice('No pudimos cancelar desde este dispositivo.');
    } finally { setBusyId(null); }
  }

  if (loading) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <p aria-live="polite" className="text-plum/70">Abriendo el perfil…</p>
        </Container>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <h1 className="text-3xl font-black text-navy">Este perfil no está aquí</h1>
          <p className="mx-auto mt-3 max-w-md text-plum/70">
            Puede no existir o no ser público. Si te compartieron un enlace
            privado de lista, ábrelo directamente.
          </p>
          <ButtonLink to={ROUTES.explore} size="lg" className="mt-8">Explorar perfiles</ButtonLink>
        </Container>
      </section>
    );
  }

  // El dueño nunca ve estado de reserva ni botón en su propio
  // perfil: logueado, y también sin sesión en su dispositivo.
  const isLoggedOwner = Boolean(
    user &&
      ((profile.ownerId && user.id === profile.ownerId) ||
        (profile.wishlist?.ownerId && user.id === profile.wishlist.ownerId) ||
        (ownProfile?.username &&
          ownProfile.username.toLowerCase() === profile.username.toLowerCase()))
  );
  const isDeviceOwner =
    !user &&
    isDeviceOwnerOf({ username: profile.username, ownerId: profile.ownerId });
  const isOwner = isLoggedOwner || isDeviceOwner;

  const birthday = profile.birthdayMonthDay
    ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' }).format(
        new Date(2000, Number(profile.birthdayMonthDay.split('-')[0]) - 1,
          Number(profile.birthdayMonthDay.split('-')[1])))
    : null;

  return (
    <section className="bg-cream py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <div className="rounded-card border border-gray-light bg-white p-6 shadow-card sm:p-8">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={`Foto de ${profile.displayName}`}
                  className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-full bg-lavender text-3xl font-black text-white">
                  {(profile.displayName || '?').charAt(0).toUpperCase()}
                </span>
              )}
              <div>
                <h1 className="text-3xl font-black text-navy">{profile.displayName}</h1>
                <p className="font-bold text-lavender">ahí.com/{profile.username}</p>
                {birthday && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                    <Cake className="h-4 w-4 text-orange" aria-hidden="true" />
                    Cumple el {birthday}
                  </p>
                )}
              </div>
            </div>
            {profile.bio && <p className="mt-5 text-plum/80">{profile.bio}</p>}
            {profile.interests && (
              <p className="mt-2 text-sm font-bold text-plum/60">{profile.interests}</p>
            )}
            <p className="mt-4 text-sm italic text-plum/60">“{BRAND_COPY.profilePhrase}”</p>
          </div>

          {isOwner && (
            <p
              aria-live="polite"
              className="mt-6 rounded-control bg-lavender/10 px-4 py-3 text-sm font-semibold text-navy"
            >
              {isDeviceOwner
                ? 'Este es tu perfil en tu dispositivo: para no arruinar la sorpresa no ves qué ya se encargaron. Inicia sesión para administrarlo.'
                : 'Estás viendo tu lista como dueño: tus invitados sí ven qué ya se encargaron, tú no, para no arruinar la sorpresa.'}
            </p>
          )}

          {notice && (
            <p aria-live="polite" className="mt-6 rounded-control bg-success/10 px-4 py-3 text-sm font-semibold text-navy">
              {notice}
            </p>
          )}

          {wishes.length > 0 ? (
            <div className="mt-10">
              <GroupedWishes
                wishes={wishes}
                renderAction={(wish) =>
                  isOwner ? null : wish.mine ? (
                    <div className="flex flex-col gap-2">
                      <p className="inline-flex items-center gap-1.5 font-extrabold text-navy">
                        <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                        Tú te encargas
                      </p>
                      <Button type="button" variant="outline" size="sm" className="self-start"
                        disabled={busyId === wish.id} onClick={() => void handleCancel(wish)}>
                        Ya no me encargo
                      </Button>
                    </div>
                  ) : wish.reserved ? (
                    <p className="inline-flex items-center gap-1.5 font-extrabold text-plum/60">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      Ya se encargaron
                    </p>
                  ) : (
                    <Button type="button" className="w-full" disabled={busyId === wish.id}
                      onClick={() => void handleReserve(wish)}>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      {busyId === wish.id ? 'Guardando…' : 'Yo me encargo'}
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <p className="mt-10 rounded-card border border-gray-light bg-white p-6 text-center font-semibold text-navy shadow-card">
              Este perfil aún no comparte una lista pública.
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
