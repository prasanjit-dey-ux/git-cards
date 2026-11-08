'use client';

import Image from 'next/image';
import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { copy } from '@/content/copy';

const TEAR_Y = 0.12;
const DRAG_ZONE = 0.18;
const TEAR_COVERAGE = 0.6;

interface Line {
  start: number;
  end: number;
}

interface PackSliceProps {
  phase: 'pack' | 'tearing';
  onTear: () => void;
}

export default function PackSlice({ phase, onTear }: PackSliceProps) {
  const [line, setLine] = useState<Line | null>(null);
  const [dragging, setDragging] = useState(false);
  const tearing = phase === 'tearing';

  function pointerFraction(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (tearing) return;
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
      setLine(null);
      onTear();
      return;
    }
    // Retract: collapse the line back to where the drag started.
    setLine({ start: line.start, end: line.start });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!tearing) onTear();
    }
  }

  const lo = line ? Math.min(line.start, line.end) : 0;
  const width = line ? Math.abs(line.end - line.start) : 0;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {tearing ? null : (
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
          {copy.reveal.sliceHint}
        </p>
      )}
      <div
        role="button"
        tabIndex={tearing ? -1 : 0}
        aria-label={copy.reveal.packLabel}
        aria-disabled={tearing || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative h-[min(70vh,600px)] aspect-[2/3] touch-none select-none animate-pack-drop focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eye"
      >
        {tearing ? (
          <>
            <div
              className="absolute inset-0 animate-tear-top"
              style={{ clipPath: `inset(0 0 ${(1 - TEAR_Y) * 100}% 0)` }}
            >
              <Image src="/packaging/booster.webp" alt="" fill sizes="(min-width: 768px) 420px, 62vw" className="object-contain" />
            </div>
            <div
              className="absolute inset-0 animate-tear-body"
              style={{ clipPath: `inset(${TEAR_Y * 100}% 0 0 0)` }}
            >
              <Image src="/packaging/booster.webp" alt="" fill sizes="(min-width: 768px) 420px, 62vw" className="object-contain" />
            </div>
          </>
        ) : (
          <Image src="/packaging/booster.webp" alt="" fill priority sizes="(min-width: 768px) 420px, 62vw" className="pointer-events-none object-contain" />
        )}
        {tearing ? null : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-px"
            style={{ top: `${TEAR_Y * 100}%` }}
          >
            <div
              className={`absolute top-0 h-px bg-silver shadow-[0_0_8px_var(--color-silver)] ${dragging ? '' : 'transition-[width,left] duration-200'}`}
              style={{ left: `${lo * 100}%`, width: `${width * 100}%` }}
            />
          </div>
        )}
      </div>
      {tearing ? null : (
        <button
          type="button"
          onClick={onTear}
          className="rounded-md border border-line bg-ink-2 px-5 py-2.5 font-sans text-sm text-silver transition-colors hover:border-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
        >
          {copy.reveal.tearButton}
        </button>
      )}
    </div>
  );
}
