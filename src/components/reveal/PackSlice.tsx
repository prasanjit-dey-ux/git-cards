'use client';

import Image from 'next/image';
import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { copy } from '@/content/copy';
import { useThemeArt } from '@/components/theme';

const TEAR_Y = 0.07;
const DRAG_ZONE = 0.16;
const TEAR_COVERAGE = 0.6;
const MAX_TILT_DEG = 2;
const IMAGE_SIZES = '(min-width: 768px) 420px, 62vw';


type TearDir = 1 | -1;

interface Line {
  start: number;
  end: number;
}

interface PackSliceProps {
  // 'residue' is the torn body lingering (and fading) during the video stage.
  phase: 'pack' | 'tearing' | 'residue';
  onTear: () => void;
  avatarUrl?: string;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function PackSlice({ phase, onTear, avatarUrl }: PackSliceProps) {
  const art = useThemeArt();
  const PACK_ART = art.pack;
  const [line, setLine] = useState<Line | null>(null);
  const [dragging, setDragging] = useState(false);
  const [tearDir, setTearDir] = useState<TearDir>(1);
  const tearing = phase === 'tearing';
  const torn = phase !== 'pack';

  function pointerFraction(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (torn) return;
    const { x, y } = pointerFraction(event);
    if (y < 0 || y > DRAG_ZONE || x < 0 || x > 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setLine({ start: x, end: x });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging || !line) return;
    const { x } = pointerFraction(event);
    setLine({ start: line.start, end: Math.min(1, Math.max(0, x)) });
  }

  function handlePointerUp() {
    if (!dragging || !line) return;
    setDragging(false);
    if (Math.abs(line.end - line.start) >= TEAR_COVERAGE) {
      setTearDir(line.end >= line.start ? 1 : -1);
      setLine(null);
      onTear();
      return;
    }
    // Retract: collapse the line back to where the drag started.
    setLine({ start: line.start, end: line.start });
  }

  function tearFromControl() {
    setTearDir(1);
    onTear();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!torn) tearFromControl();
    }
  }

  const lo = line ? Math.min(line.start, line.end) : 0;
  const width = line ? Math.abs(line.end - line.start) : 0;
  const direction = line && line.end !== line.start ? (line.end > line.start ? 1 : -1) : 0;
  const tilt =
    dragging && !prefersReducedMotion()
      ? direction * MAX_TILT_DEG * Math.min(1, width / TEAR_COVERAGE)
      : 0;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {torn ? null : (
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
          {copy.reveal.sliceHint}
        </p>
      )}
      <div
        role="button"
        tabIndex={torn ? -1 : 0}
        aria-label={copy.reveal.packLabel}
        aria-disabled={torn || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        style={{ '--tear-dir': tearDir } as CSSProperties}
        className="relative w-[min(80vw,calc(66svh*2/3),400px)] aspect-[2/3] touch-none select-none animate-pack-drop focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eye"
      >
        <div
          className={`absolute inset-0 ${dragging ? '' : 'transition-transform duration-200'}`}
          style={{ transform: `rotate(${tilt}deg)` }}
        >
          {torn ? null : (
            <Image src={PACK_ART.whole} alt="" fill priority sizes={IMAGE_SIZES} className="pointer-events-none object-contain" />
          )}

          {/* Stacked pieces are mounted in the pack phase too, hidden, so they are preloaded before the tear. */}
          <div
            className={`absolute inset-0 ${
              phase === 'pack'
                ? 'invisible'
                : phase === 'tearing'
                  ? 'motion-safe:animate-tear-body motion-reduce:animate-tear-fade'
                  : 'motion-safe:animate-tear-residue motion-reduce:animate-tear-fade'
            }`}
          >
            <div className={`absolute inset-0 ${tearing ? 'motion-safe:animate-pack-shake' : ''}`}>
              <Image src={PACK_ART.body} alt="" fill priority={!torn} sizes={IMAGE_SIZES} className="pointer-events-none object-contain" />
              <Image
                src={PACK_ART.bodyGlow}
                alt=""
                fill
                sizes={IMAGE_SIZES}
                className={`pointer-events-none object-contain ${torn ? 'animate-tear-glow' : 'opacity-0'}`}
              />
              {PACK_ART.cover ? (
                <>
                  {/* Card back rises out of the pack: drawn between the open body (behind) and its front panel (in front). */}
                  <div
                    className={`absolute left-[6.05%] top-[-15.3%] aspect-[2/3] w-[87.9%] ${torn ? 'motion-safe:animate-card-rise' : 'invisible'}`}
                  >
                    {avatarUrl ? (
                      <div className="absolute left-1/2 top-[49.2%] aspect-square w-[62.8%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
                        {/* eslint-disable-next-line @next/next/no-img-element -- remote GitHub avatar, no remote image config */}
                        <img src={avatarUrl} alt="" className="size-full object-cover" />
                      </div>
                    ) : null}
                    <Image src={art.cardBack} alt="" fill sizes={IMAGE_SIZES} className="pointer-events-none object-contain" />
                  </div>
                  <Image src={PACK_ART.cover} alt="" fill sizes={IMAGE_SIZES} className="pointer-events-none object-contain" />
                </>
              ) : null}
            </div>
          </div>
          <div
            className={`absolute inset-0 ${
              tearing ? 'motion-safe:animate-tear-strip motion-reduce:animate-tear-fade' : 'invisible'
            }`}
          >
            <Image src={PACK_ART.strip} alt="" fill priority={!torn} sizes={IMAGE_SIZES} className="pointer-events-none object-contain" />
            <Image
              src={PACK_ART.stripGlow}
              alt=""
              fill
              sizes={IMAGE_SIZES}
              className={`pointer-events-none object-contain ${torn ? 'animate-tear-glow' : 'opacity-0'}`}
            />
          </div>

          {torn ? null : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-px"
              style={{ top: `${TEAR_Y * 100}%` }}
            >
              <div
                className={`brush-stroke absolute ${dragging ? '' : 'transition-[width,left] duration-200'}`}
                style={{ left: `${lo * 100}%`, width: `${width * 100}%` }}
              />
            </div>
          )}

          {/* Swipe hint: a fingertip draws a white line across the tear line, fades, repeats. Hidden while dragging. */}
          {torn || line ? null : (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-[8%]" style={{ top: `${TEAR_Y * 100}%` }}>
              <div className="slice-hint-line brush-stroke absolute left-0 w-full" />
              <div className="slice-hint-tip absolute -top-[9px] size-[18px] rounded-full border border-silver/80 bg-silver/30" />
            </div>
          )}

          {torn ? null : (
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              style={{ height: `${DRAG_ZONE * 100}%` }}
            />
          )}
        </div>
      </div>
      {torn ? null : (
        <button
          type="button"
          onClick={tearFromControl}
          className="rounded-md btn-control bg-ink-2 px-5 py-2.5 font-sans text-sm text-silver transition-[filter,box-shadow] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
        >
          {copy.reveal.tearButton}
        </button>
      )}
    </div>
  );
}
