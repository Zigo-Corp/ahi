import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cake } from 'lucide-react';
import Container from '@components/Container';
import ButtonLink from '@components/ButtonLink';
import DemoNotice from '@components/DemoNotice';
import { useAuth } from '@hooks/useAuth';
import { ROUTES, publicProfilePath } from '@constants/routes';
import { fetchPublicProfiles } from '@services/wishlistRemote';
import type { PublicProfileCard } from '@services/wishlistRemote';

function birthdayLabel(monthDay: string | null): string | null {
  if (!monthDay) return null;
  const [month, day] = monthDay.split('-').map(Number);
  if (!month || !day) return null;
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' })
    .format(new Date(2000, month - 1, day));
}

/** Explorar: solo perfiles públicos. Nunca correos. */
export default function Explore() {
  const { configured } = useAuth();
  const [profiles, setProfiles] = useState<PublicProfileCard[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    fetchPublicProfiles()
      .then((rows) => { if (active) setProfiles(rows); })
      .catch(() => {
        if (active) setError('No pudimos cargar los perfiles públicos.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [configured]);

  return (
    <section className="bg-cream py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-black text-navy sm:text-4xl">Explorar</h1>
          <p className="mt-3 text-plum/70">
            Perfiles públicos de ahí.com. Si alguien te compartió su enlace
            privado, ábrelo directamente: no aparece aquí.
          </p>

          {!configured && (
            <div className="mt-6 flex flex-col gap-4">
              <DemoNotice />
              <p className="text-sm text-plum/70">
                Explorar mostrará perfiles públicos cuando Supabase esté
                conectado y las personas hagan público su perfil.
              </p>
            </div>
          )}
          {loading && <p aria-live="polite" className="mt-8 text-plum/70">Cargando perfiles…</p>}
          {error && <p role="alert" className="mt-8 rounded-control bg-wine/10 px-4 py-3 text-sm font-semibold text-wine">{error}</p>}
          {configured && !loading && !error && profiles.length === 0 && (
            <div className="mt-8 rounded-card border border-gray-light bg-white p-6 text-center shadow-card">
              <p className="font-bold text-navy">Todavía no hay perfiles públicos.</p>
              <p className="mt-2 text-sm text-plum/70">
                Sé la primera persona: crea tu cuenta y haz público tu perfil.
              </p>
              <ButtonLink to={ROUTES.register} size="lg" className="mt-5">
                Crear mi cuenta
              </ButtonLink>
            </div>
          )}

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {profiles.map((p) => (
              <Link
                key={p.username}
                to={publicProfilePath(p.username)}
                className="rounded-card border border-gray-light bg-white p-6 shadow-card transition hover:shadow-premium"
              >
                <div className="flex items-center gap-4">
                  {p.avatarUrl ? (
                    <img src={p.avatarUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender text-xl font-black text-white">
                      {(p.displayName || '?').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div>
                    <p className="text-lg font-extrabold text-navy">{p.displayName}</p>
                    <p className="text-sm font-bold text-lavender">ahí.com/{p.username}</p>
                  </div>
                </div>
                {p.bio && <p className="mt-3 text-sm text-plum/70">{p.bio}</p>}
                {p.interests && (
                  <p className="mt-2 text-xs font-bold text-plum/60">{p.interests}</p>
                )}
                {birthdayLabel(p.birthdayMonthDay) && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                    <Cake className="h-4 w-4 text-orange" aria-hidden="true" />
                    Cumple el {birthdayLabel(p.birthdayMonthDay)}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
