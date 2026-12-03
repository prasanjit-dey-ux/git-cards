// Button styles borrowed from AppShot's button (rounded-md, tinted fill, hairline border,
// press nudge), mapped onto this site's tokens. No shadows or glow.
const BUTTON_BASE =
  'group inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border font-sans font-medium transition-all select-none outline-none active:translate-y-px focus-visible:ring-1 focus-visible:ring-eye/50 disabled:pointer-events-none disabled:opacity-50';

// Main action: green tint, green text.
export const BUTTON_PRIMARY = `${BUTTON_BASE} h-12 px-5 text-base border-eye/25 bg-eye/15 text-eye hover:bg-eye/25`;

// Secondary actions: dark fill, hairline border.
export const BUTTON_OUTLINE = `${BUTTON_BASE} h-11 px-4 text-sm border-line bg-ink-2/80 text-silver hover:border-mist/50 hover:bg-ink-2`;
