import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Container from '@components/Container';
import Button from '@components/Button';
import ConfigNotice from '@components/ConfigNotice';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';
import { authErrorMessage } from '@services/auth';

/** Destino del enlace de recuperación que envía Supabase por correo. */
export default function NewPassword() {
  const { configured, loading, user, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmation) {
      setError('Las contraseñas no coinciden. Escríbelas de nuevo.');
      return;
    }
    setSubmitting(true);
    try {
      await updatePassword(password);
      navigate(ROUTES.myList, { replace: true });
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
          <h1 className="text-3xl font-bold text-navy">Nueva contraseña</h1>
          <p className="text-navy/70 mt-3">
            Elige una contraseña nueva para tu cuenta de ahí.com.
          </p>

          {!configured && (
            <div className="mt-6">
              <ConfigNotice />
            </div>
          )}
          {configured && !loading && !user && (
            <p
              role="alert"
              className="bg-wine/10 mt-6 rounded-control px-4 py-3 text-sm font-semibold text-wine"
            >
              Este enlace ya venció o no es válido. Pide uno nuevo desde{' '}
              <Link to={ROUTES.forgotPassword} className="underline underline-offset-4">
                recuperar contraseña
              </Link>
              .
            </p>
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
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-sm font-bold text-navy"
              >
                Contraseña nueva
              </label>
              <input
                id="new-password"
                type="password"
                className="border-navy/20 w-full rounded-control border bg-white px-4 py-3 text-base text-navy focus:border-lavender"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <div>
              <label
                htmlFor="new-password-confirmation"
                className="mb-1.5 block text-sm font-bold text-navy"
              >
                Repite la contraseña
              </label>
              <input
                id="new-password-confirmation"
                type="password"
                className="border-navy/20 w-full rounded-control border bg-white px-4 py-3 text-base text-navy focus:border-lavender"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <Button type="submit" size="lg" disabled={!configured || !user || submitting}>
              {submitting ? 'Guardando…' : 'Guardar contraseña nueva'}
            </Button>
          </form>
        </div>
      </Container>
    </section>
  );
}
