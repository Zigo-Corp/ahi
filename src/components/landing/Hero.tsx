import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import Container from '@components/Container';
import Button from '@components/Button';
import ButtonLink from '@components/ButtonLink';
import BrandLogo, { Adivinarte, Sorprenderte } from '@components/BrandLogo';
import { fadeInUp, staggerChildren } from '@animations/variants';
import { BRAND_COPY } from '@constants/copy';
import { ROUTES } from '@constants/routes';
import { useReducedMotion } from '@hooks/useReducedMotion';

/**
 * Hero V3 aprobada: fondo crema, titular "Haz más fácil
 * sorprenderte" (una palabra, sorprender azul + te naranja) y
 * videoclip Sami + Xio³ completo en 9:16 sin recorte
 * (object-contain, controles y repetir; reduced-motion sin autoplay).
 */
export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);

  function playFromStart() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    void video.play();
  }

  return (
    <section className="relative overflow-hidden bg-cream pb-16 pt-10 sm:pb-20 sm:pt-14">
      <Container className="relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            variants={staggerChildren}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-center text-center lg:items-start lg:text-left"
          >
            <motion.div variants={fadeInUp} className="mb-7">
              <BrandLogo withTagline />
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="max-w-2xl text-4xl font-black leading-tight text-navy sm:text-6xl"
            >
              Haz más fácil <Sorprenderte />
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="mt-5 max-w-xl text-lg font-semibold text-plum/80 sm:text-xl"
            >
              {BRAND_COPY.heroQuestion}{' '}
              <span className="font-extrabold text-lavender">{BRAND_COPY.name}</span>{' '}
              descubre lo que desea recibir. Porque regalar no debería ser{' '}
              <Adivinarte />.
            </motion.p>

            <motion.p
              variants={fadeInUp}
              className="mt-3 max-w-md text-sm italic text-plum/70 sm:text-base"
            >
              {BRAND_COPY.heroSupporting}
            </motion.p>

            <motion.div variants={fadeInUp} className="mt-9 flex flex-col gap-4 sm:flex-row">
              <ButtonLink to={ROUTES.create} size="lg">
                Crear mi lista
              </ButtonLink>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  document.getElementById('como-funciona')?.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                  });
                }}
              >
                Cómo funciona
              </Button>
            </motion.div>
          </motion.div>

          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-[360px]"
          >
            <div className="relative overflow-hidden rounded-card bg-cream shadow-premium">
              <video
                ref={videoRef}
                className="aspect-[9/16] w-full bg-cream object-contain"
                src="/media/ahi-intro.mp4"
                poster="/media/ahi-intro-poster.jpg"
                autoPlay={!prefersReducedMotion}
                muted
                loop
                controls
                playsInline
                preload="metadata"
                aria-label="Videoclip mudo de 5 segundos: Sami no sabe qué regalarle a Xio, ella se decepciona con un regalo que no era de su agrado, Sami descubre su lista de deseos en ahí.com y ambos terminan felices con el regalo perfecto."
                onPlay={() => { setPlaying(true); setEnded(false); }}
                onPause={() => setPlaying(false)}
                onEnded={() => { setPlaying(false); setEnded(true); }}
              />
              {!playing && (
                <button
                  type="button"
                  onClick={playFromStart}
                  className="absolute inset-x-0 top-0 flex aspect-[9/16] flex-col items-center justify-center gap-3 bg-navy/25 text-white transition-colors hover:bg-navy/35"
                  aria-label={ended ? 'Ver de nuevo el videoclip de ahí.com' : 'Reproducir el videoclip de ahí.com'}
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender text-white shadow-premium">
                    {ended ? (
                      <RotateCcw className="h-7 w-7" aria-hidden="true" />
                    ) : (
                      <Play className="ml-1 h-7 w-7" aria-hidden="true" />
                    )}
                  </span>
                  <span className="text-sm font-extrabold">
                    {ended ? 'Ver de nuevo' : 'Ver el videoclip'}
                  </span>
                </button>
              )}
            </div>
            <figcaption className="mt-3 text-center text-xs font-semibold text-plum/60">
              Sami y Xio³: de la frustración de adivinar, a acertar con ahí.com.
            </figcaption>
          </motion.figure>
        </div>
      </Container>
    </section>
  );
}
