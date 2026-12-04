'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { copy } from '@/content/copy';
import { bestMonth, bestWeekday } from '@/lib/wrapped';
import { composeCard } from '@/lib/compose-card';
import type { PulledCard, Rarity } from '@/interfaces/card';
import { useTilt } from '@/components/reveal/useTilt';
import { useSpringTilt } from '@/components/reveal/useSpringTilt';
import HoloCardFront from '@/components/reveal/HoloCardFront';
import WrappedStats from '@/components/reveal/WrappedStats';
import { CardLightbox } from '@/components/CardTile';

const BUTTON_CLASS =
  'rounded-md border border-line bg-ink-2 px-4 py-2.5 font-sans text-sm text-silver transition-colors hover:border-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye';

// A light, not a token colour: the white sheen that follows the pointer on the card front.
const SHEEN_BACKGROUND =
  'radial-gradient(circle at var(--sx, 50%) var(--sy, 50%), rgb(255 255 255 / 0.18), transparent 55%)';
const TILT_STYLE: CSSProperties = { transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' };

// Spring curve for the holo flip: a linear() easing sampled from a spring, so
// the card overshoots slightly on both sides of the 180° flip.
const HOLO_FLIP_TRANSITION =
  'transform 700ms linear(0,0.055,0.193,0.378,0.577,0.767,0.93,1.056,1.142,1.19,1.205,1.195,1.167,1.13,1.089,1.05,1.016,0.99,0.972,0.961,0.958,0.96,0.965,0.973,0.981,0.989,0.996,1.002,1.006,1.008,1)';

export const RARITY_TEXT: Record<Rarity, string> = {
  common: 'text-common',
  rare: 'text-rare',
  epic: 'text-epic',
  legendary: 'text-legendary',
  mythic: 'text-mythic',
  unique: 'text-unique',
};

export const RARITY_DOT: Record<Rarity, string> = {
  common: 'bg-common',
  rare: 'bg-rare',
  epic: 'bg-epic',
  legendary: 'bg-legendary',
  mythic: 'bg-mythic',
  unique: 'bg-unique',
};


interface CardFlipProps {
  card: PulledCard;
  flipped: boolean;
  onFlip: () => void;
  holo?: boolean;
  wrapped?: boolean;
}

export default function CardFlip({ card, flipped, onFlip, holo = false, wrapped = false }: CardFlipProps) {
  const { creature } = card;
  const tiltRef = useTilt<HTMLDivElement>();

  // Holo is a fully separate code path: spring tilt, foil front, edge layers.
  if (holo) {
    return <HoloCardFlip card={card} flipped={flipped} onFlip={onFlip} wrapped={wrapped} />;
  }

  return (
    <div className="flex w-full flex-col items-center gap-6 lg:flex-row lg:justify-center lg:gap-12">
      <div className="flex shrink-0 flex-col items-center gap-6">
        <div className="animate-card-in relative w-[min(86vw,calc(64svh*2/3),400px)] aspect-[2/3] [perspective:1200px]">
          <div ref={tiltRef} className="group relative size-full [transform-style:preserve-3d]" style={TILT_STYLE}>
            <div
              className="relative size-full transition-transform duration-[600ms] ease-out [transform-style:preserve-3d]"
              style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            >
              <CardBack card={card} flipped={flipped} onFlip={onFlip} />
              <CardFront name={creature.name} image={creature.image} />
            </div>
          </div>
        </div>
        {flipped ? null : (
          <button
            type="button"
            onClick={onFlip}
            className="cursor-pointer rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-mist transition-colors hover:text-silver focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
          >
            {copy.reveal.tapToReveal}
          </button>
        )}
      </div>
      {flipped ? <CardInfo card={card} wrapped={wrapped} /> : null}
    </div>
  );
}

interface HoloCardFlipProps {
  card: PulledCard;
  flipped: boolean;
  onFlip: () => void;
  wrapped?: boolean;
}

function HoloCardFlip({ card, flipped, onFlip, wrapped = false }: HoloCardFlipProps) {
  const { creature } = card;
  const tiltRef = useSpringTilt<HTMLDivElement>();
  // Once flipped, clicking the card opens it large (same view as the All cards page).
  const [enlarged, setEnlarged] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-6 lg:flex-row lg:justify-center lg:gap-12">
      <div className="flex shrink-0 flex-col items-center gap-6">
        <div
          onClick={flipped ? () => setEnlarged(true) : undefined}
          className={`animate-card-in relative w-[min(86vw,calc(64svh*2/3),400px)] aspect-[2/3] [perspective:1200px] ${flipped ? 'cursor-zoom-in' : ''}`}
        >
          <div ref={tiltRef} className="group relative size-full [transform-style:preserve-3d]" style={TILT_STYLE}>
            <div
              className="relative size-full [transform-style:preserve-3d]"
              style={{
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: HOLO_FLIP_TRANSITION,
              }}
            >
              {/* Stacked dark copies behind the card: real thickness while tilting.
                  (pointer: coarse) renders only the first one, via CSS. */}
              {[-1, 0, 1].map((n) => (
                <i key={n} aria-hidden className="holo-edge" style={{ transform: `translateZ(${n * 1.5}px)` }} />
              ))}
              {/* Faces sit outside the slab stack (±3px) so neither side is covered after the flip. */}
              <CardBack card={card} flipped={flipped} onFlip={onFlip} depth={3} />
              <HoloCardFront name={creature.name} image={creature.image} rarity={card.rarity} />
            </div>
          </div>
        </div>
        {flipped ? null : (
          <button
            type="button"
            onClick={onFlip}
            className="cursor-pointer rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-mist transition-colors hover:text-silver focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
          >
            {copy.reveal.tapToReveal}
          </button>
        )}
      </div>
      {flipped ? <CardInfo card={card} wrapped={wrapped} /> : null}
      {enlarged ? <CardLightbox creature={creature} onClose={() => setEnlarged(false)} /> : null}
    </div>
  );
}

