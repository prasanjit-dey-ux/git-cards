import DefaultImage from '@/app/opengraph-image';
import { getCard } from '@/lib/card';
import { renderShareImage } from '@/lib/og-share';
import { DEFAULT_TEMPLATE, templateById } from '@/lib/share-templates';

export const alt = 'Commit Creatures 2026 card';
export const size = { width: 1600, height: 900 };
export const contentType = 'image/jpeg';

interface ImageProps {
  params: Promise<{ login: string }>;
}

// The plain card URL previews with the Classic template.
export default async function Image({ params }: ImageProps) {
  const { login } = await params;
  const card = await getCard(login).catch(() => null);
  if (!card) return DefaultImage();
  return renderShareImage(card, templateById(DEFAULT_TEMPLATE)!);
}
