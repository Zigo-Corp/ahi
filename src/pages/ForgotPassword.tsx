import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Container from '@components/Container';
import Button from '@components/Button';
import ConfigNotice from '@components/ConfigNotice';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import { authErrorMessage } from '@services/auth';

export default function ForgotPassword() {
  const { configured, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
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
          <h1 className="text-3xl font-bold text-navy">Recuperar contraseña</h1>
          <p className="text-navy/70 mt-3">
            Escribe tu correo y te enviaremos un enlace para crear una contraseña nueva.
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
          {sent ? (
            <p
              aria-live="polite"
              className="bg-success/10 mt-6 rounded-control px-4 py-3 text-sm font-semibold text-navy"
            >
              Si ese correo tiene cuenta, ya va en camino el enlace de recuperación.
              Revisa también la carpeta de spam.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-sm font-bold text-navy"
                >
                  Correo electrónico
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  className="border-navy/20 w-full rounded-control border bg-white px-4 py-3 text-base text-navy placeholder:text-gray-institutional focus:border-lavender"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  autoComplete="email"
                  required
                />
              </div>
              <Button type="submit" size="lg" disabled={!configured || submitting}>
                {submitting ? 'Enviando…' : 'Enviar enlace de recuperación'}
              </Button>
            </form>
          )}

          <p className="text-navy/70 mt-6 text-center text-sm">
            <Link
              to={ROUTES.login}
              className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4"
            >
              Volver a ingresar
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
