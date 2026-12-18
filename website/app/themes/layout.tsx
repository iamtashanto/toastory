import { staticMetadata } from '@/lib/site-metadata';

export const metadata = staticMetadata('/themes');

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
