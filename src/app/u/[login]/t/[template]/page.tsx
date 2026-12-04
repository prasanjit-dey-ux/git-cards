import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CardPage, { generateMetadata as cardMetadata } from '../../page';
import { templateById } from '@/lib/share-templates';

// Same card page as /u/[login]; only the link preview image differs (see opengraph-image here).
interface PageProps {
  params: Promise<{ login: string; template: string }>;
}

export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { login } = await params;
  return cardMetadata({ params: Promise.resolve({ login }) });
}

export default async function Page({ params }: PageProps) {
  const { login, template } = await params;
  if (!templateById(template)) notFound();
  return CardPage({ params: Promise.resolve({ login }) });
}
