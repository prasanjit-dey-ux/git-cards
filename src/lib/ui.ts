// Button styles from AppShot / Orion buttons (hairline border, press nudge),, mapped onto this site's tokens. No shadows or glow.
const BUTTON_BASE =
  'group inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap border transition-all select-none outline-none active:translate-y-px focus-visible:ring-1 focus-visible:ring-eye/50 disabled:pointer-events-none disabled:opacity-50';

// Main action, after Orion's hero CTA: solid fill, display font, generous radius, tall.
export const BUTTON_PRIMARY = `${BUTTON_BASE} h-14 rounded-xl border-transparent bg-eye px-7 font-display text-base font-semibold tracking-wide text-ink hover:bg-eye/85`;

// Secondary actions: dark fill, hairline border.
export const BUTTON_OUTLINE = `${BUTTON_BASE} h-11 rounded-md px-4 font-sans text-sm font-medium border-line bg-ink-2/80 text-silver hover:border-mist/50 hover:bg-ink-2`;
