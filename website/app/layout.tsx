import type { Metadata } from 'next';
import './globals.css';
import { siteUrl } from '@/lib/release';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Toastory', template: '%s | Toastory' },
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
              try {
                var saved = localStorage.getItem('toastory-theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                var mode = saved === 'light' || saved === 'dark' ? saved : (prefersDark ? 'dark' : 'light');
                document.documentElement.setAttribute('data-theme', mode);
                document.documentElement.classList.remove('light', 'dark');
                document.documentElement.classList.add(mode);
              } catch (e) {}
            })()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--site-bg)] text-[var(--site-fg)] transition-colors duration-200 selection:bg-blue-500/30 font-sans">
        {/* Skip to Main Content Link for WCAG AA compliance */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Global Frosted Glass Header */}
        <Header />

        {/* Main Content Area */}
        <main id="main-content" className="flex-1 min-w-0 flex flex-col" tabIndex={-1}>
          {children}
        </main>

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}
