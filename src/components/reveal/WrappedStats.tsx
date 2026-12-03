import type { CSSProperties } from 'react';
import type { Rarity, YearStats } from '@/interfaces/card';
import { bestMonth, bestWeekday, compact, monthlyTotals, topPercent } from '@/lib/wrapped';
import { RARITY_TEXT } from './CardFlip';

interface WrappedStatsProps {
  stats: YearStats;
  rarity: Rarity;
}

const TILE_CLASS = 'rounded-xl border border-line bg-ink-2/60 p-3 text-left';
const LABEL_CLASS = 'font-mono text-[10px] uppercase tracking-wider text-mist';
const VALUE_CLASS = 'font-display text-2xl text-silver tabular-nums';

export default function WrappedStats({ stats, rarity }: WrappedStatsProps) {
  const monthly = monthlyTotals(stats.days);
  const maxMonth = Math.max(...monthly);
  const peakMonth = monthly.indexOf(maxMonth);
  const languages = stats.languages ?? [];

  const tiles: Array<{ label: string; value: string }> = [
    { label: 'Day streak', value: `${stats.longestStreak} days` },
    { label: 'Active days', value: String(stats.activeDays) },
    { label: 'Merged PRs', value: String(stats.mergedPrs) },
    { label: 'Best month', value: bestMonth(stats.days) ?? '—' },
    { label: 'Best day', value: bestWeekday(stats.days) ?? '—' },
  ];
  if (stats.stars !== undefined) {
    tiles.push({ label: 'Stars', value: compact(stats.stars) });
  }

  return (
    <div className="flex w-full flex-col gap-3 text-left">
      <div className="flex">
        <span
          className={`rounded-full border border-line px-3 py-1 font-mono text-xs ${RARITY_TEXT[rarity]}`}
        >
          {topPercent(rarity)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className={`${TILE_CLASS} col-span-2`}>
          <p className={LABEL_CLASS}>Contributions</p>
          <p className={VALUE_CLASS}>{compact(stats.contributions)}</p>
          <div className="mt-2 flex h-8 items-end gap-[2px]" aria-hidden>
            {monthly.map((total, month) => {
              const height = maxMonth > 0 ? Math.max(2, (total / maxMonth) * 100) : 2;
              const isPeak = month === peakMonth && maxMonth > 0;
              const style: CSSProperties = isPeak
                ? { height: `${height}%`, background: `var(--color-${rarity})` }
                : { height: `${height}%` };
              return (
                <div key={month} className={`flex-1 rounded-sm ${isPeak ? '' : 'bg-mist/40'}`} style={style} />
              );
            })}
          </div>
        </div>
        {tiles.map((tile) => (
          <div key={tile.label} className={TILE_CLASS}>
            <p className={LABEL_CLASS}>{tile.label}</p>
            <p className={VALUE_CLASS}>{tile.value}</p>
          </div>
        ))}
      </div>
      {languages.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between font-mono text-[11px] text-mist">
            <span className="uppercase tracking-wider">Languages</span>
            <span className="text-silver">{languages[0].name}</span>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full">
            {languages.map((language) => (
              <div
                key={language.name}
                style={{ width: `${language.percent}%`, background: language.color }}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-mist">
            {languages.map((language) => (
              <span key={language.name} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block size-2 rounded-sm"
                  style={{ background: language.color }}
                />
                {`${language.name} ${language.percent}%`}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
