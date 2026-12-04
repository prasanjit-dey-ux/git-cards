'use client';

import { createContext, useContext } from 'react';

export type Theme = 'default' | 'eclipse';

// Every themed asset in one place; the eclipse set is the violet repaint of the default pieces (same 640x960 framing).
export const THEME_ART = {
  default: {
    pack: {
      whole: '/packaging/pack/whole.webp',
      strip: '/packaging/pack/strip.webp',
      stripGlow: '/packaging/pack/strip-glow.webp',
      body: '/packaging/pack/body.webp',
      bodyGlow: '/packaging/pack/body-glow.webp',
      cover: null,
    },
    cardBack: '/packaging/card-back-v2.png',
    sleeve: '/packaging/sleeve.png',
  },
  eclipse: {
    pack: {
      whole: '/packaging/eclipse/whole.webp',
      strip: '/packaging/eclipse/strip.webp',
      stripGlow: '/packaging/eclipse/strip-glow.webp',
      body: '/packaging/eclipse/body.webp',
      bodyGlow: '/packaging/eclipse/body-glow.webp',
      // front panel of the open pack, so the card can rise out from inside it
      cover: '/packaging/eclipse/cover.webp',
    },
    cardBack: '/packaging/eclipse/card-back.webp',
    sleeve: '/packaging/eclipse/sleeve.webp',
  },
} as const;

const ThemeContext = createContext<Theme>('default');

export const ThemeProvider = ThemeContext.Provider;

export function useThemeArt() {
  return THEME_ART[useContext(ThemeContext)];
}
