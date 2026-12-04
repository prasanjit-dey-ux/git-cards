import DefaultImage from '@/app/opengraph-image';
import { getCard } from '@/lib/card';
import { renderShareImage } from '@/lib/og-share';
import { DEFAULT_TEMPLATE, templateById } from '@/lib/share-templates';

export const alt = 'Commit Creatures 2026 card';
export const contentType = 'image/jpeg';

interface ImageProps {
  params: Promise<{ login: string; template: string }>;
}

export default async function Image({ params }: ImageProps) {
  const { login, template } = await params;
  const card = await getCard(login).catch(() => null);
  if (!card) return DefaultImage();
  return renderShareImage(card, templateById(template) ?? templateById(DEFAULT_TEMPLATE)!);
}
