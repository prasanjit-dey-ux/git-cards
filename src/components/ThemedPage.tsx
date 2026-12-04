'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { useSavedTheme } from '@/components/theme';

const BACKDROP = { default: '/bg/hero.webp', eclipse: '/bg/eclipse.webp' } as const;

// Page shell for routes outside the pull flow: applies the saved theme's tokens and its fixed nebula backdrop.
export default function ThemedPage({ children }: { children: ReactNode }) {
  const theme = useSavedTheme() ?? 'default';
  return (
    <main data-theme={theme} className="relative isolate min-h-svh">
      <div aria-hidden="true" className="fixed inset-0 -z-10">
        <Image src={BACKDROP[theme]} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-ink/55" />
      </div>
      {children}
    </main>
  );
}
