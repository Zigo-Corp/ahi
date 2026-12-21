import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Container from '@components/Container';
import Button from '@components/Button';
import ButtonLink from '@components/ButtonLink';
import ConfigNotice from '@components/ConfigNotice';
import { useAuth } from '@hooks/useAuth';
import { ROUTES, publicProfilePath } from '@constants/routes';
import { BRAND_COPY } from '@constants/copy';
import {
  authErrorMessage,
  isUsernameAvailable,
  normalizeUsername,
  usernameError,
} from '@services/auth';
import { PRIVACY_LEVELS, isValidHttpUrl } from '@services/wishlist';
import type { Privacy } from '@services/wishlist';

const inputClasses =
  'w-full rounded-control border border-navy/20 bg-white px-4 py-3 text-base text-navy placeholder:text-gray-institutional focus:border-lavender';
const labelClasses = 'mb-1.5 block text-sm font-extrabold text-navy';

export default function Profile() {
  const { configured, user, profile, updateProfile } = useAuth();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');
  const [birthday, setBirthday] = useState('');
  const [interests, setInterests] = useState('');
  const [privacy, setPrivacy] = useState<Privacy>('link');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username);
      setDisplayName(profile.displayName);
      setAvatarUrl(profile.avatarUrl ?? '');
      setBio(profile.bio);
      setBirthday(profile.birthday ?? '');
      setInterests(profile.interests);
      setPrivacy(profile.privacy);
    }
  }, [profile]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!displayName.trim()) {
      setError('Tu nombre no puede quedar vacío.');
      return;
    }
    const userError = usernameError(username);
    if (userError) { setError(userError); return; }
    if (avatarUrl.trim() && !isValidHttpUrl(avatarUrl.trim())) {
      setError('La foto debe ser un enlace válido que empiece con https://.');
      return;
    }
    setSubmitting(true);
    try {
      if (
        profile &&
        normalizeUsername(username) !== profile.username &&
        !(await isUsernameAvailable(username))
      ) {
        setError('Ese usuario ya está en uso. Elige otro nombre de usuario.');
        return;
      }
      await updateProfile({
        username: normalizeUsername(username),
        displayName: displayName.trim(),
        avatarUrl: avatarUrl.trim() || null,
        bio: bio.trim(),
        birthday: birthday || null,
        interests: interests.trim(),
        privacy,
      });
      setNotice('Perfil actualizado.');
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-cream py-14 sm:py-20">
      <Container size="narrow">
        <div className="mx-auto max-w-md">
          <h1 className="text-3xl font-black text-navy">Mi perfil</h1>
          <p className="mt-3 text-plum/70">
            Este es tu perfil en ahí.com. Tu correo nunca se comparte.
          </p>
          <p className="mt-2 text-sm italic text-plum/60">
            “{BRAND_COPY.profilePhrase}”
          </p>

          {!configured && (
            <div className="mt-6 flex flex-col gap-4">
              <ConfigNotice />
              <p className="text-sm text-plum/70">
                Mientras tanto puedes probar el flujo en modo demo:
              </p>
              <ButtonLink to={ROUTES.create} size="lg">
                Crear mi lista (demo)
              </ButtonLink>
            </div>
          )}

          {configured && user && (
            <>
              <div className="mt-8 flex items-center gap-4">
                {profile?.avatarUrl && isValidHttpUrl(profile.avatarUrl) ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`Foto de perfil de ${profile.displayName}`}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender text-2xl font-black text-white">
                    {(profile?.displayName || '?').charAt(0).toUpperCase()}
                  </span>
                )}
                <div>
                  <p className="text-lg font-extrabold text-navy">
                    {profile?.displayName ?? 'Mi perfil'}
                  </p>
                  {profile?.username && (
                    <p className="text-sm font-bold text-lavender">
                      ahí.com/{profile.username}
                    </p>
                  )}
                  <p className="text-sm text-plum/60">{user.email}</p>
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-6 rounded-control bg-wine/10 px-4 py-3 text-sm font-semibold text-wine">
                  {error}
                </p>
              )}
              {notice && (
                <p aria-live="polite" className="mt-6 rounded-control bg-success/10 px-4 py-3 text-sm font-semibold text-navy">
                  {notice}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
                <div>
                  <label htmlFor="profile-name" className={labelClasses}>Tu nombre</label>
                  <input id="profile-name" className={inputClasses} value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="name" maxLength={80} required />
                </div>
                <div>
                  <label htmlFor="profile-username" className={labelClasses}>Tu usuario</label>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-plum/60">ahí.com/</span>
                    <input id="profile-username" className={inputClasses} value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase())}
                      autoComplete="username" maxLength={30} required />
                  </div>
                </div>
                <div>
                  <label htmlFor="profile-bio" className={labelClasses}>
                    Biografía <span className="font-semibold text-plum/60">(opcional)</span>
                  </label>
                  <textarea id="profile-bio" className={inputClasses} value={bio}
                    onChange={(e) => setBio(e.target.value)} maxLength={300} rows={3}
                    placeholder="Cuéntales un poco de ti" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-birthday" className={labelClasses}>
                      Cumpleaños <span className="font-semibold text-plum/60">(opcional)</span>
                    </label>
                    <input id="profile-birthday" type="date" className={inputClasses}
                      value={birthday} onChange={(e) => setBirthday(e.target.value)} />
                    <p className="mt-1.5 text-xs text-plum/60">
                      En público solo se muestra día y mes, nunca el año.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="profile-privacy" className={labelClasses}>Privacidad</label>
                    <select id="profile-privacy" className={inputClasses} value={privacy}
                      onChange={(e) => setPrivacy(e.target.value as Privacy)}
                      aria-describedby="profile-privacy-hint">
                      {PRIVACY_LEVELS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <p id="profile-privacy-hint" className="mt-1.5 text-xs text-plum/60">
                      {PRIVACY_LEVELS.find((o) => o.value === privacy)?.hint}
                    </p>
                  </div>
                </div>
                <div>
                  <label htmlFor="profile-interests" className={labelClasses}>
                    Intereses <span className="font-semibold text-plum/60">(opcional)</span>
                  </label>
                  <input id="profile-interests" className={inputClasses} value={interests}
                    onChange={(e) => setInterests(e.target.value)} maxLength={200}
                    placeholder="Ej. cocina, viajes, música" />
                </div>
                <div>
                  <label htmlFor="profile-avatar" className={labelClasses}>
                    Enlace a tu foto <span className="font-semibold text-plum/60">(opcional)</span>
                  </label>
                  <input id="profile-avatar" type="url" inputMode="url" className={inputClasses}
                    value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://…" />
                </div>
                <Button type="submit" size="lg" disabled={submitting}>
                  {submitting ? 'Guardando…' : 'Guardar cambios'}
                </Button>
              </form>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to={ROUTES.myList} variant="outline" size="lg">Mi lista</ButtonLink>
                {profile?.username && profile.privacy === 'public' && (
                  <ButtonLink to={publicProfilePath(profile.username)} variant="outline" size="lg">
                    Ver mi perfil público
                  </ButtonLink>
                )}
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
