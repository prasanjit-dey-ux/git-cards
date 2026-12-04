'use client';

import { useEffect, useRef, useState } from 'react';
import { copy } from '@/content/copy';
import type { PulledCard } from '@/interfaces/card';
import CardFlip from './CardFlip';
import PackSlice from './PackSlice';
import { RevealVideo } from './RevealVideo';

type Stage = 'pack' | 'tearing' | 'video' | 'back' | 'flipped';

const TEAR_MS = 700;
// Card lands while the torn pack is still fading (residue 1.4s), so the screen is never empty.
const CARD_AT_S = 1.2;
const VIDEO_TIMEOUT_MS = 3000;
// While the card back waits for a tap, the nebula keeps moving by looping the video's last stretch.
const IDLE_LOOP_S = 2.5;
const FOCUSABLE_SELECTOR =
  'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"]),input';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface RevealStageProps {
  card: PulledCard;
  onClose: () => void;
  holo?: boolean;
  wrapped?: boolean;
  bg?: 'default' | 'eclipse';
}

export default function RevealStage({ card, onClose, holo = false, wrapped = false, bg = 'default' }: RevealStageProps) {
  const [stage, setStage] = useState<Stage>(() => (prefersReducedMotion() ? 'back' : 'pack'));
  const videoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      // Focus trap: keep Tab / Shift+Tab inside the dialog, wrapping at both ends.
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      if (event.shiftKey) {
        if (active === first || active === dialog || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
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

  // Video stage: play from frame 0, reveal the card at CARD_AT_S, on end, on error, or on timeout.
  useEffect(() => {
    if (stage !== 'video') return;
    const video = videoRef.current;
    let done = false;
    let frame = 0;

    const finish = () => {
      if (done) return;
      done = true;
      setStage('back');
    };
    const tick = () => {
      if (done) return;
      if (video && video.currentTime >= CARD_AT_S) {
        finish();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const onEnded = () => finish();
    const onError = () => finish();
    const timeout = window.setTimeout(() => finish(), VIDEO_TIMEOUT_MS);

    if (video) {
      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);
      video.currentTime = 0;
      video.play().then(
        () => {
          frame = requestAnimationFrame(tick);
        },
        () => finish(),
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

  // Card back on screen: keep the background alive until the flip by looping the tail of the video.
  // After the flip the video plays out and rests on its last frame.
  useEffect(() => {
    if (stage !== 'back') return;
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;

    const loopStart = () => Math.max(0, (video.duration || 0) - IDLE_LOOP_S);
    const restart = () => {
      video.currentTime = loopStart();
      video.play().catch(() => {});
    };
    const onTime = () => {
      if (Number.isFinite(video.duration) && video.currentTime >= video.duration - 0.08) restart();
    };
    video.addEventListener('ended', restart);
    video.addEventListener('timeupdate', onTime);
    if (video.ended) restart();
    return () => {
      video.removeEventListener('ended', restart);
      video.removeEventListener('timeupdate', onTime);
    };
  }, [stage]);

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

  const showCard = stage === 'back' || stage === 'flipped';
  // The torn pack body stays on screen through the video stage, then fades (see PackSlice 'residue').
  const packPhase = stage === 'pack' ? 'pack' : stage === 'tearing' ? 'tearing' : 'residue';

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={copy.reveal.dialogLabel}
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-hidden bg-ink text-silver outline-none"
    >
      <RevealVideo videoRef={videoRef} bg={bg} />
      <div className="absolute inset-0 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 pb-24 pt-20 lg:max-w-5xl">
          {showCard ? null : <PackSlice phase={packPhase} onTear={handleTear} avatarUrl={card.avatarUrl} />}
          {showCard ? (
            <CardFlip card={card} flipped={stage === 'flipped'} onFlip={handleFlip} holo={holo} wrapped={wrapped} />
          ) : null}
        </div>
      </div>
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
        className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-md btn-control bg-ink-2 px-4 py-2.5 font-sans text-sm text-silver transition-[filter,box-shadow] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye sm:left-6 sm:top-6"
      >
        {copy.reveal.close}
      </button>
    </div>
  );
}
