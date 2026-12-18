import type { Metadata } from 'next';
import { siteUrl, toastoryVersion } from './release';

export const sitePages = {
  '/': ['Toast notifications, dialogs and sheets for web and mobile', 'Build toasts, dialogs, bottom sheets and loading overlays with Toastory. Explore React, Vue, Svelte, Angular, Flutter, Laravel and Django integrations.'],
  '/about': ['About Toastory', 'Learn how Toastory organizes its open-source feedback components, themes, renderers and platform packages.'],
  '/changelog': ['Changelog', 'Read Toastory release notes covering notification behavior, dialog fixes, native rendering and platform support.'],
  '/docs': ['Documentation', 'Install Toastory and learn its notification, dialog, sheet, loading, theming and accessibility APIs.'],
  '/features': ['Feedback components and live examples', 'Try Toastory notifications, confirmations, prompts, sheets and loading overlays with runnable examples.'],
  '/packages': ['Packages and platform integrations', 'Install Toastory for JavaScript, React Native, Flutter, Laravel or Django. Find source repositories and platform quickstarts.'],
  '/playground': ['Toast, dialog and sheet playground', 'Configure and preview Toastory notifications, dialogs, action sheets, bottom sheets and progress overlays. Copy code or share a preset.'],
  '/privacy': ['Privacy policy', 'Read how the Toastory documentation site and browser demos handle data and preferences.'],
  '/roadmap': ['Roadmap', 'Review Toastory capabilities, release milestones and planned development.'],
  '/security': ['Security policy', 'Find Toastory’s vulnerability reporting channels and release security practices.'],
  '/themes': ['Theme gallery and CSS tokens', 'Preview Toastory’s 21 theme presets in light and dark mode and learn how to use the matching CSS imports.'],
} as const;

export const homeTitle = sitePages['/'][0];
export const homeDescription = sitePages['/'][1];

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, siteUrl).href;
  const image = { url: '/og-image.png', width: 1200, height: 630, alt: 'Toastory UI feedback toolkit' };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [image], type: 'website', siteName: 'Toastory', locale: 'en_US' },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

export function staticMetadata(path: keyof typeof sitePages): Metadata {
  const [title, description] = sitePages[path];
  return pageMetadata(path, title, description);
}

export const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  '@id': `${siteUrl}/#software`,
  name: 'Toastory',
  url: siteUrl,
  description: homeDescription,
  version: toastoryVersion,
  codeRepository: 'https://github.com/iamtashanto/toastory',
  programmingLanguage: ['TypeScript', 'JavaScript'],
  runtimePlatform: ['Web', 'React Native'],
  license: 'https://opensource.org/license/mit',
  sameAs: ['https://www.npmjs.com/package/toastory'],
  author: { '@type': 'Person', name: 'Tanvir Ahamed Shanto', url: 'https://tashanto.com' },
};
