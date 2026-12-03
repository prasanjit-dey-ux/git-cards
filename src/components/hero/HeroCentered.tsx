import Image from 'next/image';
import { copy } from '@/content/copy';
import HandleForm from './HandleForm';
import RarityRow from './RarityRow';
import TopNav from './TopNav';

interface HeroCenteredProps {
  busy: boolean;
  error: string | null;
  onSubmit: (handle: string) => void;
}

export default function HeroCentered({ busy, error, onSubmit }: HeroCenteredProps) {
  return (
    <section className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pb-48 pt-20 md:px-10 md:py-24">
        <TopNav />
      <Image
        src="/bg/hero.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
          {copy.hero.eyebrow}
        </p>
        <h1 className="font-display text-[clamp(1.6rem,5vw,4rem)] leading-[1.1] tracking-tight text-silver">
          {copy.hero.headline.map((line) => (
            <span key={line} className="block md:whitespace-nowrap">
              {line}
            </span>
          ))}
        </h1>
        <p className="mx-auto max-w-md text-base leading-relaxed text-mist md:text-lg">
          {copy.hero.sub}
        </p>
        <div className="mx-auto w-full max-w-md pt-2">
          <HandleForm busy={busy} error={error} onSubmit={onSubmit} align="center" />
        </div>
      </div>
      <RarityRow className="absolute inset-x-0 bottom-6 mx-auto w-full max-w-6xl px-4 md:px-10" />
    </section>
  );
}
