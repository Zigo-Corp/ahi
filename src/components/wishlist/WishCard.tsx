import { useState } from 'react';
import type { ReactNode } from 'react';
import { ExternalLink, Gift } from 'lucide-react';
import Card from '@components/Card';
import { formatPrice, levelLabel, priorityLabel } from '@services/wishlist';
import type { Wish } from '@services/wishlist';

interface WishCardProps {
  wish: Wish;
  children?: ReactNode;
}

const levelStyles: Record<Wish['level'], string> = {
  detalles: 'bg-lavender/10 text-lavender',
  regalos: 'bg-navy text-white',
  premium: 'bg-orange text-navy',
  suenos: 'bg-plum text-white',
};

export default function WishCard({ wish, children }: WishCardProps) {
  const price = formatPrice(wish.estimatedPrice);
  const [imageOk, setImageOk] = useState(true);
  return (
    <Card className="flex h-full flex-col">
      {wish.imageUrl && imageOk && (
        <img
          src={wish.imageUrl}
          alt={`Foto de ${wish.title}`}
          loading="lazy"
          onError={() => setImageOk(false)}
          className="mb-4 h-44 w-full rounded-control object-cover"
        />
      )}
      <div className="mb-3 flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-lavender/10">
          <Gift className="h-5 w-5 text-lavender" aria-hidden="true" />
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${levelStyles[wish.level]}`}>
          {levelLabel(wish.level)}
        </span>
      </div>

      <h3 className="text-lg font-extrabold text-navy">{wish.title}</h3>
      {wish.note && <p className="mt-1 text-sm text-plum/70">{wish.note}</p>}
      {wish.why && (
        <p className="mt-2 text-sm italic text-plum/80">
          <span className="font-bold not-italic text-lavender">¿Por qué lo quiero? </span>
          {wish.why}
        </p>
      )}
      <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-plum/60">
        <span>{priorityLabel(wish.priority)}</span>
        {wish.category && <span>{wish.category}</span>}
        {price && <span>{price} aprox.</span>}
      </p>

      <div className="mt-auto flex flex-col gap-3 pt-5">
        {wish.link && (
          <a
            href={wish.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-lavender underline decoration-orange decoration-2 underline-offset-4"
          >
            Ver dónde comprarlo
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {children}
      </div>
    </Card>
  );
}
