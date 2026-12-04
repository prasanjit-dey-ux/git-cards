import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import DefaultImage from '@/app/opengraph-image';
import { copy } from '@/content/copy';
import { getCard } from '@/lib/card';
import { bestMonth, bestWeekday } from '@/lib/wrapped';
import type { Rarity } from '@/interfaces/card';

// Image metadata
export const alt = 'Commit Creatures 2026 card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Raw hex on purpose: satori cannot read CSS custom properties.
// Keep these in sync with the tokens in src/app/globals.css.
const COLORS = {
  bg: '#050912',
  mist: '#8a98ad',
  silver: '#d9e2ee',
  frame: 'rgba(127,214,194,0.32)',
  rule: 'rgba(170,190,220,0.22)',
  rarity: {
    common: '#b58a5a', // --color-common
    rare: '#7fd6c2', // --color-rare
    epic: '#b07cf0', // --color-epic
    legendary: '#f0c45a', // --color-legendary
    mythic: '#ff5f7a', // --color-mythic
    unique: '#c9b8ff', // --color-unique
  } satisfies Record<Rarity, string>,
} as const;

const FONT_DIR = 'node_modules/@fontsource';
const font = (pkg: string, file: string) => readFile(join(process.cwd(), FONT_DIR, pkg, 'files', file));

// The creature art inside the card sleeve, same window as the reveal (inset 7.1% 8.7% 8.8% 8.7%).
async function sleeved(imagePath: string): Promise<Buffer> {
  const W = 640;
  const H = 960;
  const win = { left: Math.round(W * 0.087), top: Math.round(H * 0.071) };
  const winW = W - 2 * win.left;
  const winH = H - win.top - Math.round(H * 0.088);
  const [art, sleeve] = await Promise.all([
    readFile(join(process.cwd(), 'public', imagePath)).then((b) => sharp(b).resize(winW, winH, { fit: 'cover' }).png().toBuffer()),
    readFile(join(process.cwd(), 'public/packaging/sleeve.png')).then((b) => sharp(b).resize(W, H, { fit: 'contain', background: '#0000' }).png().toBuffer()),
  ]);
  return sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: art, ...win }, { input: sleeve, left: 0, top: 0 }])
    .png()
    .toBuffer();
}

interface ImageProps {
  params: Promise<{ login: string }>;
}

// Layout: nebula backdrop with a thin framed border, the creature card on the left,
// rarity + creature name + a 3x2 stat grid on the right.
export default async function Image({ params }: ImageProps) {
  const { login } = await params;
  const [cinzel, mono, card] = await Promise.all([
    font('cinzel', 'cinzel-latin-400-normal.woff'),
    font('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff'),
    // Any failure to pull the card falls back to the site-wide default image.
    getCard(login).catch(() => null),
  ]);

  if (!card) {
    return DefaultImage();
  }

  // Satori cannot render webp: convert the creature art and backdrop to png.
  const [creaturePng, bgPng] = await Promise.all([
    sleeved(card.creature.image),
    readFile(join(process.cwd(), 'public/bg/hero.webp')).then((b) =>
      sharp(b).resize(1200, 630, { fit: 'cover' }).modulate({ brightness: 0.8 }).png().toBuffer(),
    ),
  ]);
  const toDataUrl = (buf: Buffer) => `data:image/png;base64,${buf.toString('base64')}`;

  const stats = card.stats;
  const statItems = [
    { label: 'Contributions', value: stats.contributions.toLocaleString('en-US') },
    { label: 'Merged PRs', value: stats.mergedPrs.toLocaleString('en-US') },
    { label: 'Day streak', value: stats.longestStreak.toLocaleString('en-US') },
    { label: 'Active days', value: stats.activeDays.toLocaleString('en-US') },
    { label: 'Best month', value: bestMonth(stats.days) ?? '—' },
    { label: 'Best day', value: bestWeekday(stats.days) ?? '—' },
  ];
  const rarityColor = COLORS.rarity[card.rarity];

  const corner = (pos: Record<string, number>, borders: Record<string, string | number>) => (
    <div style={{ position: 'absolute', width: 34, height: 34, display: 'flex', ...pos, ...borders }} />
  );
  const edge = `2px solid ${COLORS.frame}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          background: COLORS.bg,
          fontFamily: 'Cinzel',
        }}
      >
        <img alt="" src={toDataUrl(bgPng)} width={1200} height={630} style={{ position: 'absolute', inset: 0 }} />
        {/* Darken the centre so the text reads, nebula stays at the edges */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background: 'radial-gradient(ellipse 60% 70% at 55% 50%, rgba(5,9,18,0.92), rgba(5,9,18,0.55) 70%, rgba(5,9,18,0.25))',
          }}
        />

        {/* Thin frame with stronger corners */}
        <div style={{ position: 'absolute', left: 30, top: 30, right: 30, bottom: 30, display: 'flex', border: `1px solid ${COLORS.frame}`, borderRadius: 6 }} />
        {corner({ left: 30, top: 30 }, { borderLeft: edge, borderTop: edge, borderTopLeftRadius: 6 })}
        {corner({ right: 30, top: 30 }, { borderRight: edge, borderTop: edge, borderTopRightRadius: 6 })}
        {corner({ left: 30, bottom: 30 }, { borderLeft: edge, borderBottom: edge, borderBottomLeftRadius: 6 })}
        {corner({ right: 30, bottom: 30 }, { borderRight: edge, borderBottom: edge, borderBottomRightRadius: 6 })}

        {/* Left: the creature card */}
        <img
          alt={card.creature.name}
          src={toDataUrl(creaturePng)}
          width={340}
          height={510}
          style={{ position: 'absolute', left: 100, top: 60, width: 340, height: 510 }}
        />

        {/* Right: rarity, name, stats */}
        <div
          style={{
            position: 'absolute',
            left: 500,
            top: 0,
            width: 620,
            height: 630,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ display: 'flex', fontFamily: 'Plex Mono', fontSize: 20, letterSpacing: 6, color: rarityColor }}>
            {copy.rarities[card.rarity].name.toUpperCase()}
          </div>
          <div style={{ display: 'flex', marginTop: 14, fontSize: 64, lineHeight: 1.05, color: COLORS.silver, textAlign: 'center' }}>
            {card.creature.name}
          </div>

          {/* Divider with a small diamond */}
          <div style={{ display: 'flex', alignItems: 'center', width: 520, marginTop: 30 }}>
            <div style={{ display: 'flex', flex: 1, height: 1, background: COLORS.rule }} />
            <div style={{ display: 'flex', width: 9, height: 9, margin: '0 14px', background: COLORS.rarity.rare, transform: 'rotate(45deg)' }} />
            <div style={{ display: 'flex', flex: 1, height: 1, background: COLORS.rule }} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', width: 540, marginTop: 34, rowGap: 30 }}>
            {statItems.map((item) => (
              <div key={item.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 180, gap: 8 }}>
                <div style={{ display: 'flex', fontFamily: 'Plex Mono', fontSize: 15, letterSpacing: 2, color: COLORS.mist }}>
                  {item.label.toUpperCase()}
                </div>
                <div style={{ display: 'flex', fontFamily: 'Plex Mono', fontSize: 32, color: COLORS.silver }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Cinzel', data: cinzel, style: 'normal', weight: 400 },
        { name: 'Plex Mono', data: mono, style: 'normal', weight: 400 },
      ],
    },
  );
}
