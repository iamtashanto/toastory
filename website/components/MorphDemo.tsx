'use client';

import { useEffect, useRef } from 'react';
import { ui } from 'toastory';

export function MorphDemo() {
  const cleanup = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => cleanup.current?.(), []);

  function demonstrate() {
    cleanup.current?.();
    const { stack, position, theme } = ui.toastStore.config.get();
    ui.configure({ stack: 'replace', position: 'top-center', theme: 'ios-glass' });
    const id = ui.toast.loading('Uploading report', { progress: 0.15, meta: 'Demo' });
    const timer = window.setTimeout(() => {
      ui.toast.update(id, {
        type: 'success',
        title: 'Report uploaded',
        description: 'Uploaded to the project folder.',
        progress: null,
        action: {
          label: 'Undo',
          onClick: () => ({ type: 'info', title: 'Upload undone', description: '', action: null, duration: 3500 }),
        },
      });
    }, 900);
    cleanup.current = () => {
      window.clearTimeout(timer);
      ui.toast.dismiss(id);
      ui.configure({ stack, position, theme });
    };
  }

  return (
    <section className="mt-10 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 sm:p-8">
      <h2 className="text-xl font-semibold">Single-card notifications</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--site-muted)]">
        Use one card for upload progress, completion and an Undo action. New calls replace the current card in the same position.
      </p>
      <button type="button" onClick={demonstrate}
        className="mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2">
        Simulate upload
      </button>
      <pre className="mt-5 overflow-x-auto rounded-lg border border-[var(--site-border)] p-4 text-sm">
        <code>{"ui.configure({ stack: 'replace' });\nconst upload = ui.toast.loading('Uploading', { progress: 0.15 });\nui.toast.update(upload, { type: 'success', title: 'Uploaded', progress: null });"}</code>
      </pre>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium">Add a text reveal</summary>
        <p className="mt-2 text-[var(--site-muted)]">Assign a title class to run a stepped reveal. The full title remains available to screen readers, and the animation follows the reduced-motion setting.</p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-[var(--site-border)] p-4"><code>{"toast('Report uploaded', { classNames: { title: 'toast-reveal' } });"}</code></pre>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-[var(--site-border)] p-4"><code>{"@media (prefers-reduced-motion: no-preference) {\n  .toast-reveal { animation: toast-reveal 400ms steps(12) both; }\n  @keyframes toast-reveal { from { clip-path: inset(0 100% 0 0); } }\n}"}</code></pre>
      </details>
    </section>
  );
}
