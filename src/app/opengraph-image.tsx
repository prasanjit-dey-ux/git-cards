import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Image metadata
export const alt = "Commit Creatures — your 2026 in one card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Raw hex on purpose: satori cannot read CSS custom properties.
// Keep these in sync with the tokens in src/app/globals.css.
const COLORS = {
  bg: "#050912",
  emerald: "#35e0a1",
  eyebrow: "#8a98ad",
  headline: "#d9e2ee",
};

export default async function Image() {
  const [fontData, azureon, pyraenix, solstag] = await Promise.all([
    readFile(
      join(
        process.cwd(),
        "node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff",
      ),
    ),
    readFile(join(process.cwd(), "public/og/azureon.png")),
    readFile(join(process.cwd(), "public/og/pyraenix.png")),
    readFile(join(process.cwd(), "public/og/solstag.png")),
  ]);

  const toDataUrl = (buf: Buffer) =>
    `data:image/png;base64,${buf.toString("base64")}`;

  const CARD_W = 230;
  const CARD_H = 345;
  const CARD_TOP = 150;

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
          // Nebula: two soft emerald radials on the left and right edges.
          backgroundImage:
            "radial-gradient(circle 420px at 0px 300px, rgba(53,224,161,0.18), rgba(53,224,161,0)), radial-gradient(circle 420px at 1200px 300px, rgba(53,224,161,0.18), rgba(53,224,161,0))",
          fontFamily: "Cinzel",
        }}
      >
        {/* Left: copy */}
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 0,
            width: 720,
            height: 630,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 4,
              color: COLORS.eyebrow,
            }}
          >
            DEVELOPER CARD COLLECTION · 2026
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 28,
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.1,
              color: COLORS.headline,
            }}
          >
            <div style={{ display: "flex" }}>Your year of commits,</div>
            <div style={{ display: "flex" }}>sealed in one card.</div>
          </div>
        </div>

        {/* Right: fanned creature cards (left, right, then centre on top) */}
          <img
            alt=""
            src={toDataUrl(solstag)}
            width={CARD_W}
            height={CARD_H}
            style={{
              position: "absolute",
              left: 780,
              top: CARD_TOP,
              width: CARD_W,
              height: CARD_H,
              transform: "rotate(-8deg)",
            }}
          />
          <img
            alt=""
            src={toDataUrl(pyraenix)}
            width={CARD_W}
            height={CARD_H}
            style={{
              position: "absolute",
              left: 930,
              top: CARD_TOP,
              width: CARD_W,
              height: CARD_H,
              transform: "rotate(8deg)",
            }}
          />
          <img
            alt=""
            src={toDataUrl(azureon)}
            width={CARD_W}
            height={CARD_H}
            style={{
              position: "absolute",
              left: 855,
              top: CARD_TOP - 10,
              width: CARD_W,
              height: CARD_H,
              transform: "rotate(0deg)",
            }}
          />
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
