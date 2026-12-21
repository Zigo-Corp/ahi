import { motion } from 'framer-motion';
import { Heart, Clock, Users, CheckCircle2 } from 'lucide-react';
import Container from '@components/Container';
import Card from '@components/Card';
import { fadeInUp, staggerChildren } from '@animations/variants';

const BENEFITS = [
  {
    icon: CheckCircle2,
    title: 'Nunca más adivinas',
    description:
      'Cada persona expresa exactamente lo que quiere recibir. Se acabó el "espero que le guste".',
  },
  {
    icon: Heart,
    title: 'Regalos con significado',
    description:
      'El regalo perfecto no es el más caro: es el que la persona realmente deseaba.',
  },
  {
    icon: Users,
    title: 'Sin repetir ni cruzar regalos',
    description:
      'Quien elige un deseo marca “Yo me encargo” en secreto: nadie repite el regalo y la sorpresa se mantiene.',
  },
  {
    icon: Clock,
    title: 'Ahorra tiempo real',
    description:
      'Olvídate de recorrer tiendas sin rumbo. Ve directo a lo que esa persona quiere.',
  },
] as const;

export default function Benefits() {
  return (
    <section id="que-es" className="scroll-mt-28 bg-cream py-20">
      <Container>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeInUp}
          className="mx-auto mb-14 max-w-xl text-center"
        >
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">
            Regalar deja de ser un juego de adivinanzas
          </h2>
          <p className="text-navy/70 mt-4">
            ahí no vende productos. Vende la certeza de acertar.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerChildren}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <motion.div key={title} variants={fadeInUp}>
              <Card className="h-full">
                <div className="bg-lavender/10 mb-4 flex h-11 w-11 items-center justify-center rounded-control">
                  <Icon className="h-6 w-6 text-lavender" strokeWidth={2} />
                </div>
                <h3 className="mb-2 text-lg font-bold text-navy">{title}</h3>
                <p className="text-navy/70 text-sm">{description}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
