import { motion } from 'framer-motion';
import Container from '@components/Container';
import ButtonLink from '@components/ButtonLink';
import { Adivinarte, Regalarte, Sorprenderte } from '@components/BrandLogo';
import { fadeInUp, staggerChildren } from '@animations/variants';
import { ROUTES } from '@constants/routes';

/**
 * Portada aprobada por Rubén (maqueta v4, 2026-12-21): diagonal
 * antes/después con Sami pensativo y Sami + Xio³ felices.
 * Globo de pensamiento ovalado con bolitas desde su mitad hacia la
 * cabeza de Sami; globo de conversación ovalado abajo, puntero a
 * Sami (no a Xio³), sin tapar rostros ni el regalo. Textos como
 * HTML real para accesibilidad. El videoclip vive en Cómo funciona.
 */
export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream pb-14 pt-8 sm:pb-16 sm:pt-10">
      <Container className="relative">
        <motion.div
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center text-center"
        >
          <motion.h1
            variants={fadeInUp}
            className="max-w-2xl text-4xl font-black leading-tight text-navy sm:text-6xl"
          >
            Haz más fácil <Sorprenderte />
          </motion.h1>

          <motion.figure
            variants={fadeInUp}
            className="relative mt-8 w-full max-w-[520px] lg:max-w-3xl"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-premium sm:aspect-square lg:aspect-[16/11]">
              <img
                src="/media/sami-pensativo.jpg"
                alt="Sami pensativo, con la mano en la barbilla, sin saber qué regalar"
                className="absolute inset-0 h-full w-full object-cover object-[38%_18%]"
                style={{ clipPath: 'polygon(0 0, 62% 0, 42% 100%, 0 100%)' }}
              />
              <img
                src="/media/sami-xio-felices.jpg"
                alt="Sami y Xio³ sonriendo felices mientras sostienen el regalo rojo con cinta dorada"
                className="absolute inset-0 h-full w-full object-cover object-[62%_22%]"
                style={{ clipPath: 'polygon(62% 0, 100% 0, 100% 100%, 42% 100%)' }}
              />
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line x1="62" y1="0" x2="42" y2="100" stroke="#6D5DF6" strokeWidth="1.1" />
              </svg>

              <span aria-hidden="true" className="absolute left-[24%] top-[46%] h-3 w-3 rounded-full bg-white shadow sm:h-3.5 sm:w-3.5" />
              <span aria-hidden="true" className="absolute left-[26%] top-[52%] h-4 w-4 rounded-full bg-white shadow sm:h-5 sm:w-5" />
              <span aria-hidden="true" className="absolute left-[28%] top-[59%] h-6 w-6 rounded-full bg-white shadow sm:h-7 sm:w-7" />

              <figcaption className="absolute bottom-[4%] left-[2%] flex aspect-[4/3] w-[52%] items-center justify-center rounded-[50%] bg-white px-[7%] py-[4%] text-center shadow-premium sm:w-[46%]">
                <span className="text-[clamp(0.95rem,4.4vw,1.45rem)] font-extrabold leading-snug text-navy">
                  ¡Caracoles! No sé qué le regalo, algo que realmente le guste
                </span>
              </figcaption>

              <div className="absolute bottom-[16%] right-[1%] flex aspect-[4/3] w-[47%] items-center justify-center rounded-[50%] bg-cream px-[6%] py-[4%] text-center shadow-premium sm:w-[42%]">
                <span
                  aria-hidden="true"
                  className="absolute -top-[13%] left-[16%] h-0 w-0 -rotate-[18deg] border-x-[0.85rem] border-b-[2.2rem] border-x-transparent border-b-cream sm:border-x-[1.1rem] sm:border-b-[2.8rem]"
                />
                <p className="text-[clamp(0.95rem,4.4vw,1.45rem)] font-extrabold leading-snug text-navy">
                  ¡Ya sé! En ahí.com encuentro lo que más le gusta
                </p>
              </div>
            </div>
          </motion.figure>

          <motion.div variants={fadeInUp} className="mt-9 w-full max-w-[520px] lg:max-w-xl">
            <ButtonLink to={ROUTES.create} size="lg" className="w-full text-xl">
              Crear tu lista
            </ButtonLink>
            <p className="mt-4 text-base font-semibold text-plum/70 sm:text-lg">
              Crea tu perfil, comparte tu lista y deja de adivinar regalos.
            </p>
            <p className="mt-6 text-base font-bold text-navy sm:text-lg">
              Porque <Regalarte /> no debería ser <Adivinarte />.
            </p>
            <p className="mt-1 text-sm font-semibold text-plum/60">
              ahí.com™ | el regalo perfecto
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
