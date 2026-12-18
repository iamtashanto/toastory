import { staticMetadata } from '@/lib/site-metadata';

export const metadata = staticMetadata('/playground');

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
