'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DOC_NAVIGATION } from '@/lib/docs/docs-data';
import { sitePages } from '@/lib/site-metadata';

const index = [
  ...Object.entries(sitePages).filter(([url]) => url !== '/').map(([url, [title, snippet]]) => ({
    title, snippet, url, category: 'Website',
  })),
  ...DOC_NAVIGATION.flatMap(({ title, items }) => items.map((item) => ({
    title: item.title, snippet: item.summary, url: `/docs/${item.slug}`, category: title,
  }))),
];

export function SearchModal({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    dialog?.showModal();
    inputRef.current?.focus();
    return () => {
      dialog?.close();
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = terms.length ? index.map((item) => {
    const primary = `${item.title} ${item.url}`.toLowerCase();
    const secondary = `${item.category} ${item.snippet}`.toLowerCase();
    const matches = terms.map((term) => primary.includes(term) ? 2 : Number(secondary.includes(term)));
    return { item, score: matches.every(Boolean) ? matches.reduce((total, match) => total + match, 0) : 0 };
  }).filter(({ score }) => score > 0).sort((left, right) => right.score - left.score).map(({ item }) => item) : index.slice(0, 8);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search Toastory"
      className="mx-auto mt-20 w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-[var(--site-fg)] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          onClose();
        }
      }}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="flex items-center gap-3 border-b border-[var(--site-border)] bg-[var(--site-surface)] p-3">
        <input
          ref={inputRef}
          type="search"
          aria-label="Search guides, packages and demos"
          placeholder="Search guides, packages and demos"
          className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-2 text-base"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelectedIndex(0);
            resultsRef.current?.scrollTo({ top: 0 });
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || results.length === 0) return;
            if (event.key === 'Enter') {
              event.preventDefault();
              router.push(results[selectedIndex].url);
              onClose();
            } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              const offset = event.key === 'ArrowDown' ? 1 : -1;
              const next = (selectedIndex + offset + results.length) % results.length;
              setSelectedIndex(next);
              resultsRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
            }
          }}
        />
        <button type="button" onClick={onClose} className="rounded-md border border-[var(--site-border)] px-3 py-2 text-sm">
          Close
        </button>
      </div>
      <p role="status" className="sr-only">{results.length} search results</p>
      <div ref={resultsRef} className="max-h-[min(24rem,65dvh)] overflow-y-auto p-2">
        {results.length === 0 ? (
          <p className="p-6 text-sm text-[var(--site-muted)]">No matches for “{query}”.</p>
        ) : results.map((item, position) => (
          <Link
            key={item.url}
            href={item.url}
            onClick={onClose}
            className={`block rounded-lg px-4 py-3 hover:bg-[var(--site-surface)] ${position === selectedIndex ? 'bg-blue-600/15' : ''}`}
          >
            <span className="block text-xs font-semibold text-[var(--site-link)]">{item.category}</span>
            <span className="block text-sm font-medium">{item.title}</span>
            <span className="block text-xs text-[var(--site-muted)]">{item.snippet}</span>
          </Link>
        ))}
      </div>
    </dialog>
  );
}
