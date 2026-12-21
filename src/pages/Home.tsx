import Hero from '@components/landing/Hero';
import Benefits from '@components/landing/Benefits';
import HowItWorks from '@components/landing/HowItWorks';
import FAQ from '@components/landing/FAQ';

/**
 * Landing Page MVP: videoclip de entrada, beneficios, cómo funciona
 * y FAQ. El CTA principal lleva a crear la lista (con cuenta y
 * perfil por persona; el invitado que reserva no necesita cuenta).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Benefits />
      <HowItWorks />
      <FAQ />
    </>
  );
}
