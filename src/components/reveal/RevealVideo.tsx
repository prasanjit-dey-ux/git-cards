import type { RefObject } from 'react';

interface RevealVideoProps {
  videoRef: RefObject<HTMLVideoElement | null>;
}

export function RevealVideo({ videoRef }: RevealVideoProps) {
  return (
    <video
      ref={videoRef}
      muted
      playsInline
      preload="auto"
      poster="/bg/hero.webp"
      aria-hidden="true"
      className="absolute inset-0 size-full object-cover"
    >
      <source src="/video/reveal.webm" type="video/webm" />
      <source src="/video/reveal.mp4" type="video/mp4" />
    </video>
  );
}

export function LightBuild() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 size-[120vmax] rounded-full bg-white opacity-0 blur-[80px] animate-light-build"
    />
  );
}

export type FlashPhase = 'idle' | 'peak' | 'fade';

interface LightFlashProps {
  phase: FlashPhase;
}

export function LightFlash({ phase }: LightFlashProps) {
  const peak = phase === 'peak';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 bg-white ${peak ? '' : 'transition-opacity duration-500'}`}
      style={{ opacity: peak ? 1 : 0 }}
    />
  );
}