interface CardBackProps {
  card: PulledCard;
  flipped: boolean;
  onFlip: () => void;
  depth?: number;
}

function CardBack({ card, flipped, onFlip, depth }: CardBackProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!flipped) onFlip();
    }
  }

  return (
    <div
      role="button"
      tabIndex={flipped ? -1 : 0}
      aria-label={copy.reveal.flipLabel}
      aria-disabled={flipped || undefined}
      onClick={() => {
        if (!flipped) onFlip();
      }}
      onKeyDown={handleKeyDown}
      style={depth ? { transform: `translateZ(${depth}px)` } : undefined}
      className="@container absolute inset-0 cursor-pointer [backface-visibility:hidden] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eye"
    >
      <div className="absolute left-1/2 top-[49.2%] aspect-square w-[62.8%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote GitHub avatar, no remote image config */}
        <img src={card.avatarUrl} alt="" className="size-full object-cover" />
      </div>
      <Image
        src="/packaging/card-back-v2.png"
        alt=""
        fill
        sizes="(min-width: 768px) 420px, 62vw"
        className="pointer-events-none object-contain"
      />
      {/* card-back-v2.png has no handle baked in; the handle is drawn here, between the avatar ring and the divider. */}
      <div className="absolute inset-x-[14%] top-[74.5%] flex h-[7%] items-center justify-center">
        <span className="truncate bg-gradient-to-b from-white via-silver to-mist bg-clip-text font-display text-[6.2cqw] font-semibold tracking-wide text-transparent">
          @{card.login}
        </span>
      </div>
    </div>
  );
}

interface CardFrontProps {
  name: string;
  image: string;
}

function CardFront({ name, image }: CardFrontProps) {
  return (
    <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
      <div className="absolute inset-[7.1%_8.7%_8.8%_8.7%]">
        <Image src={image} alt={name} fill sizes="(min-width: 768px) 360px, 50vw" className="object-cover" />
      </div>
      <Image
        src="/packaging/sleeve.png"
        alt=""
        fill
        sizes="(min-width: 768px) 420px, 62vw"
        className="pointer-events-none object-contain"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-200 group-data-[tilting=true]:opacity-100"
        style={{ background: SHEEN_BACKGROUND }}
      />
    </div>
  );
}

interface CardInfoProps {
  card: PulledCard;
  wrapped?: boolean;
}

