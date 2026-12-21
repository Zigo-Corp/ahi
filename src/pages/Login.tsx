import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Container from '@components/Container';
import Button from '@components/Button';
import LegalNotice from '@components/LegalNotice';
import ConfigNotice from '@components/ConfigNotice';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import { authErrorMessage } from '@services/auth';

const inputClasses =
  'w-full rounded-control border border-navy/20 bg-white px-4 py-3 text-base text-navy placeholder:text-gray-institutional focus:border-lavender';
const labelClasses = 'mb-1.5 block text-sm font-bold text-navy';

export default function Login() {
  const { configured, user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? ROUTES.myList;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (configured && user) return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate(from, { replace: true });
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
          <h1 className="text-3xl font-bold text-navy">Ingresar</h1>
          <p className="text-navy/70 mt-3">
            Entra a tu perfil para crear o editar tu lista de deseos.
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

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
            <div>
              <label htmlFor="login-email" className={labelClasses}>
                Correo electrónico
              </label>
              <input
                id="login-email"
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
              <label htmlFor="login-password" className={labelClasses}>
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                className={inputClasses}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" size="lg" disabled={!configured || submitting}>
              {submitting ? 'Ingresando…' : 'Ingresar'}
            </Button>
            <LegalNotice />
          </form>

          <p className="text-navy/70 mt-6 text-center text-sm">
            <Link
              to={ROUTES.forgotPassword}
              className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4"
            >
              Olvidé mi contraseña
            </Link>
          </p>
          <p className="text-navy/70 mt-3 text-center text-sm">
            ¿Todavía no tienes cuenta?{' '}
            <Link
              to={ROUTES.register}
              state={{ from }}
              className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4"
            >
              Crear cuenta
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
