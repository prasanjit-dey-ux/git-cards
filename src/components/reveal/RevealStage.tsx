'use client';

import { useEffect, useRef, useState } from 'react';
import { copy } from '@/content/copy';
import type { PulledCard } from '@/interfaces/card';
import CardFlip from './CardFlip';
import PackSlice from './PackSlice';
import { LightBuild, LightFlash, RevealVideo, type FlashPhase } from './RevealVideo';

type Stage = 'pack' | 'tearing' | 'video' | 'back' | 'flipped';

const TEAR_MS = 700;
const FLASH_AT_S = 3.6;
const FLASH_PEAK_MS = 120;
const VIDEO_TIMEOUT_MS = 4500;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface RevealStageProps {
  card: PulledCard;
  onClose: () => void;
}

export default function RevealStage({ card, onClose }: RevealStageProps) {
  const [stage, setStage] = useState<Stage>(() => (prefersReducedMotion() ? 'back' : 'pack'));
  const [flash, setFlash] = useState<FlashPhase>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Tearing lasts TEAR_MS, then the video plays.
  useEffect(() => {
    if (stage !== 'tearing') return;
    const timer = window.setTimeout(() => setStage('video'), TEAR_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Video stage: play from frame 0, advance at the flash mark, on end, on error, or on timeout.
  useEffect(() => {
    if (stage !== 'video') return;
    const video = videoRef.current;
    let done = false;
    let frame = 0;

    const finish = (withFlash: boolean) => {
      if (done) return;
      done = true;
      if (withFlash) setFlash('peak');
      setStage('back');
    };
    const tick = () => {
      if (done) return;
      if (video && video.currentTime >= FLASH_AT_S) {
        finish(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const onEnded = () => finish(false);
    const onError = () => finish(false);
    const timeout = window.setTimeout(() => finish(false), VIDEO_TIMEOUT_MS);

    if (video) {
      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);
      video.currentTime = 0;
      video.play().then(
        () => {
          frame = requestAnimationFrame(tick);
        },
        () => finish(false),
      );
    }

    return () => {
      done = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      video?.removeEventListener('ended', onEnded);
      video?.removeEventListener('error', onError);
    };
  }, [stage]);

  // The white flash holds at full opacity for FLASH_PEAK_MS, then fades out.
  useEffect(() => {
    if (flash !== 'peak') return;
    const timer = window.setTimeout(() => setFlash('fade'), FLASH_PEAK_MS);
    return () => window.clearTimeout(timer);
  }, [flash]);

  function handleTear() {
    setStage((current) => (current === 'pack' ? 'tearing' : current));
  }

  function handleSkip() {
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration)) video.currentTime = video.duration;
    setStage('back');
  }

  function handleFlip() {
    setStage((current) => (current === 'back' ? 'flipped' : current));
  }

  const showPack = stage === 'pack' || stage === 'tearing';
  const showCard = stage === 'back' || stage === 'flipped';

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={copy.reveal.dialogLabel}
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-hidden bg-ink text-silver outline-none"
    >
      <RevealVideo videoRef={videoRef} />
      <div className="absolute inset-0 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 pb-24 pt-20">
          {showPack ? <PackSlice phase={stage === 'tearing' ? 'tearing' : 'pack'} onTear={handleTear} /> : null}
          {showCard ? (
            <CardFlip card={card} flipped={stage === 'flipped'} onFlip={handleFlip} onAgain={onClose} />
          ) : null}
        </div>
      </div>
      {stage === 'video' ? <LightBuild /> : null}
      <LightFlash phase={flash} />
      {stage === 'video' ? (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute bottom-4 right-4 z-20 rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-mist transition-colors hover:text-silver focus-visible:outline-2 focus-visible:outline-eye"
        >
          {copy.reveal.skip}
        </button>
      ) : null}
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-20 rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-mist transition-colors hover:text-silver focus-visible:outline-2 focus-visible:outline-eye"
      >
        {copy.reveal.close}
      </button>
    </div>
  );
}
