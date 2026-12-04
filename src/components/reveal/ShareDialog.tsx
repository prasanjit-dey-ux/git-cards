'use client';

import { useEffect, useRef, useState } from 'react';
import { copy } from '@/content/copy';
import type { PulledCard } from '@/interfaces/card';
import { composeCardCached } from '@/lib/compose-card';
import { SHARE_TEMPLATES, sharePath, type TemplateId } from '@/lib/share-templates';

const BUTTON =
  'rounded-md btn-control bg-ink-2 px-4 py-2.5 font-sans text-sm text-silver transition-[filter,box-shadow] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye disabled:opacity-50';
const PRIMARY =
  'rounded-md btn-primary bg-eye px-5 py-2.5 font-sans text-sm font-semibold text-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye disabled:opacity-50';

interface ShareDialogProps {
  card: PulledCard;
  mode: 'x' | 'download';
  onClose: () => void;
}

// Pick a share image before posting or downloading. Every template is rendered for real with the
// person's card, so what they see is exactly what X shows in the link preview, or what downloads.
export default function ShareDialog({ card, mode, onClose }: ShareDialogProps) {
  const [selected, setSelected] = useState<TemplateId>('classic');
  const [previews, setPreviews] = useState<Partial<Record<TemplateId, string>>>({});
  const blobs = useRef<Partial<Record<TemplateId, Blob>>>({});
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    const urls: string[] = [];
    for (const t of SHARE_TEMPLATES) {
      composeCardCached(card, t.id)
        .then((blob) => {
          if (!alive) return;
          blobs.current[t.id] = blob;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setPreviews((p) => ({ ...p, [t.id]: url }));
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [card]);

  useEffect(() => {
    closeRef.current?.focus();
    // Capture + stopPropagation: Escape closes only this dialog, not the reveal underneath.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const shareUrl = () => `${window.location.origin}${sharePath(card.login, selected)}`;

  function postOnX() {
    const text = copy.reveal.shareText(
      card.creature.name,
      copy.rarities[card.rarity].name,
      card.stats.contributions,
      card.stats.longestStreak,
    );
    window.open(
      'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(shareUrl()),
      '_blank',
      'noopener,noreferrer',
    );
  }

  function download() {
    const blob = blobs.current[selected];
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commit-creatures-${card.login}-${selected}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const ready = Boolean(previews[selected]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'x' ? 'Choose the image for your post' : 'Choose the image to download'}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-card-in flex max-h-full w-full max-w-4xl flex-col gap-5 overflow-y-auto rounded-xl border border-line bg-ink-2 p-5 md:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-silver">Choose your image</h2>
            <p className="mt-1 text-sm text-mist">
              {mode === 'x'
                ? 'This is the image people will see with your post on X.'
                : 'Pick a layout to save. Wide ones suit X, square and tall suit Instagram.'}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className={BUTTON}>
            Back
          </button>
        </div>

        {/* Large preview of the selected template */}
        <div className="flex min-h-[220px] items-center justify-center rounded-lg bg-ink/60 p-2">
          {previews[selected] ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob URL from the canvas
            <img src={previews[selected]} alt="Selected share image" className="max-h-[48svh] w-auto rounded-md" />
          ) : (
            <span aria-hidden="true" className="size-6 animate-spin rounded-full border-2 border-line border-t-eye" />
          )}
        </div>

        {/* Template choices */}
        <div role="radiogroup" aria-label="Layout" className="grid grid-cols-4 gap-3">
          {SHARE_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected === t.id}
              onClick={() => setSelected(t.id)}
              className={`flex flex-col items-center gap-2 rounded-lg border p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye ${
                selected === t.id ? 'border-eye' : 'border-line hover:border-mist'
              }`}
            >
              <span className="flex h-20 w-full items-center justify-center">
                {previews[t.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local blob URL from the canvas
                  <img src={previews[t.id]} alt="" className="max-h-20 w-auto rounded-sm" />
                ) : (
                  <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-line border-t-eye" />
                )}
              </span>
              <span className={`font-mono text-xs ${selected === t.id ? 'text-silver' : 'text-mist'}`}>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          {mode === 'x' ? (
            <>
              <button type="button" onClick={download} disabled={!ready} className={BUTTON}>
                Download too
              </button>
              <button type="button" onClick={postOnX} className={PRIMARY}>
                Post on X
              </button>
            </>
          ) : (
            <button type="button" onClick={download} disabled={!ready} className={PRIMARY}>
              Download
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