function CardInfo({ card, wrapped = false }: CardInfoProps) {
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [preparing, setPreparing] = useState(false);
  const [canShare, setCanShare] = useState(false);
  // The composed card PNG, kicked off at mount so navigator.share can run
  // inside the user gesture before composing moves it out of the gesture.
  const composingRef = useRef<Promise<Blob> | null>(null);
  const { creature, rarity, stats, login } = card;
  const rarityName = copy.rarities[rarity].name;
  const slug = creature.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only feature check after mount
      setCanShare(true);
    }
  }, []);

  useEffect(() => {
    // Safari requires navigator.share to run inside the user gesture, so
    // compose as early as possible and keep the promise for handleShare.
    composingRef.current = composeCard(card);
    // Composing errors are handled in handleShare, which falls back to a
    // text-only share; swallow them here to keep the promise unhandled-free.
    composingRef.current.catch(() => {});
  }, [card]);

  function handleShareOnX() {
    const shareUrl = `${window.location.origin}/u/${encodeURIComponent(login)}`;
    const text = copy.reveal.shareText(creature.name, rarityName);
    window.open(
      'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(shareUrl),
      '_blank',
      'noopener,noreferrer'
    );
  }

  async function handleCopyLink() {
    const shareUrl = `${window.location.origin}/u/${encodeURIComponent(login)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareState('copied');
    } catch {
      setShareState('failed');
    }
  }

  async function handleShare() {
    const shareUrl = `${window.location.origin}/u/${encodeURIComponent(login)}`;
    const text = copy.reveal.shareText(creature.name, rarityName);
    if (preparing) return;
    setPreparing(true);
    try {
      // Start composing now if the mount-time warm-up has not run.
      composingRef.current ??= composeCard(card);
      const blob = await composingRef.current;
      const file = new File([blob], `commit-creatures-${login}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        // Some apps drop `url` when files are present, so put it in the text.
        await navigator.share({
          files: [file],
          title: 'Commit Creatures',
          text: `${text} ${shareUrl}`,
        });
      } else {
        await navigator.share({ title: 'Commit Creatures', text, url: shareUrl });
      }
    } catch (error) {
      if ((error as { name?: string })?.name === 'AbortError') {
        return;
      }
      // Composing or the file share failed: fall back to a text-only share.
      try {
        await navigator.share({ title: 'Commit Creatures', text, url: shareUrl });
      } catch (fallbackError) {
        if ((fallbackError as { name?: string })?.name === 'AbortError') {
          return;
        }
      }
    } finally {
      setPreparing(false);
    }
  }

  function saveBlob(href: string, filename: string) {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function downloadCard() {
    if (preparing) return;
    setPreparing(true);
    try {
      const blob = await composeCard(card);
      const url = URL.createObjectURL(blob);
      saveBlob(url, `commit-creatures-${login}-${creature.id}.png`);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Composing failed: fall back to the raw creature image.
      saveBlob(creature.image, `${login}-${slug}.webp`);
    } finally {
      setPreparing(false);
    }
  }

  const statItems = [
    { label: copy.stats.contributions, value: stats.contributions },
    { label: copy.stats.mergedPrs, value: stats.mergedPrs },
    { label: copy.stats.longestStreak, value: stats.longestStreak },
    { label: copy.stats.activeDays, value: stats.activeDays },
    { label: copy.stats.bestMonth, value: bestMonth(stats.days) ?? '—' },
    { label: copy.stats.bestDay, value: bestWeekday(stats.days) ?? '—' },
  ];

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 text-center">
      <div>
        <p className={`font-mono text-xs uppercase tracking-[0.2em] ${RARITY_TEXT[rarity]}`}>
          {rarityName}
        </p>
        <h2 className="mt-1 font-display text-3xl text-silver">{creature.name}</h2>
      </div>
      {wrapped ? (
        <WrappedStats stats={stats} rarity={rarity} />
      ) : (
        <dl className="grid w-full grid-cols-3 gap-x-2 gap-y-4 font-mono tabular-nums">
          {statItems.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <dt className="text-[10px] uppercase tracking-wider text-mist">{item.label}</dt>
              <dd className="text-sm text-silver">{typeof item.value === 'number' ? item.value.toLocaleString('en-US') : item.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {/* Buttons share the stats grid width and split it evenly, so both blocks line up edge to edge. */}
      <div className="flex w-full gap-2 [&>button]:flex-1 [&>button]:whitespace-nowrap [&>button]:px-2">
        <button type="button" onClick={handleShareOnX} className={BUTTON_CLASS}>
          {copy.reveal.shareOnX}
        </button>
        <button type="button" onClick={handleCopyLink} className={BUTTON_CLASS}>
          {copy.reveal.copyLink}
        </button>
        {canShare ? (
          <button type="button" onClick={handleShare} disabled={preparing} className={BUTTON_CLASS}>
            {copy.reveal.share}
          </button>
        ) : null}
        <button type="button" onClick={downloadCard} disabled={preparing} className={BUTTON_CLASS}>
          {preparing ? copy.reveal.preparingCard : copy.reveal.downloadCard}
        </button>
      </div>
      <p role="status" className="min-h-5 font-mono text-xs text-mist">
        {shareState === 'copied' ? copy.reveal.copied : null}
        {shareState === 'failed' ? copy.reveal.copyFailed : null}
      </p>
    </div>
  );
}
