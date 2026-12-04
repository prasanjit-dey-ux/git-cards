import type { Metadata } from 'next';
import PullFlow from '@/components/PullFlow';

export const metadata: Metadata = { icons: { icon: '/icon-eclipse.png' } };

export default function HomeEclipse() {
  return <PullFlow variant="split" holo bg="eclipse" />;
}
