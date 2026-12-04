import Image from 'next/image';
import Link from 'next/link';
import { creaturesByRarity } from '@/lib/catalog';

// Three mini cards fanned over the button: left tilted, right tilted, centre straight (last, so it sits on top).
const FAN = [
  { creature: creaturesByRarity('legendary')[3], rest: '-rotate-[16deg] -translate-x-[11px] -translate-y-[4px]', hover: 'group-hover:-rotate-[26deg] group-hover:-translate-x-[17px] group-hover:-translate-y-[8px]' },
  { creature: creaturesByRarity('mythic')[0], rest: 'rotate-[16deg] translate-x-[11px] -translate-y-[4px]', hover: 'group-hover:rotate-[26deg] group-hover:translate-x-[17px] group-hover:-translate-y-[8px]' },
  { creature: creaturesByRarity('mythic')[3], rest: '-translate-y-[7px]', hover: 'group-hover:-translate-y-[12px]' },
].filter((c) => c.creature);

// Top-right navigation on the home page.
export default function TopNav() {
  return (
    <nav aria-label="Main" className="group absolute right-4 top-6 z-20 sm:right-6 sm:top-8">
      {/* Mini cards sit behind the button and peek over its top edge. */}
      <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 z-0 h-0 w-0">
        {FAN.map(({ creature, rest, hover }) => (
          <span
            key={creature.id}
            className={`absolute bottom-[-6px] left-[-9px] block aspect-[2/3] w-[18px] origin-bottom overflow-hidden rounded-[4px] transition-transform duration-300 ease-out motion-reduce:transition-none ${rest} ${hover}`}
          >
            <Image src={creature.image} alt="" fill sizes="36px" className="object-cover" />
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
  );
}
