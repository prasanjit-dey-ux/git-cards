import Image from "next/image";
import Link from "next/link";
import { creaturesByRarity } from "@/lib/catalog";

// Three mini cards fanned over the button: left tilted, right tilted, centre straight (last, so it sits on top).
const FAN = [
  {
    creature: creaturesByRarity("legendary")[3],
    rest: "-rotate-[16deg] -translate-x-[11px]",
    hover:
      "group-hover:-rotate-[26deg] group-hover:-translate-x-[17px] group-hover:-translate-y-[5px]",
  },
  {
    creature: creaturesByRarity("mythic")[0],
    rest: "rotate-[16deg] translate-x-[11px]",
    hover:
      "group-hover:rotate-[26deg] group-hover:translate-x-[17px] group-hover:-translate-y-[5px]",
  },
  {
    creature: creaturesByRarity("mythic")[3],
    rest: "-translate-y-[3px]",
    hover: "group-hover:-translate-y-[9px]",
  },
].filter((c) => c.creature);

// Home page header: logo on the left, All cards on the right, on one centre line.
const THEMES = [
  { id: "default", label: "Emerald", gem: "/gem-emerald.png" },
  { id: "eclipse", label: "Eclipse", gem: "/gem-eclipse.png" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

interface TopNavProps {
  logo?: string;
  theme?: ThemeId;
  onThemeChange?: (theme: ThemeId) => void;
}

export default function TopNav({ logo = "/icon.png", theme = "default", onThemeChange }: TopNavProps) {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      {/* Same container as the hero content, so logo and button line up with the page edges below. */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-8 md:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md font-display text-lg text-silver focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eye"
        >
          <Image
            src={logo}
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-full"
          />
          Git Cards
        </Link>
        <div className="flex items-center gap-3">
        {onThemeChange ? (
          <div
            role="radiogroup"
            aria-label="Theme"
            className="flex items-center gap-0.5 rounded-md border border-line bg-ink-2/80 p-1 backdrop-blur-sm"
          >
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={theme === t.id}
                aria-label={t.label}
                title={t.label}
                onClick={() => onThemeChange(t.id)}
                className={`flex items-center gap-2 rounded px-2.5 py-1 font-sans text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye ${
                  theme === t.id ? "bg-line text-silver" : "text-mist hover:text-silver"
                }`}
              >
                {/* The side gem from that theme's card frame; dimmed when not picked. */}
                <Image
                  src={t.gem}
                  alt=""
                  width={14}
                  height={28}
                  className={`h-5 w-2.5 transition-opacity ${theme === t.id ? "opacity-100" : "opacity-45 grayscale-[60%]"}`}
                />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>
        ) : null}
        <nav aria-label="Main" className="group relative">
          {/* Mini cards sit behind the button and peek over its top edge. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 z-0 h-0 w-0"
          >
            {FAN.map(({ creature, rest, hover }) => (
              <span
                key={creature.id}
                className={`absolute bottom-[-12px] left-[-9px] block aspect-[2/3] w-[18px] origin-bottom overflow-hidden rounded-[4px] transition-transform duration-300 ease-out motion-reduce:transition-none ${rest} ${hover}`}
              >
                <Image
                  src={creature.image}
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </span>
            ))}
          </span>

          <Link
            href="/cards"
            className="relative z-10 inline-flex items-center rounded-md border border-line bg-ink-2/80 px-4 pb-2.5 pt-3.5 font-sans text-sm text-silver backdrop-blur-sm transition-colors [box-shadow:inset_0_2px_6px_rgb(0_0_0/0.55),inset_0_-1px_0_rgb(255_255_255/0.06)] hover:border-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
          >
            All cards
          </Link>
        </nav>
        </div>
      </div>
    </header>
  );
}
