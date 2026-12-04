import type { RefObject } from 'react';

interface RevealVideoProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  bg?: 'default' | 'eclipse';
}

export function RevealVideo({ videoRef, bg = 'default' }: RevealVideoProps) {
  const eclipse = bg === 'eclipse';
  return (
    <video
      key={bg}
      ref={videoRef}
      muted
      playsInline
      preload="auto"
      poster={eclipse ? '/bg/eclipse.webp' : '/bg/hero.webp'}
      aria-hidden="true"
      className="absolute inset-0 size-full object-cover"
    >
      {eclipse ? (
        <source src="/video/eclipse-bg.mp4" type="video/mp4" />
      ) : (
        <>
          <source src="/video/reveal.webm" type="video/webm" />
          <source src="/video/reveal.mp4" type="video/mp4" />
        </>
      )}
    </video>
  );
}
