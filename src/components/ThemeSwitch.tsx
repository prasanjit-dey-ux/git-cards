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
      className="fixed bottom-5 right-5 z-30 flex items-center gap-1 rounded-md border border-line bg-ink-2/80 p-1 backdrop-blur-sm"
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
          className={`flex items-center justify-center rounded px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye ${
            theme === t.id ? 'bg-line' : 'hover:bg-line/50'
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
