import { copy } from '@/content/copy';
import type { PulledCard } from '@/interfaces/card';
import {
  DEFAULT_TEMPLATE,
  SHARE_COLORS,
  SHARE_FOOTER,
  SHARE_TEMPLATES,
  SLEEVE_WINDOW,
  STAT_LABELS,
  statValues,
  templateById,
  type TemplateId,
} from '@/lib/share-templates';

function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

// Draw `img` into the rect (x, y, w, h), cropping to fill like object-fit: cover.
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

function readFontFamily(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, px: number) {
  // letterSpacing is missing in older engines; text still draws without it.
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
  }
}

/** Compose the share image for `card` on one of the share templates. Client-side only. */
export async function composeCard(card: PulledCard, templateId: TemplateId = DEFAULT_TEMPLATE): Promise<Blob> {
  const t = templateById(templateId) ?? templateById(DEFAULT_TEMPLATE)!;
  await document.fonts.ready;
  const display = readFontFamily('--font-cinzel', 'Cinzel, serif');
  const mono = readFontFamily('--font-plex-mono', 'monospace');

  const [background, creature, sleeve] = await Promise.all([
    loadImage(t.background),
    loadImage(card.creature.image),
    loadImage('/packaging/sleeve.png'),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = t.width;
  canvas.height = t.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Background.
  ctx.drawImage(background, 0, 0, t.width, t.height);

  // 2. Card: creature in the sleeve window, then the sleeve over the full box.
  const { x, y, width: w, height: h } = t.card;
  drawCover(
    ctx,
    creature,
    x + w * SLEEVE_WINDOW.left,
    y + h * SLEEVE_WINDOW.top,
    w * (1 - SLEEVE_WINDOW.left - SLEEVE_WINDOW.right),
    h * (1 - SLEEVE_WINDOW.top - SLEEVE_WINDOW.bottom),
  );
  ctx.drawImage(sleeve, x, y, w, h);

  ctx.textAlign = 'center';

  // 3. Rarity (baseline) and creature name (vertical centre, shrunk to fit maxWidth).
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = SHARE_COLORS.rarity[card.rarity];
  ctx.font = `${t.rarity.fontSize}px ${mono}`;
  setLetterSpacing(ctx, t.rarity.tracking);
  ctx.fillText(copy.rarities[card.rarity].name.toUpperCase(), t.rarity.x, t.rarity.y);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = SHARE_COLORS.silver;
  setLetterSpacing(ctx, 0);
  let size = t.name.fontSize;
  ctx.font = `${size}px ${display}`;
  while (size > 24 && ctx.measureText(card.creature.name).width > t.name.maxWidth) {
    size -= 2;
    ctx.font = `${size}px ${display}`;
  }
  ctx.fillText(card.creature.name, t.name.x, t.name.y);

  // 4. Stats: label on its baseline, value centred on valueY.
  const values = statValues(card.stats);
  for (const item of t.stats.items) {
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = SHARE_COLORS.mist;
    ctx.font = `${t.stats.labelFontSize}px ${mono}`;
    setLetterSpacing(ctx, 2);
    ctx.fillText(STAT_LABELS[item.key].toUpperCase(), item.x, item.labelY);

    ctx.textBaseline = 'middle';
    ctx.fillStyle = SHARE_COLORS.silver;
    ctx.font = `${t.stats.valueFontSize}px ${mono}`;
    setLetterSpacing(ctx, 0);
    ctx.fillText(values[item.key], item.x, item.valueY);
  }

  // 5. Footer: site on the left, @login on the right, both centred on footer y.
  ctx.textBaseline = 'middle';
  ctx.fillStyle = SHARE_COLORS.mist;
  ctx.font = `${SHARE_FOOTER.fontSize}px ${mono}`;
  setLetterSpacing(ctx, SHARE_FOOTER.tracking);
  ctx.textAlign = 'left';
  ctx.fillText(SHARE_FOOTER.site, SHARE_FOOTER.padX, t.footerY);
  ctx.textAlign = 'right';
  ctx.fillText(`@${card.login}`, t.width - SHARE_FOOTER.padX, t.footerY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))), 'image/png');
  });
}

const cache = new Map<string, Promise<Blob>>();
/** Compose once per card+template and reuse; failed renders are dropped from the cache so they can retry. */
export function composeCardCached(card: PulledCard, templateId: TemplateId): Promise<Blob> {
  const key = `${card.login}:${templateId}`;
  let p = cache.get(key);
  if (!p) {
    p = composeCard(card, templateId);
    cache.set(key, p);
    p.catch(() => cache.delete(key));
  }
  return p;
}
/** Start rendering every share template in the background. */
export function prerenderShareImages(card: PulledCard): void {
  for (const t of SHARE_TEMPLATES) void composeCardCached(card, t.id).catch(() => {});
}
