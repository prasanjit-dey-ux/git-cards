import Link from 'next/link';

// Top-right navigation on the home page.
export default function TopNav() {
  return (
    <nav aria-label="Main" className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
      <Link
        href="/cards"
        className="inline-flex items-center gap-2 rounded-md border border-line bg-ink-2/80 px-4 py-2.5 font-sans text-sm text-silver backdrop-blur-sm transition-colors hover:border-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
      >
        All cards
      </Link>
    </nav>
  );
}
