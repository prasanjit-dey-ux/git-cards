import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import DefaultImage from '@/app/opengraph-image';
import { copy } from '@/content/copy';
import { getCard } from '@/lib/card';
import type { Rarity } from '@/interfaces/card';

// Image metadata
export const alt = 'Commit Creatures 2026 card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Raw hex on purpose: satori cannot read CSS custom properties.
// Keep these in sync with the tokens in src/app/globals.css.
const COLORS = {
  bg: '#050912',
  eyebrow: '#8a98ad',
  headline: '#d9e2ee',
  rarity: {
    common: '#b58a5a', // --color-common
    rare: '#7fd6c2', // --color-rare
    epic: '#b07cf0', // --color-epic
    legendary: '#f0c45a', // --color-legendary
    mythic: '#ff5f7a', // --color-mythic
    unique: '#c9b8ff', // --color-unique
  } satisfies Record<Rarity, string>,
} as const;

interface ImageProps {
  params: Promise<{ login: string }>;
}

export default async function Image({ params }: ImageProps) {
  const { login } = await params;
  const [fontData, card] = await Promise.all([
    readFile(
      join(
        process.cwd(),
        'node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff',
      ),
    ),
    // Any failure to pull the card falls back to the site-wide default image.
    getCard(login).catch(() => null),
  ]);

  if (!card) {
    return DefaultImage();
  }

  // Satori cannot render webp: convert the packaged creature art to png.
  const creatureData = await readFile(join(process.cwd(), 'public', card.creature.image));
  const creaturePng = await sharp(creatureData).png().toBuffer();
  const toDataUrl = (buf: Buffer) =>
    `data:image/png;base64,${buf.toString("base64")}`;

  const CARD_X = 80;
  const CARD_W = 300;
  const CARD_H = 450;
  const CARD_TOP = 90; // (630 - 450) / 2, vertically centred

  const statItems = [
    { label: 'Contributions', value: card.stats.contributions },
    { label: 'Merged PRs', value: card.stats.mergedPrs },
    { label: 'Longest streak (days)', value: card.stats.longestStreak },
    { label: 'Active days', value: card.stats.activeDays },
  ];

  const displayName = card.name ?? card.login;
  const rarityName = copy.rarities[card.rarity].name.toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: COLORS.bg,
          fontFamily: "Cinzel",
        }}
      >
        {/* Left: the creature card */}
        <img
          alt={card.creature.name}
          src={toDataUrl(creaturePng)}
          width={CARD_W}
          height={CARD_H}
          style={{
            position: "absolute",
            left: CARD_X,
            top: CARD_TOP,
            width: CARD_W,
            height: CARD_H,
            transform: "rotate(-4deg)",
          }}
        />

        {/* Right: the person and their 2026 */}
        <div
          style={{
            position: "absolute",
            left: 460,
            top: 0,
            width: 660,
            height: 630,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 4,
              color: COLORS.eyebrow,
            }}
          >
            COMMIT CREATURES · 2026
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 32 }}>
            <img
              alt=""
              src={card.avatarUrl}
              width={96}
              height={96}
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 48,
                  fontWeight: 700,
                  lineHeight: 1.05,
                  color: COLORS.headline,
                }}
              >
                {displayName}
              </div>
              <div style={{ display: "flex", fontSize: 24, color: COLORS.eyebrow }}>
                @{card.login}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 2,
              color: COLORS.rarity[card.rarity],
            }}
          >
            {rarityName} · {card.creature.name.toUpperCase()}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 32,
              marginTop: 44,
              width: "100%",
            }}
          >
            {[statItems.slice(0, 2), statItems.slice(2, 4)].map((row, rowIndex) => (
              <div
                key={rowIndex}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 40,
                }}
              >
                {row.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      flex: 1,
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        fontSize: 56,
                        fontWeight: 700,
                        color: COLORS.headline,
                      }}
                    >
                      {item.value.toLocaleString("en-US")}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        fontSize: 18,
                        letterSpacing: 2,
                        textTransform: "uppercase",
                        color: COLORS.eyebrow,
                      }}
                    >
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Cinzel",
          data: fontData,
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
