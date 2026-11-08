import { copy } from '@/content/copy';
import type { PulledCard, Rarity } from '@/interfaces/card';

// Raw colour values for canvas, which cannot read CSS variables.
// Mirrors the @theme tokens in src/app/globals.css. Keep in sync.
const COLORS = {
  ink: '#050912', // --color-ink
  silver: '#d9e2ee', // --color-silver
  mist: '#8a98ad', // --color-mist
  shade: 'rgba(5, 9, 18, 0.85)', // ink at 85% for the bottom fade
  rarity: {
    common: '#b58a5a', // --color-common
    rare: '#7fd6c2', // --color-rare
    epic: '#b07cf0', // --color-epic
    legendary: '#f0c45a', // --color-legendary
    mythic: '#ff5f7a', // --color-mythic
    unique: '#c9b8ff', // --color-unique
  } satisfies Record<Rarity, string>,
} as const;

const WIDTH = 1080;
const HEIGHT = 1350; // 4:5, suits X and Instagram

const CARD_W = 600; // 2:3 card box
const CARD_H = 900;
const CARD_X = (WIDTH - CARD_W) / 2;
const CARD_Y = 90;

// Sleeve window, as fractions of the card box. Matches CardFlip's CardFront inset.
const WINDOW_LEFT = 0.087;
const WINDOW_RIGHT = 0.087;
const WINDOW_TOP = 0.071;
const WINDOW_BOTTOM = 0.088;

const CENTER_X = WIDTH / 2;

function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

// Draw `img` into the rect (x, y, w, h), cropping to fill like object-fit: cover.
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function readFontFamily(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  // letterSpacing is missing in older engines; the label still draws without it.
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value;
  }
}

/** Compose a shareable 1080x1350 PNG of the pulled card. Client-side only. */
export async function composeCard(card: PulledCard): Promise<Blob> {
  await document.fonts.ready;

  const display = readFontFamily('--font-cinzel', 'Cinzel, serif');
  const mono = readFontFamily('--font-plex-mono', 'monospace');

  const [background, creature, sleeve] = await Promise.all([
    loadImage('/bg/hero.webp'),
    loadImage(card.creature.image),
    loadImage('/packaging/sleeve.png'),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Background: cover-fit, then fade to ink over the bottom 40%.
  drawCover(ctx, background, 0, 0, WIDTH, HEIGHT);
  const fade = ctx.createLinearGradient(0, HEIGHT * 0.6, 0, HEIGHT);
  fade.addColorStop(0, 'rgba(5, 9, 18, 0)');
  fade.addColorStop(1, COLORS.shade);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 2. Card: creature in the sleeve window, then the sleeve over the full box.
  const winX = CARD_X + CARD_W * WINDOW_LEFT;
  const winY = CARD_Y + CARD_H * WINDOW_TOP;
  const winW = CARD_W * (1 - WINDOW_LEFT - WINDOW_RIGHT);
  const winH = CARD_H * (1 - WINDOW_TOP - WINDOW_BOTTOM);
  drawCover(ctx, creature, winX, winY, winW, winH);
  ctx.drawImage(sleeve, CARD_X, CARD_Y, CARD_W, CARD_H);

  // 3. Caption under the card.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const rarityLabel = copy.rarities[card.rarity].name.toUpperCase();
  ctx.fillStyle = COLORS.rarity[card.rarity];
  ctx.font = `26px ${mono}`;
  setLetterSpacing(ctx, '6px');
  ctx.fillText(rarityLabel, CENTER_X, 1058);

  ctx.fillStyle = COLORS.silver;
  ctx.font = `44px ${display}`;
  setLetterSpacing(ctx, '2px');
  ctx.fillText(`@${card.login} · 2026`, CENTER_X, 1126);

  ctx.fillStyle = COLORS.mist;
  ctx.font = `26px ${mono}`;
  setLetterSpacing(ctx, '0px');
  const { commits, mergedPrs, reviews } = card.stats;
  const statsLine = [
    `${commits.toLocaleString('en-US')} commits`,
    `${mergedPrs.toLocaleString('en-US')} merged PRs`,
    `${reviews.toLocaleString('en-US')} reviews`,
  ].join(' · ');
  ctx.fillText(statsLine, CENTER_X, 1180);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas export failed'));
    }, 'image/png');
  });
}
