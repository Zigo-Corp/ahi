import Container from '@components/Container';
import ButtonLink from '@components/ButtonLink';
import { ROUTES } from '@constants/routes';

export default function NotFound() {
  return (
    <section className="bg-cream py-20">
      <Container size="narrow" className="text-center">
        <h1 className="text-3xl font-bold text-navy">Esta página no está aquí</h1>
        <p className="text-navy/70 mx-auto mt-3 max-w-md">
          El enlace puede estar incompleto. Vuelve al inicio o crea tu lista de deseos.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink to={ROUTES.create} size="lg">
            Crear mi lista
          </ButtonLink>
          <ButtonLink to={ROUTES.home} variant="outline" size="lg">
            Ir al inicio
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
