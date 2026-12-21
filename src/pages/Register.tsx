import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Container from '@components/Container';
import Button from '@components/Button';
import LegalNotice from '@components/LegalNotice';
import ConfigNotice from '@components/ConfigNotice';
import Modal from '@components/Modal';
import { Isotipo } from '@components/BrandLogo';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import { authErrorMessage, isUsernameAvailable, normalizeUsername, usernameError } from '@services/auth';

const inputClasses =
  'w-full rounded-control border border-navy/20 bg-white px-4 py-3 text-base text-navy placeholder:text-gray-institutional focus:border-lavender';
const labelClasses = 'mb-1.5 block text-sm font-bold text-navy';

export default function Register() {
  const { configured, user, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? ROUTES.create;

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (configured && user) return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!displayName.trim()) {
      setError('Escribe tu nombre: así te reconocerán en tu lista.');
      return;
    }
    const userError = usernameError(username);
    if (userError) { setError(userError); return; }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setSubmitting(true);
    try {
      if (configured && !(await isUsernameAvailable(username))) {
        setError('Ese usuario ya está en uso. Elige otro nombre de usuario.');
        return;
      }
      const { needsEmailConfirmation } = await signUp(
        displayName.trim(),
        normalizeUsername(username),
        email.trim(),
        password
      );
      if (needsEmailConfirmation) {
        setNotice(
          '¡Cuenta creada! Te enviamos un correo para confirmar tu cuenta. Toca el enlace y luego ingresa aquí.'
        );
        setShowNoticeModal(true);
      } else {
        navigate(from, { replace: true });
      }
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
          <h1 className="text-3xl font-bold text-navy">Crea tu cuenta</h1>
          <p className="text-navy/70 mt-3">
            Tu perfil guarda tus ilusiones para que las compartas y las edites cuando
            quieras. Tu enlace será ahí.com/tu-usuario. Quien te regale no necesita cuenta.
          </p>

          {!configured && (
            <div className="mt-6">
              <ConfigNotice />
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="bg-wine/10 mt-6 rounded-control px-4 py-3 text-sm font-semibold text-wine"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              aria-live="polite"
              className="bg-success/10 mt-6 rounded-control px-4 py-3 text-sm font-semibold text-navy"
            >
              {notice}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
            <div>
              <label htmlFor="register-name" className={labelClasses}>
                Tu nombre
              </label>
              <input
                id="register-name"
                className={inputClasses}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ej. Rubén"
                autoComplete="name"
                maxLength={80}
                required
              />
            </div>
            <div>
              <label htmlFor="register-username" className={labelClasses}>
                Tu usuario
              </label>
              <div className="flex items-center gap-1">
                <span className="font-bold text-plum/60">ahí.com/</span>
                <input
                  id="register-username"
                  className={inputClasses}
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="ej. ruben"
                  autoComplete="username"
                  maxLength={30}
                  required
                  aria-describedby="register-username-hint"
                />
              </div>
              <p id="register-username-hint" className="mt-1.5 text-sm text-plum/70">
                Solo minúsculas, números, punto o guión bajo. Es único y será tu enlace.
              </p>
            </div>
            <div>
              <label htmlFor="register-email" className={labelClasses}>
                Correo electrónico
              </label>
              <input
                id="register-email"
                type="email"
                className={inputClasses}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                autoComplete="email"
                required
              />
            </div>
            <div>
              <label htmlFor="register-password" className={labelClasses}>
                Contraseña
              </label>
              <input
                id="register-password"
                type="password"
                className={inputClasses}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Al menos 8 caracteres"
                autoComplete="new-password"
                minLength={8}
                required
                aria-describedby="register-password-hint"
              />
              <p id="register-password-hint" className="text-navy/70 mt-1.5 text-sm">
                Usa una contraseña que no uses en otros sitios.
              </p>
            </div>
            <Button type="submit" size="lg" disabled={!configured || submitting}>
              {submitting ? 'Creando tu cuenta…' : 'Crear mi cuenta'}
            </Button>
            <LegalNotice />
          </form>

          <p className="text-navy/70 mt-6 text-center text-sm">
            ¿Ya tienes cuenta?{' '}
            <Link
              to={ROUTES.login}
              state={{ from }}
              className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4"
            >
              Ingresar
            </Link>
          </p>
        </div>
      </Container>

      <Modal open={showNoticeModal} onClose={() => setShowNoticeModal(false)}>
        <div className="flex flex-col items-center gap-4">
          <Isotipo className="h-16 w-16" />
          <h2 className="text-2xl font-black text-navy">¡Cuenta creada!</h2>
          <p className="text-navy/80">
            Te enviamos un correo para confirmar tu cuenta. Toca el enlace
            de ese correo y luego ingresa aquí con tu contraseña.
          </p>
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => setShowNoticeModal(false)}
          >
            Entendido
          </Button>
        </div>
      </Modal>
    </section>
  );
}
