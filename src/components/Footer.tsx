import { Link } from 'react-router-dom';
import Container from '@components/Container';
import ButtonLink from '@components/ButtonLink';
import BrandLogo, { Sorprenderte } from '@components/BrandLogo';
import InstallApp from '@components/InstallApp';
import { BRAND_COPY } from '@constants/copy';
import { ROUTES } from '@constants/routes';

/**
 * Footer con el logo oficial, CTA final y navegación real.
 * Sin enlaces muertos: lo legal se agregará cuando existan esas
 * páginas; mientras tanto no se finge que existen.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy pb-8 pt-16">
      <Container>
        <div className="grid grid-cols-1 gap-12 text-center sm:grid-cols-3 sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <BrandLogo dark withTagline />
            <p className="mt-4 max-w-xs text-sm text-gray-institutional">
              {BRAND_COPY.domain} — {BRAND_COPY.tagline}. Vendemos emociones, no
              productos.
            </p>
          </div>

          <div className="flex flex-col items-center sm:items-center">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Haz más fácil <Sorprenderte dark />
            </h2>
            <p className="mt-3 max-w-xs text-sm text-gray-institutional">
              Crea tu cuenta y tu lista en {BRAND_COPY.name}, y deja que quienes te
              quieren acierten siempre.
            </p>
            <ButtonLink to={ROUTES.create} className="mt-6">
              Crear mi lista
            </ButtonLink>
          </div>

          <nav
            className="flex flex-col items-center gap-3 text-sm font-semibold text-white sm:items-end"
            aria-label="Enlaces del pie de página"
          >
            <Link to={ROUTES.create} className="hover:text-orange">
              Crear mi lista
            </Link>
            <Link to={ROUTES.myList} className="hover:text-orange">
              Mi lista
            </Link>
            <Link to={ROUTES.register} className="hover:text-orange">
              Crear cuenta
            </Link>
            <Link to={ROUTES.login} className="hover:text-orange">
              Ingresar
            </Link>
            <Link to={ROUTES.profile} className="hover:text-orange">
              Mi perfil
            </Link>
            <InstallApp variant="footer" />
          </nav>
        </div>

        <div className="border-white/10 mt-14 border-t pt-6 text-center text-xs text-gray-institutional">
          &copy; {year} {BRAND_COPY.domain}. Todos los derechos reservados.
        </div>
      </Container>
    </footer>
  );
}
