import type { Metadata } from 'next';
import Link from 'next/link';
import { MorphDemo } from '@/components/MorphDemo';
import { siteUrl, toastoryVersion } from '@/lib/release';

export const metadata: Metadata = {
  title: 'Packages and platform integrations',
  description: 'Install Toastory for JavaScript, React, Vue, Svelte, Angular, React Native, Flutter, Laravel or Django.',
  alternates: { canonical: `${siteUrl}/packages` },
};

const packages = [
  {
    name: 'JavaScript and TypeScript',
    description: 'Browser toasts, dialogs, action sheets, bottom sheets, loading overlays and multi-step flows. Includes adapters for React, Next.js, Vue, Nuxt, Angular, Svelte, and Electron.',
    install: 'npm install toastory',
    registry: `https://www.npmjs.com/package/toastory/v/${toastoryVersion}`,
    source: 'https://github.com/iamtashanto/toastory',
  },
  {
    name: 'React Native',
    description: 'Native notification cards, stacking and replacement, gestures, haptics, and accessible actions. Uses the same npm package with a native import.',
    install: "import { Toaster, toast } from 'toastory/native';",
    registry: `https://www.npmjs.com/package/toastory/v/${toastoryVersion}`,
    source: 'https://github.com/iamtashanto/toastory/tree/main/src/native',
  },
  {
    name: 'Flutter',
    description: 'Native Material notifications, confirmations, prompts, sheets, and loading overlays.',
    install: 'flutter pub add toastory_flutter',
    registry: 'https://pub.dev/packages/toastory_flutter',
    source: 'https://github.com/iamtashanto/toastory-flutter',
  },
  {
    name: 'Laravel',
    description: 'Blade component and flash notifications with the web assets included in Composer.',
    install: 'composer require iamtashanto/toastory-laravel',
    registry: 'https://packagist.org/packages/iamtashanto/toastory-laravel',
    source: 'https://github.com/iamtashanto/toastory-laravel',
  },
  {
    name: 'Django',
    description: 'Django messages and a template tag for the same browser toolkit, with static assets included.',
    install: 'python -m pip install iamtashanto-toastory-django',
    registry: 'https://pypi.org/project/iamtashanto-toastory-django/',
    source: 'https://github.com/iamtashanto/toastory-django',
  },
];

export default function PackagesPage() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-5xl px-4 py-12 sm:px-6 sm:py-20">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Packages and integrations</h1>
      <p className="mt-4 max-w-2xl text-[var(--site-muted)]">Choose the installation for your application. Each package includes a quick start and describes which feedback patterns it supports.</p>
      <MorphDemo />
      <ul className="mt-10 divide-y divide-[var(--site-border)] border-y border-[var(--site-border)]">
        {packages.map((entry) => (
          <li key={entry.name} className="grid gap-3 py-6 sm:grid-cols-[1fr_1fr] sm:gap-8">
            <div>
              <h2 className="text-lg font-semibold">{entry.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--site-muted)]">{entry.description}</p>
            </div>
            <div className="min-w-0">
              <pre className="overflow-x-auto rounded-lg border border-[var(--site-border)] bg-[var(--site-surface)] p-3 text-sm"><code>{entry.install}</code></pre>
              <div className="mt-3 flex flex-wrap gap-5 text-sm">
                <a className="underline underline-offset-4" href={entry.registry}>Package registry</a>
                <a className="underline underline-offset-4" href={entry.source}>Source and setup</a>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <section className="mt-8 rounded-xl border border-[var(--site-border)] p-5">
        <h2 className="text-lg font-semibold">React and shadcn projects</h2>
        <p className="mt-2 text-sm text-[var(--site-muted)]">This registry item installs Toastory and adds a client-side host to your components directory. Render the host once in your app layout.</p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--site-surface)] p-3 text-sm"><code>npx shadcn@latest add https://toastory.tashanto.com/r/toastory.json</code></pre>
      </section>
      <p className="mt-8 text-sm"><Link className="underline underline-offset-4" href="/playground">Open the web playground</Link></p>
    </main>
  );
}
