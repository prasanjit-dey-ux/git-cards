'use client';

import { useEffect, useState } from 'react';
import { copy } from '@/content/copy';
import { RARITY_DOT, RARITY_TEXT } from '@/components/reveal/CardFlip';

// One-line rarity bar pinned to the bottom of the screen. Hidden until the user scrolls
// (or wheels/swipes down on a page that can't scroll), then it slides up into view.
export default function RarityRow() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let touchY = 0;
    const onScroll = () => setShown(window.scrollY > 4);
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0) setShown(true);
      else if (e.deltaY < 0 && window.scrollY <= 4) setShown(false);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = touchY - (e.touches[0]?.clientY ?? touchY);
      if (dy > 8) setShown(true);
      else if (dy < -8 && window.scrollY <= 4) setShown(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <section
      aria-label={copy.rarity.label}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/85 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${
        shown ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <ul className="mx-auto flex w-full max-w-6xl items-center gap-x-8 overflow-x-auto whitespace-nowrap px-4 py-3 font-mono text-xs text-mist [scrollbar-width:none] md:justify-between md:px-10">
        {copy.rarityOrder.map((key) => (
          <li key={key} className="flex shrink-0 items-center gap-2">
            <span aria-hidden="true" className={`size-2 rounded-full ${RARITY_DOT[key]}`} />
            <span className={RARITY_TEXT[key]}>{copy.rarities[key].name}</span>
            <span>{copy.rarities[key].odds}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
