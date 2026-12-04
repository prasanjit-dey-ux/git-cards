'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Creature } from '@/interfaces/card';
import { useSpringTilt } from '@/components/reveal/useSpringTilt';

const TILT_STYLE: CSSProperties = { transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' };

// One card in the All cards grid. Click opens it large, with the same spring tilt and holo foil as the reveal.
export default function CardTile({ creature }: { creature: Creature }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <li className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge ${creature.name}`}
        className="relative aspect-[2/3] cursor-zoom-in overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
      >
        <span aria-hidden className={`absolute inset-0 rounded-lg bg-ink-2 transition-opacity duration-300 ${loaded ? 'opacity-0' : 'animate-pulse'}`} />
        <Image
          src={creature.image}
          alt={creature.name}
          fill
          sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, (min-width: 420px) 50vw, 100vw"
          onLoad={() => setLoaded(true)}
          className={`object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </button>
      <p className="truncate font-mono text-sm text-silver">{creature.name}</p>
      {open ? <CardLightbox creature={creature} onClose={() => setOpen(false)} /> : null}
    </li>
  );
}

export function CardLightbox({ creature, onClose }: { creature: Creature; onClose: () => void }) {
  const tiltRef = useSpringTilt<HTMLDivElement>();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
    // Capture phase + stopPropagation: Escape closes only this view, not the reveal dialog underneath.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={creature.name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-ink/85 p-4 backdrop-blur-sm"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-md border border-line bg-ink-2 px-4 py-2.5 font-sans text-sm text-silver transition-colors hover:border-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye sm:left-6 sm:top-6"
      >
        Back
      </button>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-card-in relative aspect-[2/3] w-[min(86vw,calc(78svh*2/3),480px)] [perspective:1200px]"
      >
        <div ref={tiltRef} className={`holo-card holo-${creature.rarity} relative size-full overflow-hidden rounded-[4%]`} style={TILT_STYLE}>
          <span aria-hidden className={`absolute inset-0 bg-ink-2 ${loaded ? 'hidden' : 'animate-pulse'}`} />
          <Image
            src={creature.image}
            alt={creature.name}
            fill
            priority
            sizes="480px"
            onLoad={() => setLoaded(true)}
            className={`object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
          <i aria-hidden className="holo-foil" />
          <i aria-hidden className="holo-glare" />
        </div>
      </div>
      <p className="font-display text-2xl text-silver">{creature.name}</p>
    </div>
  );
}
