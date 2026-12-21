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

export default function Terms() {
  return (
    <section className="py-14">
      <Container>
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-black text-navy sm:text-4xl">
            Términos de uso
          </h1>
          <p className="text-navy/70 mt-3 text-sm">
            🎁 ahí.com™ | el regalo perfecto. Vigentes desde diciembre de 2026.
          </p>

          <Section title="Qué es ahí.com">
            <p>
              ahí.com es una plataforma para crear y compartir listas de deseos
              (“ilusiones”) y para que quienes te quieren elijan en secreto qué
              regalarte. <strong>ahí.com no es una tienda</strong>: no vende
              productos, no cobra regalos, no procesa pagos de compras y no
              entrega mercancía. Si decides comprar un regalo, lo compras
              directamente en la tienda que tú elijas, bajo las condiciones de
              esa tienda.
            </p>
          </Section>

          <Section title="Tu cuenta">
            <p>
              Para crear tu perfil y tu lista necesitas una cuenta con tu
              correo y una contraseña. Eres responsable de la información que
              registras, de mantener tu contraseña en secreto y de todo lo que
              ocurra desde tu cuenta. Si detectas un uso no autorizado,
              avísanos y cambia tu contraseña.
            </p>
            <p>
              Quien te regala no necesita cuenta para ver tu lista compartida ni
              para reservar una ilusión.
            </p>
          </Section>

          <Section title="La reserva secreta">
            <p>
              Cuando un invitado toca “Yo me encargo”, esa ilusión aparece como
              “Ya se encargaron” para los demás invitados, para que no se
              repita el regalo. <strong>El dueño de la lista no ve las
              reservas</strong>: ni quién reservó ni qué ilusión fue reservada,
              para no arruinar la sorpresa.
            </p>
            <p>
              La reserva es un compromiso de buena fe entre personas. ahí.com
              no garantiza que quien reservó compre efectivamente el regalo, ni
              responde por regalos no entregados, repetidos o distintos a lo
              deseado.
            </p>
          </Section>

          <Section title="Lo que publicas">
            <p>
              Eres responsable del contenido que subes a tu perfil y tu lista:
              textos, imágenes y enlaces. Solo sube contenido que tengas
              derecho a compartir y que no sea ilegal, ofensivo ni engañoso.
              Podemos retirar contenido o suspender cuentas que incumplan estos
              términos.
            </p>
            <p>
              Los enlaces de compra que agregas llevan a sitios de terceros que
              no controlamos. ahí.com no responde por sus precios,
              disponibilidad, productos ni políticas.
            </p>
          </Section>

          <Section title="Privacidad de tu lista">
            <p>
              Tú eliges la privacidad de tu perfil y tu lista. Si compartes tu
              enlace, cualquier persona que lo tenga podrá ver tu lista según
              el nivel que elegiste. Cuida con quién lo compartes.
            </p>
          </Section>

          <Section title="Menores de edad">
            <p>
              El servicio está pensado para personas mayores de edad. Si eres
              menor, úsalo solo con autorización y supervisión de tu madre,
              padre o tutor.
            </p>
          </Section>

          <Section title="Disponibilidad y cambios">
            <p>
              ahí.com está en su primera versión y puede cambiar, mejorar o
              tener interrupciones. Podemos actualizar estos términos; la
              versión vigente será siempre la publicada en esta página, con su
              fecha de vigencia. Si sigues usando el servicio después de un
              cambio, aceptas los términos actualizados.
            </p>
          </Section>

          <Section title="Ley aplicable">
            <p>
              Estos términos se rigen por las leyes de los Estados Unidos
              Mexicanos.
            </p>
            <p>
              Consulta también nuestra{' '}
              <Link
                to={ROUTES.privacy}
                className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4"
              >
                política de privacidad
              </Link>
              .
            </p>
          </Section>
        </div>
      </Container>
    </section>
  );
}
