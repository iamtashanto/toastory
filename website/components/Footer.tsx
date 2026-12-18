import React from 'react';
import Link from 'next/link';
import { toastoryVersion } from '@/lib/release';

export function Footer() {
  return (
    <footer className="w-full border-t border-[var(--site-border)] bg-[var(--site-bg)] text-[var(--site-muted)] py-16 px-4 sm:px-6 relative z-10 transition-colors">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="md:col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl overflow-hidden shadow-sm flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="toastory logo" className="w-8 h-8" width={32} height={32} />
            </div>
            <span className="font-bold text-lg text-[var(--site-fg)]">toastory</span>
          </Link>
          <p className="text-sm text-[var(--site-muted)] max-w-sm leading-relaxed">
            Complete UI feedback toolkit for modern web and mobile. Toasts with real spring physics, Dynamic Island &amp; robot mascots, dialogs, bottom sheets, and loading overlays with an Apple-style frosted glass aesthetic.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--site-surface-raised)] border border-[var(--site-border)] text-[var(--site-positive-text)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Zero Dependencies
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--site-surface-raised)] border border-[var(--site-border)] text-[var(--site-link)]">
              Keyboard and screen reader support
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--site-surface-raised)] border border-[var(--site-border)] text-[var(--site-fg)]">
              v{toastoryVersion} · MIT License
            </span>
          </div>
          <div className="pt-2">
            <a
              href="https://www.supportkori.com/iamtashanto"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 text-[var(--site-negative-text)] border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all shadow-sm group"
            >
              <svg className="w-3.5 h-3.5 text-[var(--site-negative-text)] group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span>Support the creator on SupportKori</span>
            </a>
          </div>
        </div>

        {/* Documentation Links */}
        <div>
          <h3 className="text-sm font-semibold text-[var(--site-fg)] tracking-wider uppercase mb-3">Documentation</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/docs/getting-started/introduction" className="hover:text-[var(--site-fg)] transition-colors">
                Introduction
              </Link>
            </li>
            <li>
              <Link href="/docs/getting-started/installation" className="hover:text-[var(--site-fg)] transition-colors">
                Installation
              </Link>
            </li>
            <li>
              <Link href="/docs/getting-started/quickstart" className="hover:text-[var(--site-fg)] transition-colors">
                Quickstart
              </Link>
            </li>
            <li>
              <Link href="/docs/guides/toasts" className="hover:text-[var(--site-fg)] transition-colors">
                Toasts Guide
              </Link>
            </li>
            <li>
              <Link href="/docs/guides/dialogs" className="hover:text-[var(--site-fg)] transition-colors">
                Dialogs & Prompts
              </Link>
            </li>
            <li>
              <Link href="/docs/theming/tokens" className="hover:text-[var(--site-fg)] transition-colors">
                Token Reference
              </Link>
            </li>
          </ul>
        </div>

        {/* Interactive Hub */}
        <div>
          <h3 className="text-sm font-semibold text-[var(--site-fg)] tracking-wider uppercase mb-3">Interactive Hub</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/playground" className="hover:text-[var(--site-fg)] transition-colors">
                Live Playground
              </Link>
            </li>
            <li>
              <Link href="/themes" className="hover:text-[var(--site-fg)] transition-colors">
                Themes Studio (21)
              </Link>
            </li>
            <li>
              <Link href="/features" className="hover:text-[var(--site-fg)] transition-colors">
                Features Catalogue
              </Link>
            </li>
            <li>
              <Link href="/docs/accessibility/principles" className="hover:text-[var(--site-fg)] transition-colors">
                Accessibility Report
              </Link>
            </li>
            <li>
              <Link href="/docs/recipes/form-submission" className="hover:text-[var(--site-fg)] transition-colors">
                Recipe Library
              </Link>
            </li>
            <li>
              <Link href="/docs/api/core" className="hover:text-[var(--site-fg)] transition-colors">
                API Reference
              </Link>
            </li>
          </ul>
        </div>

        {/* Community & Legal */}
        <div>
          <h3 className="text-sm font-semibold text-[var(--site-fg)] tracking-wider uppercase mb-3">Community &amp; Trust</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-[var(--site-fg)] transition-colors">
                About &amp; Mission
              </Link>
            </li>
            <li>
              <Link href="/changelog" className="hover:text-[var(--site-fg)] transition-colors">
                Changelog
              </Link>
            </li>
            <li>
              <Link href="/roadmap" className="hover:text-[var(--site-fg)] transition-colors">
                Public Roadmap
              </Link>
            </li>
            <li>
              <Link href="/security" className="hover:text-[var(--site-fg)] transition-colors">
                Security Policy
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[var(--site-fg)] transition-colors">
                Privacy Pledge
              </Link>
            </li>
            <li>
              <a
                href="https://www.supportkori.com/iamtashanto"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--site-negative-text)] hover:text-[var(--site-negative-text)] font-medium transition-colors flex items-center gap-1.5"
              >
                <span>Sponsor on SupportKori</span>
                <span className="text-[10px]">↗</span>
              </a>
            </li>
            <li>
              <a
                href="https://github.com/iamtashanto/toastory"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--site-fg)] transition-colors"
              >
                GitHub Repository
              </a>
            </li>
            <li>
              <a
                href="https://www.npmjs.com/package/toastory"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--site-fg)] transition-colors"
              >
                npm Package
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[var(--site-border)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--site-muted)] gap-4">
        <p>© 2026 toastory maintainers. Released under the MIT License.</p>
        <p className="text-center sm:text-right">

        </p>
      </div>
    </footer>
  );
}
