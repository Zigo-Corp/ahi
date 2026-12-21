import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Container from '@components/Container';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@constants/routes';

/**
 * Rutas que requieren sesión (/crear, /mi-lista, /perfil).
 * Sin sesión redirige a /ingresar guardando el destino de retorno.
 * En modo demo (Supabase sin configurar) deja pasar para poder
 * probar el flujo local; las páginas muestran el aviso de demo.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { configured, loading, user } = useAuth();
  const location = useLocation();

  if (!configured) return <>{children}</>;

  if (loading) {
    return (
      <section className="bg-cream py-20">
        <Container size="narrow" className="text-center">
          <p className="text-navy/70" aria-live="polite">
            Cargando tu sesión…
          </p>
        </Container>
      </section>
    );
  }

  if (!user) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
