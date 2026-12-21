import { Link, useNavigate } from 'react-router-dom';
import Container from '@components/Container';
import Button from '@components/Button';
import ButtonLink from '@components/ButtonLink';
import { useAuth } from '@hooks/useAuth';
import BrandLogo from '@components/BrandLogo';
import InstallApp from '@components/InstallApp';
import { BRAND_COPY } from '@constants/copy';
import { ROUTES } from '@constants/routes';

/**
 * Navegación superior. Con sesión: Mi lista / Perfil / Salir.
 * Sin sesión: Ingresar / Crear cuenta. En demo sin backend se
 * muestra el flujo local (Crear lista / Mi lista) + Ingresar.
 */
export default function Navbar() {
  const { configured, loading, user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate(ROUTES.home);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-light bg-cream/95 backdrop-blur">
      <Container>
        <nav
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0 py-1.5 sm:min-h-20 sm:gap-x-4 sm:gap-y-2 sm:py-3"
          aria-label="Navegación principal"
        >
          <Link to={ROUTES.home} aria-label={`${BRAND_COPY.domain} — inicio`}>
            <span className="-my-1 inline-block origin-left translate-y-[3px] scale-90 sm:my-0 sm:scale-100"><BrandLogo withTagline trademark headerFineTune /></span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <InstallApp />
            {configured && loading ? (
              <span className="text-navy/60 text-sm" aria-live="polite">
                Cargando…
              </span>
            ) : configured && user ? (
              <>
                <ButtonLink to={ROUTES.myList} variant="ghost" size="sm">
                  Mi lista
                </ButtonLink>
                <ButtonLink to={ROUTES.profile} variant="ghost" size="sm">
                  {profile?.displayName ? `Perfil (${profile.displayName})` : 'Perfil'}
                </ButtonLink>
                <ButtonLink to={ROUTES.create} size="sm">
                  Crear lista
                </ButtonLink>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleSignOut()}
                >
                  Salir
                </Button>
              </>
            ) : configured ? (
              <>
                <ButtonLink to={ROUTES.login} variant="ghost" size="sm">
                  Ingresar
                </ButtonLink>
                <ButtonLink to={ROUTES.register} size="sm">
                  Crear cuenta
                </ButtonLink>
              </>
            ) : (
              <>
                <ButtonLink to={ROUTES.myList} variant="ghost" size="sm">
                  Mi lista
                </ButtonLink>
                <ButtonLink to={ROUTES.login} variant="ghost" size="sm">
                  Ingresar
                </ButtonLink>
                <ButtonLink to={ROUTES.create} size="sm">
                  Crear lista
                </ButtonLink>
              </>
            )}
          </div>
        </nav>
        <nav
          className="flex items-center gap-1.5 border-t border-gray-light/70 py-1 text-sm font-bold text-navy sm:gap-3 sm:py-2 sm:text-[15px]"
          aria-label="Secciones de ahí.com"
        >
          <a href="/#que-es" className="rounded-full px-2 py-1 hover:text-lavender">¿Qué es?</a>
          <span aria-hidden="true" className="text-plum/50">·</span>
          <a href="/#como-funciona" className="rounded-full px-2 py-1 hover:text-lavender">¿Cómo funciona?</a>
          <span aria-hidden="true" className="text-plum/50">·</span>
          <Link to={ROUTES.explore} className="rounded-full px-2 py-1 hover:text-lavender">Explorar</Link>
        </nav>
      </Container>
    </header>
  );
}
