import { copy } from '@/content/copy';
import type { PulledCard, Rarity } from '@/interfaces/card';

// Raw colour values for canvas, which cannot read CSS variables.
// Mirrors the @theme tokens in src/app/globals.css. Keep in sync.
const COLORS = {
  ink: '#050912', // --color-ink
  silver: '#d9e2ee', // --color-silver
  mist: '#8a98ad', // --color-mist
  eye: '#35e0a1', // --color-eye, contribution strip
  // Canvas-only tints, not tokens: background overlay, stat dividers, empty strip days.
  overlay: 'rgba(5, 9, 18, 0.55)', // ink at 55% over the whole background
  overlayBottom: 'rgba(5, 9, 18, 0.9)', // ink at 90% at the bottom edge
  divider: 'rgba(217, 226, 238, 0.15)', // silver at 15% between stat columns
  emptyDay: 'rgba(217, 226, 238, 0.06)', // silver at 6% for zero-contribution days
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
const HEIGHT = 1350; // 4:5, suits X, Instagram and LinkedIn
const MARGIN = 80;

const TOP_BAR_Y = 64;

const CARD_W = 440; // 2:3 card box
const CARD_H = 660;
const CARD_X = (WIDTH - CARD_W) / 2;
const CARD_Y = 130;

// Sleeve window, as fractions of the card box. Matches CardFlip's CardFront inset.
const WINDOW_LEFT = 0.087;
const WINDOW_RIGHT = 0.087;
const WINDOW_TOP = 0.071;
const WINDOW_BOTTOM = 0.088;

const AVATAR_SIZE = 64;
const AVATAR_GAP = 20;
const CAPTION_Y = 830; // vertical centre of the avatar row
const LOGIN_BASELINE = 847;
const RARITY_BASELINE = 912;

const STATS_Y = 1000; // big number baseline
const STATS_LABEL_Y = 1040;
const STAT_COLUMN_W = (WIDTH - MARGIN * 2) / 4;

const STRIP_Y = 1140;
const STRIP_W = WIDTH - MARGIN * 2;
const STRIP_GAP = 3;
const STRIP_RADIUS = 2;
const STRIP_ROWS = 7;

const FOOTER_Y = 1300;

const CENTER_X = WIDTH / 2;

function loadImage(src: string, crossOrigin?: 'anonymous'): Promise<HTMLImageElement> {
  const img = new Image();
  if (crossOrigin) img.crossOrigin = crossOrigin;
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

// Filled rounded rect, built from arcs so it works without ctx.roundRect typings.
function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

// Host shown in the footer, from the site URL without protocol or trailing slashes.
function siteHost(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  const host = raw ? raw.replace(/^https?:\/\//, '').replace(/\/+$/, '') : '';
  return host || 'commitcreatures.dev';
}

// 53 week columns x 7 rows, Sunday on top like GitHub. Non-zero days are shaded
// by quartile of the non-zero counts.
function drawContributionStrip(ctx: CanvasRenderingContext2D, days: number[], year: number) {
  const startDow = new Date(Date.UTC(year, 0, 1)).getUTCDay(); // Sunday = 0
  const weeks = Math.ceil((days.length + startDow) / STRIP_ROWS);
  const cell = (STRIP_W - (weeks - 1) * STRIP_GAP) / weeks;

  const active = days.filter((n) => n > 0).sort((a, b) => a - b);
  const at = (p: number) => active[Math.min(active.length - 1, Math.floor(p * active.length))] ?? 0;
  const q1 = at(0.25);
  const q2 = at(0.5);
  const q3 = at(0.75);
  const alphaFor = (n: number) => {
    if (n <= q1) return 0.25;
    if (n <= q2) return 0.45;
    if (n <= q3) return 0.7;
    return 1;
  };

  days.forEach((count, i) => {
    const slot = i + startDow;
    const col = Math.floor(slot / STRIP_ROWS);
    const row = slot % STRIP_ROWS;
    const x = MARGIN + col * (cell + STRIP_GAP);
    const y = STRIP_Y + row * (cell + STRIP_GAP);
    if (count > 0) {
      ctx.globalAlpha = alphaFor(count);
      ctx.fillStyle = COLORS.eye;
    } else {
      ctx.globalAlpha = 1;
      ctx.fillStyle = COLORS.emptyDay;
    }
    fillRoundRect(ctx, x, y, cell, cell, STRIP_RADIUS);
  });
  ctx.globalAlpha = 1;
}

/** Compose a shareable 1080x1350 PNG of the pulled card. Client-side only. */
export async function composeCard(card: PulledCard): Promise<Blob> {
  await document.fonts.ready;

  const display = readFontFamily('--font-cinzel', 'Cinzel, serif');
  const mono = readFontFamily('--font-plex-mono', 'monospace');

  const [background, creature, sleeve, avatar] = await Promise.all([
    loadImage('/bg/hero.webp'),
    loadImage(card.creature.image),
    loadImage('/packaging/sleeve.png'),
    // Avatar is optional: if it fails to load (CORS or network), skip it.
    loadImage(card.avatarUrl, 'anonymous').catch(() => null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Background: cover-fit, ink at 55% everywhere, ramping to 90% over the bottom 45%.
  drawCover(ctx, background, 0, 0, WIDTH, HEIGHT);
  const bandTop = HEIGHT * 0.55;
  ctx.fillStyle = COLORS.overlay;
  ctx.fillRect(0, 0, WIDTH, bandTop);
  const fade = ctx.createLinearGradient(0, bandTop, 0, HEIGHT);
  fade.addColorStop(0, COLORS.overlay);
  fade.addColorStop(1, COLORS.overlayBottom);
  ctx.fillStyle = fade;
  ctx.fillRect(0, bandTop, WIDTH, HEIGHT - bandTop);

  // 2. Card: creature in the sleeve window, then the sleeve over the full box.
  const winX = CARD_X + CARD_W * WINDOW_LEFT;
  const winY = CARD_Y + CARD_H * WINDOW_TOP;
  const winW = CARD_W * (1 - WINDOW_LEFT - WINDOW_RIGHT);
  const winH = CARD_H * (1 - WINDOW_TOP - WINDOW_BOTTOM);
  drawCover(ctx, creature, winX, winY, winW, winH);
  ctx.drawImage(sleeve, CARD_X, CARD_Y, CARD_W, CARD_H);

  // Top bar.
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.mist;
  ctx.font = `22px ${mono}`;
  setLetterSpacing(ctx, '6.6px');
  ctx.textAlign = 'left';
  ctx.fillText('COMMIT CREATURES', MARGIN, TOP_BAR_Y);
  ctx.textAlign = 'right';
  ctx.fillText(`${card.year} WRAPPED`, WIDTH - MARGIN, TOP_BAR_Y);

  // 3. Caption: avatar, handle, then rarity and creature name.
  const login = `@${card.login}`;
  ctx.font = `48px ${display}`;
  setLetterSpacing(ctx, '1px');
  const loginW = ctx.measureText(login).width;
  const rowW = avatar ? AVATAR_SIZE + AVATAR_GAP + loginW : loginW;
  const rowLeft = CENTER_X - rowW / 2;

  if (avatar) {
    const cx = rowLeft + AVATAR_SIZE / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, CAPTION_Y, AVATAR_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    drawCover(ctx, avatar, cx - AVATAR_SIZE / 2, CAPTION_Y - AVATAR_SIZE / 2, AVATAR_SIZE, AVATAR_SIZE);
    ctx.restore();
  }

  ctx.fillStyle = COLORS.silver;
  ctx.font = `48px ${display}`;
  setLetterSpacing(ctx, '1px');
  ctx.textAlign = 'left';
  ctx.fillText(login, rowLeft + (avatar ? AVATAR_SIZE + AVATAR_GAP : 0), LOGIN_BASELINE);

  const rarityLabel = copy.rarities[card.rarity].name.toUpperCase();
  const creatureLabel = card.creature.name.toUpperCase();
  ctx.fillStyle = COLORS.rarity[card.rarity];
  ctx.font = `24px ${mono}`;
  setLetterSpacing(ctx, '4.8px');
  ctx.textAlign = 'center';
  ctx.fillText(`${rarityLabel} · ${creatureLabel}`, CENTER_X, RARITY_BASELINE);

  // 4. Stats grid: four equal columns, thin dividers between them.
  const { contributions, mergedPrs, longestStreak, activeDays, days } = card.stats;
  const statItems = [
    { label: copy.stats.contributions, value: contributions.toLocaleString('en-US') },
    { label: copy.stats.mergedPrs, value: mergedPrs.toLocaleString('en-US') },
    { label: copy.stats.longestStreak, value: longestStreak.toLocaleString('en-US') },
    { label: copy.stats.activeDays, value: activeDays.toLocaleString('en-US') },
  ];

  ctx.fillStyle = COLORS.divider;
  for (let i = 1; i < statItems.length; i++) {
    ctx.fillRect(MARGIN + i * STAT_COLUMN_W - 0.5, STATS_Y - 56, 1, 96);
  }

  statItems.forEach((item, i) => {
    const cx = MARGIN + STAT_COLUMN_W * (i + 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.silver;
    ctx.font = `64px ${display}`;
    setLetterSpacing(ctx, '0px');
    ctx.fillText(item.value, cx, STATS_Y);

    ctx.fillStyle = COLORS.mist;
    ctx.font = `20px ${mono}`;
    setLetterSpacing(ctx, '3px');
    ctx.fillText(item.label.toUpperCase(), cx, STATS_LABEL_Y);
  });

  // 5. Contribution strip, skipped when there is no daily data.
  if (days.length > 0) {
    drawContributionStrip(ctx, days, card.year);
  }

  // 6. Footer.
  ctx.font = `22px ${mono}`;
  setLetterSpacing(ctx, '0px');
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.mist;
  ctx.fillText('Pull yours →', MARGIN, FOOTER_Y);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.silver;
  ctx.fillText(siteHost(), WIDTH - MARGIN, FOOTER_Y);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas export failed'));
    }, 'image/png');
  });
}
