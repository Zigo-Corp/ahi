import type { ReactNode } from 'react';
import WishCard from '@components/wishlist/WishCard';
import { WISH_LEVELS } from '@services/wishlist';
import type { Wish } from '@services/wishlist';

/** Ilusiones agrupadas por nivel emocional, en orden V3. */
export default function GroupedWishes<T extends Wish>({
  wishes,
  renderAction,
}: {
  wishes: T[];
  renderAction?: (wish: T) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-10">
      {WISH_LEVELS.map((level) => {
        const group = wishes.filter((w) => w.level === level.value);
        if (group.length === 0) return null;
        return (
          <section key={level.value} aria-label={level.label}>
            <h2 className="text-2xl font-extrabold text-navy">{level.label}</h2>
            <p className="mt-1 text-sm italic text-plum/60">{level.hint}</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {group.map((wish) => (
                <WishCard key={wish.id} wish={wish}>
                  {renderAction?.(wish)}
                </WishCard>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
