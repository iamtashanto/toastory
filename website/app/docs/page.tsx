import Link from 'next/link';
import { DOC_NAVIGATION } from '@/lib/docs/docs-data';
import { staticMetadata } from '@/lib/site-metadata';

export const metadata = staticMetadata('/docs');

export default function DocsIndexPage() {
  return (
    <article className="space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Documentation</h1>
        <p className="max-w-2xl text-[var(--site-muted)]">
          Install Toastory, choose a renderer, and follow the guides for toasts, dialogs, sheets, loading states and themes.
        </p>
        <Link href="/docs/getting-started/quickstart" className="inline-flex rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
          Follow the quickstart
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {DOC_NAVIGATION.map(({ title, items }) => (
          <section key={title} className="rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5">
            <h2 id={title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')} className="scroll-mt-24 font-semibold">{title}</h2>
            <ul className="mt-3 space-y-3">
              {items.map(({ slug, title, summary }) => (
                <li key={slug}>
                  <Link href={`/docs/${slug}`} className="text-sm font-medium text-[var(--site-link)] hover:underline">{title}</Link>
                  <p className="text-xs text-[var(--site-muted)]">{summary}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
