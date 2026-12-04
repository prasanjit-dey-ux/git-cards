'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { getImageProps } from 'next/image';
import Hero from '@/components/hero/Hero';
import HeroCentered from '@/components/hero/HeroCentered';
import RevealStage from '@/components/reveal/RevealStage';
import { copy } from '@/content/copy';
import type { CardError, PulledCard } from '@/interfaces/card';
import { THEME_ART, ThemeProvider, type Theme } from '@/components/theme';

const MIN_ANALYSIS_MS = 1800;
const PRELOAD_TIMEOUT_MS = 8000;

type Status = 'idle' | 'loading' | 'error' | 'result';
type Outcome = { ok: true; card: PulledCard } | { ok: false; message: string };

interface PullFlowProps {
  variant: 'split' | 'center';
  holo?: boolean;
  wrapped?: boolean;
  bg?: 'default' | 'eclipse';
}

function subscribeTheme(onChange: () => void) {
  window.addEventListener('theme-change', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener('theme-change', onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readSavedTheme(): Theme | null {
  const v = window.localStorage.getItem('theme');
  return v === 'default' || v === 'eclipse' ? v : null;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function preloadImage(src: string, sizes?: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    if (sizes) {
      // Mirror the exact URL/srcset next/image will request so the browser cache is hit.
      const { props } = getImageProps({ src, alt: '', fill: true, sizes });
      img.sizes = props.sizes ?? '';
      img.srcset = props.srcSet ?? '';
      img.src = props.src;
    } else {
      img.src = src;
    }
  });
}

async function requestCard(handle: string): Promise<Outcome> {
  try {
    const res = await fetch(`/api/card?user=${encodeURIComponent(handle)}`, { cache: 'no-store' });
    const data = (await res.json()) as PulledCard | CardError;
    if (!res.ok || 'error' in data) {
      const code = 'error' in data ? data.error : 'upstream';
      return { ok: false, message: copy.errors[code] };
    }
    return { ok: true, card: data };
  } catch {
    return { ok: false, message: copy.errors.network };
  }
}

export default function PullFlow({ variant, holo = false, wrapped = false, bg: initialBg = 'default' }: PullFlowProps) {
  // The site-wide theme pick (TopNav switcher) is remembered on this device.
  const saved = useSyncExternalStore(subscribeTheme, readSavedTheme, () => null);
  const bg: Theme = saved ?? initialBg;

  function changeTheme(next: Theme) {
    window.localStorage.setItem('theme', next);
    window.dispatchEvent(new Event('theme-change'));
  }
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [card, setCard] = useState<PulledCard | null>(null);

  useEffect(() => {
    // Same for every card, so fetch them while the user is still typing their handle.
    const warm = () => {
      void preloadImage(THEME_ART[bg].cardBack, '(min-width: 768px) 420px, 62vw');
      void preloadImage(THEME_ART[bg].sleeve, '(min-width: 768px) 420px, 62vw');
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm);
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(warm, 300);
    return () => window.clearTimeout(t);
  }, [bg]);

  async function handleSubmit(handle: string) {
    setStatus('loading');
    setMessage(null);
    const started = Date.now();
    const outcome = await requestCard(handle);
    const remaining = MIN_ANALYSIS_MS - (Date.now() - started);
    if (remaining > 0) await wait(remaining);

    if (outcome.ok) {
      const c = outcome.card;
      await Promise.race([
        Promise.all([
          preloadImage(c.creature.image, '(min-width: 768px) 360px, 50vw'),
          preloadImage(THEME_ART[bg].cardBack, '(min-width: 768px) 420px, 62vw'),
          preloadImage(THEME_ART[bg].sleeve, '(min-width: 768px) 420px, 62vw'),
          preloadImage(c.avatarUrl),
        ]),
        wait(PRELOAD_TIMEOUT_MS),
      ]);
      setCard(outcome.card);
      setStatus('result');
    } else {
      setMessage(outcome.message);
      setStatus('error');
    }
  }

  function handleClose() {
    setCard(null);
    setStatus('idle');
    // Runs after the overlay unmounts and the hero is interactive again.
    requestAnimationFrame(() => {
      document.querySelector<HTMLInputElement>('input[name="handle"]')?.focus();
    });
  }

  const heroProps = {
    busy: status === 'loading',
    error: status === 'error' ? message : null,
    onSubmit: handleSubmit,
  };
  const revealOpen = status === 'result' && card !== null;

  return (
    <ThemeProvider value={bg}>
      <main data-theme={bg} className="relative min-h-svh">
        <div inert={revealOpen}>
          {variant === 'center' ? <HeroCentered {...heroProps} /> : <Hero {...heroProps} bg={bg} onThemeChange={changeTheme} />}
        </div>
        {revealOpen ? <RevealStage card={card} onClose={handleClose} holo={holo} wrapped={wrapped} bg={bg} /> : null}
      </main>
    </ThemeProvider>
  );
}
