'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { copy } from '@/content/copy';

const LOG_STEP_MS = 900;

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
    <div className="relative w-full max-w-md">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <label htmlFor={inputId} className="sr-only">
          {copy.form.label}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-center rounded-md btn-control bg-ink-2 px-3 focus-within:border-mist has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-eye">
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
            className="rounded-md btn-primary bg-eye px-6 py-3 font-sans text-sm font-semibold text-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.form.submit}
          </button>
        </div>
      </form>
      {/* Like the loader: placed absolutely under the form, so the message never pushes the layout up. */}
      {shownError && !busy ? (
        <p
          id={errorId}
          role="alert"
          className={`absolute inset-x-0 top-full mt-5 animate-[fade-in_300ms_ease-out] font-sans text-sm text-mythic ${errorAlign}`}
        >
          {shownError}
        </p>
      ) : null}
      {busy ? <AnalysisLog handle={normalizeHandle(value)} align={align} /> : null}
    </div>
  );
}

// Spinner plus one status line that changes every LOG_STEP_MS. Positioned absolutely under the form,
// so showing it never pushes the headline or the input around.
function AnalysisLog({ handle, align }: { handle: string; align: 'start' | 'center' }) {
  const lines = [copy.analysis.reading(handle), ...copy.analysis.steps];
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= lines.length - 1) return;
    const timer = window.setTimeout(() => setStep((n) => n + 1), LOG_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [step, lines.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute inset-x-0 top-full mt-5 flex items-center gap-3 font-mono text-sm text-mist ${
        align === 'center' ? 'justify-center' : ''
      }`}
    >
      <span
        aria-hidden="true"
        className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-eye motion-reduce:animate-none"
      />
      <span key={step} className="animate-[fade-in_300ms_ease-out]">
        {lines[step]}
      </span>
    </div>
  );
}
