import type { Creature, Rarity } from '@/interfaces/card';

export const RARITY_ORDER: Rarity[] = [
  'common',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'unique',
];

const COMMON_FILES = [
  '01-sproutle.webp',
  '02-acornip.webp',
  '03-fernibble.webp',
  '04-budmouse.webp',
  '05-cloveroo.webp',
  '06-driplet.webp',
  '07-puddletoad.webp',
  '08-bubbloon.webp',
  '09-shellbit.webp',
  '10-reeduck.webp',
  '11-cindlet.webp',
  '12-sootmouse.webp',
  '13-coalimp.webp',
  '14-wickworm.webp',
  '15-ashcrab.webp',
  '16-dusthog.webp',
  '17-claycub.webp',
  '18-flintail.webp',
  '19-sandillo.webp',
  '20-rubblemole.webp',
  '21-breezlet.webp',
  '22-tuftwing.webp',
  '23-gustgecko.webp',
  '24-kitefinch.webp',
  '25-puffowl.webp',
  '26-snowpip.webp',
  '27-icicub.webp',
  '28-slushslug.webp',
  '29-rimehare.webp',
  '30-chillsprat.webp',
  '31-sparkip.webp',
  '32-staticub.webp',
  '33-zapmite.webp',
  '34-plugpup.webp',
  '35-coilworm.webp',
  '36-dusklet.webp',
  '37-inkmew.webp',
  '38-shadegnat.webp',
  '39-murkfrog.webp',
  '40-umbrawl.webp',
  '41-tinbeet.webp',
  '42-rivetot.webp',
  '43-brassnail.webp',
  '44-cogcrab.webp',
  '45-rustrook.webp',
  '46-dewmoth.webp',
  '47-silkspud.webp',
  '48-honeybit.webp',
  '49-petalant.webp',
  '50-glowgrub.webp',
] as const;

const EXPANSION_FILES = [
  '01-mossbyte.webp',
  '02-voltkit.webp',
  '03-emberhop.webp',
  '04-pebblit.webp',
  '05-tidefin.webp',
  '06-glitchbat.webp',
  '07-thornbug.webp',
  '08-cloudpuff.webp',
  '09-frosthorn.webp',
  '10-lunamoth.webp',
  '11-razorpaw.webp',
  '12-shardowl.webp',
  '13-abyssquid.webp',
  '14-hexcobra.webp',
  '15-ironmantis.webp',
  '16-solstag.webp',
  '17-chronox.webp',
  '18-stormroc.webp',
  '19-prismane.webp',
  '20-gravibear.webp',
  '21-azureon-mythic.webp',
  '22-byakora-mythic.webp',
  '23-obsidion-mythic.webp',
  '24-pyraenix-mythic.webp',
  '25-the-creator-unique.webp',
] as const;

// Second wave (Dec 2026). Rarity is the filename suffix.
const WAVE2_FILES = [
  '01-cinderscale-rare.webp',
  '02-shellsync-rare.webp',
  '03-mistmarten-rare.webp',
  '04-webwisp-rare.webp',
  '05-reefcrypt-epic.webp',
  '06-quartzback-epic.webp',
  '07-inkraven-epic.webp',
  '08-honeytail-legendary.webp',
  '09-magnatrix-legendary.webp',
  '10-aeromanta-legendary.webp',
  '11-grovetitan-legendary.webp',
  '12-mochibloom-mythic.webp',
  '13-stardoodle-mythic.webp',
  '14-cirrubub-mythic.webp',
  '15-voidsong-mythic.webp',
] as const;

function parseWave2(filename: string): Creature {
  const m = /^\d+-(.+)-(rare|epic|legendary|mythic)\.webp$/.exec(filename);
  if (!m) throw new Error(`Bad wave2 filename: ${filename}`);
  const slug = m[1];
  const name = slug.charAt(0).toUpperCase() + slug.slice(1);
  return { id: slug, name, rarity: m[2] as Rarity, image: `/cards/wave2/${filename}` };
}

function parseCreature(folder: 'common' | 'expansion', filename: string): Creature {
  const base = filename.replace(/\.webp$/, '');
  const withoutNumber = base.replace(/^\d+-/, '');
  const slug = withoutNumber.replace(/-(?:mythic|unique)$/, '');
  const name = slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  if (folder === 'common') {
    return {
      id: slug,
      name,
      rarity: 'common',
      image: `/cards/${folder}/${filename}`,
    };
  }

  const numMatch = filename.match(/^(\d+)/);
  const num = numMatch ? parseInt(numMatch[1], 10) : 0;

  if (num <= 8) {
    return {
      id: slug,
      name,
      rarity: 'rare',
      image: `/cards/${folder}/${filename}`,
    };
  }
  if (num <= 15) {
    return {
      id: slug,
      name,
      rarity: 'epic',
      image: `/cards/${folder}/${filename}`,
    };
  }
  if (num <= 20) {
    return {
      id: slug,
      name,
      rarity: 'legendary',
      image: `/cards/${folder}/${filename}`,
    };
  }
  if (num <= 24) {
    return {
      id: slug,
      name,
      rarity: 'mythic',
      image: `/cards/${folder}/${filename}`,
    };
  }
  return {
    id: slug,
    name,
    rarity: 'unique',
    image: `/cards/${folder}/${filename}`,
  };
}

export const CREATURES: Creature[] = [
  ...COMMON_FILES.map((file) => parseCreature('common', file)),
  ...EXPANSION_FILES.map((file) => parseCreature('expansion', file)),
  ...WAVE2_FILES.map(parseWave2),
];

const CREATURES_BY_RARITY: Record<Rarity, Creature[]> = {
  common: CREATURES.filter((c) => c.rarity === 'common'),
  rare: CREATURES.filter((c) => c.rarity === 'rare'),
  epic: CREATURES.filter((c) => c.rarity === 'epic'),
  legendary: CREATURES.filter((c) => c.rarity === 'legendary'),
  mythic: CREATURES.filter((c) => c.rarity === 'mythic'),
  unique: CREATURES.filter((c) => c.rarity === 'unique'),
};

export function creaturesByRarity(r: Rarity): Creature[] {
  return CREATURES_BY_RARITY[r] ?? [];
}
