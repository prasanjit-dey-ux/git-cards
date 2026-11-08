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
