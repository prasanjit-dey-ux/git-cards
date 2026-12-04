import Image from 'next/image';
import { copy } from '@/content/copy';
import HandleForm from './HandleForm';
import TopNav from './TopNav';

interface HeroProps {
  busy: boolean;
  error: string | null;
  onSubmit: (handle: string) => void;
  bg?: 'default' | 'eclipse';
}

export default function Hero({ busy, error, onSubmit, bg = 'default' }: HeroProps) {
  return (
    <>
      <section className="relative isolate flex min-h-svh flex-col overflow-hidden">
        <TopNav />
        {bg === 'eclipse' ? (
          <video
            aria-hidden="true"
            autoPlay
            muted
            loop
            playsInline
            poster="/bg/eclipse.webp"
            className="absolute inset-0 -z-10 size-full object-cover motion-reduce:hidden"
          >
            <source src="/video/eclipse-bg.mp4" type="video/mp4" />
          </video>
        ) : null}
        <Image
          src={bg === 'eclipse' ? '/bg/eclipse.webp' : '/bg/hero.webp'}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center gap-10 px-4 py-14 md:flex-row md:gap-12 md:px-10 md:py-20">
          <div className="flex w-full flex-col items-start gap-6 md:w-auto md:flex-1">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
              {copy.hero.eyebrow}
            </p>
            <h1 className="font-display text-[clamp(1.6rem,4.2vw,3.75rem)] leading-[1.1] tracking-tight text-silver">
              {copy.hero.headline.map((line) => (
                <span key={line} className="block lg:whitespace-nowrap">
                  {line}
                </span>
              ))}
            </h1>
            <p className="max-w-md text-base leading-relaxed text-mist md:text-lg">
              {copy.hero.sub}
            </p>
            <HandleForm busy={busy} error={error} onSubmit={onSubmit} />
          </div>
          <div className="flex w-full justify-center md:w-[38%]">
            <div className="rotate-[-4deg]">
              <div className="motion-safe:animate-float">
                <Image
                  src="/packaging/pack/whole.webp"
                  alt={copy.hero.boosterAlt}
                  width={800}
                  height={1200}
                  sizes="(min-width: 768px) 420px, 62vw"
                  className="h-auto w-[min(62vw,300px)] md:w-[min(30vw,420px)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
