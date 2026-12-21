import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Container from '@components/Container';
import { fadeInUp } from '@animations/variants';

const FAQS = [
  {
    question: '¿Ahí vende los regalos?',
    answer:
      'No. ahí no es una tienda. Es el lugar donde expresas qué quieres recibir, para que quien te regale sepa exactamente qué comprar y dónde.',
  },
  {
    question: '¿La persona ve que ya elegí su regalo?',
    answer:
      'No. Quien te regale marca “Yo me encargo” en secreto y tú nunca ves quién eligió qué. Así no se repiten regalos y la sorpresa se mantiene.',
  },
  {
    question: '¿Necesito pagar para usar ahí?',
    answer:
      'Esta primera versión es completamente gratuita mientras seguimos construyendo el producto.',
  },
  {
    question: '¿Necesito crear cuenta?',
    answer:
      'Solo si vas a crear tu lista: tu cuenta guarda tu perfil y tu lista para editarla cuando quieras. Quien te regale no necesita cuenta: abre tu enlace, elige y marca “Yo me encargo” en secreto.',
  },
  {
    question: '¿Cómo comparto mi lista?',
    answer:
      'Al crearla obtienes un enlace ahí.com/usuario y enlace corto para WhatsApp, Facebook, Instagram, QR o copiar y pegar donde prefieras.',
  },
] as const;

export default function FAQ() {
  return (
    <section className="bg-cream py-20">
      <Container size="narrow">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeInUp}
          className="mb-12 text-center"
        >
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">
            Preguntas frecuentes
          </h2>
        </motion.div>

        <div className="flex flex-col gap-3">
          {FAQS.map(({ question, answer }) => (
            <details
              key={question}
              className="border-gray-institutional/30 group rounded-control border bg-white px-5 py-4 shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-navy">
                {question}
                <ChevronDown
                  className="text-navy/60 h-5 w-5 shrink-0 transition-transform duration-300 ease-premium group-open:rotate-180"
                  strokeWidth={2}
                />
              </summary>
              <p className="text-navy/70 mt-3 text-sm">{answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
