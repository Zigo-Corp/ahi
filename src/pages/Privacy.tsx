import { Link } from 'react-router-dom';
import Container from '@components/Container';
import { ROUTES } from '@constants/routes';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-extrabold text-navy">{title}</h2>
      <div className="text-navy/80 mt-2 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

export default function Privacy() {
  return (
    <section className="py-14">
      <Container>
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-black text-navy sm:text-4xl">
            Política de privacidad
          </h1>
          <p className="text-navy/70 mt-3 text-sm">
            🎁 ahí.com™ | el regalo perfecto. Vigente desde diciembre de 2026.
          </p>

          <Section title="Qué datos guardamos">
            <p>
              Cuando creas tu cuenta y tu lista guardamos: tu nombre, tu
              nombre de usuario, tu correo electrónico, tu contraseña (guardada
              de forma cifrada por nuestro proveedor de autenticación, nunca en
              texto visible), tu fecha de cumpleaños si decides agregarla, tu
              foto de perfil si la subes, y el contenido de tu lista: tus
              ilusiones, descripciones, precios estimados, enlaces e imágenes.
            </p>
            <p>
              Cuando un invitado reserva una ilusión sin cuenta, guardamos solo
              lo necesario para marcarla como encargada y permitirle cancelar
              su propia reserva desde su dispositivo. El dueño de la lista no
              puede ver quién reservó ni qué se reservó.
            </p>
          </Section>

          <Section title="Para qué los usamos">
            <p>
              Usamos tus datos únicamente para operar ahí.com: crear tu cuenta,
              mostrar tu perfil y tu lista según la privacidad que elegiste,
              permitir las reservas secretas, enviarte correos de confirmación
              y recuperación de contraseña, y mantener la seguridad del
              servicio.
            </p>
            <p>
              <strong>No vendemos tus datos personales</strong> ni los
              compartimos con anunciantes.
            </p>
          </Section>

          <Section title="Quién procesa los datos">
            <p>
              Para operar la plataforma usamos proveedores de infraestructura:
              Supabase (base de datos, autenticación y almacenamiento de
              imágenes) y Cloudflare (publicación y distribución del sitio).
              Esos proveedores procesan los datos solo para prestarnos el
              servicio.
            </p>
          </Section>

          <Section title="Qué se ve públicamente">
            <p>
              Según la privacidad que elijas, tu nombre, usuario, foto,
              biografía, intereses, día y mes de cumpleaños y tu lista pueden
              ser visibles para quien tenga tu enlace o para el público. Tu
              correo electrónico nunca se muestra en tu perfil.
            </p>
          </Section>

          <Section title="Tus derechos">
            <p>
              Puedes acceder a tus datos, corregirlos desde tu perfil y pedir
              la eliminación de tu cuenta y tus datos escribiéndonos a{' '}
              <a
                href="mailto:admin@zigoclub.app"
                className="font-semibold text-violet-700 underline decoration-orange-400 decoration-2 underline-offset-2 hover:text-violet-900"
              >
                admin@zigoclub.app
              </a>
              . Atenderemos tu solicitud
              conforme a la legislación mexicana de protección de datos
              personales.
            </p>
          </Section>

          <Section title="Menores de edad">
            <p>
              ahí.com está pensado para personas mayores de edad. Si eres
              menor, úsalo solo con autorización y supervisión de tu madre,
              padre o tutor.
            </p>
          </Section>

          <Section title="Cambios a esta política">
            <p>
              Podemos actualizar esta política conforme la plataforma crezca.
              La versión vigente será siempre la publicada en esta página, con
              su fecha de vigencia.
            </p>
            <p>
              Consulta también nuestros{' '}
              <Link
                to={ROUTES.terms}
                className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4"
              >
                términos de uso
              </Link>
              .
            </p>
          </Section>
        </div>
      </Container>
    </section>
  );
}
