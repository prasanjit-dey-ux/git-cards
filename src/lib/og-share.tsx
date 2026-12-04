/* eslint-disable @next/next/no-img-element -- satori (next/og) renders plain <img>, not next/image */
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { copy } from '@/content/copy';
import type { PulledCard } from '@/interfaces/card';
import {
  SHARE_COLORS,
  SHARE_FOOTER,
  SLEEVE_WINDOW,
  STAT_LABELS,
  statValues,
  type ShareTemplate,
} from '@/lib/share-templates';

const pub = (p: string) => join(process.cwd(), 'public', p);
const fontFile = (pkg: string, file: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', pkg, 'files', file));
const dataUrl = (buf: Buffer, type = 'image/png') => `data:${type};base64,${buf.toString('base64')}`;

// Creature art inside the card sleeve, at the template's card size. Satori cannot read webp.
async function sleevedCard(image: string, w: number, h: number): Promise<Buffer> {
  const left = Math.round(w * SLEEVE_WINDOW.left);
  const top = Math.round(h * SLEEVE_WINDOW.top);
  const winW = w - left - Math.round(w * SLEEVE_WINDOW.right);
  const winH = h - top - Math.round(h * SLEEVE_WINDOW.bottom);
  const [art, sleeve] = await Promise.all([
    readFile(pub(image)).then((b) => sharp(b).resize(winW, winH, { fit: 'cover' }).png().toBuffer()),
    readFile(pub('packaging/sleeve.png')).then((b) => sharp(b).resize(w, h, { fit: 'fill' }).png().toBuffer()),
  ]);
  return sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: art, left, top }, { input: sleeve, left: 0, top: 0 }])
    .png()
    .toBuffer();
}

// Horizontally centred text box. `anchor` 'baseline' places the baseline near y, 'middle' centres on y.
function Text(props: {
  x: number;
  y: number;
  width: number;
  size: number;
  anchor: 'baseline' | 'middle';
  color: string;
  family: string;
  tracking?: number;
  children: string;
}) {
  const h = props.size * 1.3;
  const top = props.anchor === 'middle' ? props.y - h / 2 : props.y - props.size * 0.95;
  return (
    <div
      style={{
        position: 'absolute',
        left: props.x - props.width / 2,
        top,
        width: props.width,
        height: h,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: props.family,
        fontSize: props.size,
        letterSpacing: props.tracking ?? 0,
        color: props.color,
        whiteSpace: 'nowrap',
      }}
    >
      {props.children}
    </div>
  );
}

/** Render a card on a share template as an image response (used by the og/twitter image routes). */
export async function renderShareImage(card: PulledCard, t: ShareTemplate): Promise<Response> {
  const [cinzel, mono, bg, sleeved] = await Promise.all([
    fontFile('cinzel', 'cinzel-latin-400-normal.woff'),
    fontFile('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff'),
    readFile(pub(t.background)),
    sleevedCard(card.creature.image, t.card.width, t.card.height),
  ]);
  const values = statValues(card.stats);
  // Shrink long names to fit maxWidth (Cinzel averages ~0.72em per character).
  const nameSize = Math.min(t.name.fontSize, Math.floor(t.name.maxWidth / (card.creature.name.length * 0.72)));

  const img = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative' }}>
        <img alt="" src={dataUrl(bg, 'image/jpeg')} width={t.width} height={t.height} style={{ position: 'absolute', left: 0, top: 0 }} />
        <img
          alt={card.creature.name}
          src={dataUrl(sleeved)}
          width={t.card.width}
          height={t.card.height}
          style={{ position: 'absolute', left: t.card.x, top: t.card.y }}
        />
        <Text x={t.rarity.x} y={t.rarity.y} width={600} size={t.rarity.fontSize} anchor="baseline" color={SHARE_COLORS.rarity[card.rarity]} family="Plex Mono" tracking={t.rarity.tracking}>
          {copy.rarities[card.rarity].name.toUpperCase()}
        </Text>
        <Text x={t.name.x} y={t.name.y} width={t.name.maxWidth + 40} size={nameSize} anchor="middle" color={SHARE_COLORS.silver} family="Cinzel">
          {card.creature.name}
        </Text>
        {t.stats.items.map((item) => (
          <div key={item.key} style={{ display: 'flex', position: 'absolute', left: 0, top: 0 }}>
            <Text x={item.x} y={item.labelY} width={240} size={t.stats.labelFontSize} anchor="baseline" color={SHARE_COLORS.mist} family="Plex Mono" tracking={2}>
              {STAT_LABELS[item.key].toUpperCase()}
            </Text>
            <Text x={item.x} y={item.valueY} width={240} size={t.stats.valueFontSize} anchor="middle" color={SHARE_COLORS.silver} family="Plex Mono">
              {values[item.key]}
            </Text>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: SHARE_FOOTER.padX,
            top: t.footerY - 15,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            fontFamily: 'Plex Mono',
            fontSize: SHARE_FOOTER.fontSize,
            letterSpacing: SHARE_FOOTER.tracking,
            color: SHARE_COLORS.mist,
            whiteSpace: 'nowrap',
          }}
        >
          {SHARE_FOOTER.site}
        </div>
        <div
          style={{
            position: 'absolute',
            right: SHARE_FOOTER.padX,
            top: t.footerY - 15,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            fontFamily: 'Plex Mono',
            fontSize: SHARE_FOOTER.fontSize,
            letterSpacing: SHARE_FOOTER.tracking,
            color: SHARE_COLORS.mist,
            whiteSpace: 'nowrap',
          }}
        >
          {`@${card.login}`}
        </div>
      </div>
    ),
    {
      width: t.width,
      height: t.height,
      fonts: [
        { name: 'Cinzel', data: cinzel, style: 'normal', weight: 400 },
        { name: 'Plex Mono', data: mono, style: 'normal', weight: 400 },
      ],
    },
  );

  // Re-encode as a small JPEG and let CDNs cache it (X's previewer times out on the ~1.8 MB PNG).
  const png = Buffer.from(await img.arrayBuffer());
  const jpg = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
