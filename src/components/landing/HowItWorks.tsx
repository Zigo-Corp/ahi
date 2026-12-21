import { motion } from 'framer-motion';
import { ListPlus, Share2, Gift } from 'lucide-react';
import Container from '@components/Container';
import VideoClip from '@components/landing/VideoClip';
import { fadeInUp, staggerChildren } from '@animations/variants';

const STEPS = [
  {
    icon: ListPlus,
    step: '01',
    title: 'Crea tu cuenta y tu lista',
    description:
      'Regístrate en menos de un minuto y agrega los regalos que realmente quieres recibir, con talla, color o enlace si quieres.',
  },
  {
    icon: Share2,
    step: '02',
    title: 'Compártela',
    description:
      'Envía tu enlace por WhatsApp a familia, amigos o pareja. Ellos eligen y marcan “Yo me encargo” en secreto, sin crear cuenta y sin arruinar la sorpresa.',
  },
  {
    icon: Gift,
    step: '03',
    title: 'Recibe el regalo perfecto',
    description: 'Quien te regale ya sabe qué acertar. Tú solo disfrutas el momento.',
  },
] as const;

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-28 bg-cream py-20">
      <Container>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeInUp}
          className="mx-auto mb-14 max-w-xl text-center"
        >
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">Cómo funciona</h2>
          <p className="text-navy/70 mt-4">Tres pasos. Nada más.</p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerChildren}
          className="grid grid-cols-1 gap-10 sm:grid-cols-3"
        >
          {STEPS.map(({ icon: Icon, step, title, description }) => (
            <motion.div
              key={step}
              variants={fadeInUp}
              className="flex flex-col items-center text-center sm:items-start sm:text-left"
            >
              <div className="bg-lavender/10 mb-5 flex h-14 w-14 items-center justify-center rounded-full">
                <Icon className="h-6 w-6 text-lavender" strokeWidth={2} />
              </div>
              <span className="mb-1 rounded-full bg-orange px-2.5 py-0.5 text-xs font-bold text-navy">
                {step}
              </span>
              <h3 className="mb-2 text-xl font-bold text-navy">{title}</h3>
              <p className="text-navy/70 text-sm">{description}</p>
            </motion.div>
          ))}
        </motion.div>
        <VideoClip />
      </Container>
    </section>
  );
}
