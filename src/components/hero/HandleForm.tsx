'use client';

import { useId, useState, type FormEvent } from 'react';
import { copy } from '@/content/copy';

// Same rule as the API: GitHub login, 1 to 39 chars, single hyphens only, no edge hyphens.
const HANDLE_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export function normalizeHandle(raw: string): string {
  return raw.trim().replace(/^@/, '');
}

interface HandleFormProps {
  busy: boolean;
  error: string | null;
  onSubmit: (handle: string) => void;
  align?: 'start' | 'center';
}

export default function HandleForm({ busy, error, onSubmit, align = 'start' }: HandleFormProps) {
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();
  const shownError = localError ?? error;
  const errorAlign = align === 'center' ? 'text-center' : '';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const handle = normalizeHandle(value);
    if (!HANDLE_PATTERN.test(handle)) {
      setLocalError(copy.errors.invalid_handle);
      return;
    }
    setLocalError(null);
    onSubmit(handle);
  }

  return (
    <div className="w-full max-w-md">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <label htmlFor={inputId} className="sr-only">
          {copy.form.label}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-center rounded-md border border-line bg-ink-2 px-3 focus-within:border-mist has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-eye">
            <span aria-hidden="true" className="font-mono text-mist">
              {copy.form.prefix}
            </span>
            <input
              id={inputId}
              name="handle"
              type="text"
              value={value}
              disabled={busy}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={copy.form.placeholder}
              aria-invalid={shownError ? true : undefined}
              aria-describedby={shownError ? errorId : undefined}
              onChange={(event) => {
                setValue(event.target.value);
                setLocalError(null);
              }}
              className="min-w-0 flex-1 bg-transparent py-3 pl-1 font-mono text-silver placeholder:text-mist/60 focus:outline-none disabled:opacity-60"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="group inline-flex items-center justify-center gap-2 rounded-md border border-eye/60 bg-eye/10 px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-eye transition-colors hover:bg-eye hover:text-ink active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.form.submit}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
        {shownError ? (
          <p id={errorId} role="alert" className={`font-sans text-sm text-mythic ${errorAlign}`}>
            {shownError}
          </p>
        ) : null}
      </form>
      {busy ? <AnalysisLog handle={normalizeHandle(value)} align={align} /> : null}
    </div>
  );
}

// A thin bar that eases toward 90% while GitHub is read; the page moves on when data arrives.
function AnalysisLog({ handle }: { handle: string; align: 'start' | 'center' }) {
  return (
    <div className="mt-5 w-full">
      <p role="status" className="sr-only">
        {copy.analysis.reading(handle)}
      </p>
      <div aria-hidden="true" className="h-0.5 w-full overflow-hidden rounded-full bg-line">
        <div className="analysis-bar h-full rounded-full bg-eye" />
      </div>
    </div>
  );
}
