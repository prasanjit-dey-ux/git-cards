import Image from 'next/image';
import type { Theme } from '@/components/theme';

// Each theme is shown as the side gem from its own card frame.
const THEMES = [
  { id: 'default', label: 'Emerald theme', gem: '/gem-emerald.png' },
  { id: 'eclipse', label: 'Eclipse theme', gem: '/gem-eclipse.png' },
] as const;

interface ThemeSwitchProps {
  theme: Theme;
  onChange: (theme: Theme) => void;
}

// Fixed bottom-right theme picker: two gems, the picked one at full colour.
export default function ThemeSwitch({ theme, onChange }: ThemeSwitchProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="fixed bottom-5 right-5 z-30 flex items-center gap-1 rounded-full bg-ink/70 p-1 shadow-[inset_0_0_0_1px_var(--color-line)] backdrop-blur-sm"
    >
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={theme === t.id}
          aria-label={t.label}
          title={t.label}
          onClick={() => onChange(t.id)}
          className={`flex items-center justify-center rounded-full px-3.5 py-2 transition-[background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye ${
            theme === t.id ? 'bg-ink-2 shadow-[var(--shadow-control)] active:shadow-[var(--shadow-pressed)]' : 'hover:bg-ink-2/60'
          }`}
        >
          <Image
            src={t.gem}
            alt=""
            width={14}
            height={28}
            className={`h-7 w-3.5 transition-opacity ${theme === t.id ? 'opacity-100' : 'opacity-45 grayscale-[60%]'}`}
          />
        </button>
      ))}
    </div>
  );
}
