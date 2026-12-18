import { staticMetadata } from '@/lib/site-metadata';
import React from 'react';

export const metadata = staticMetadata('/roadmap');

export default function RoadmapPage() {
  const roadmapItems = [
    {
      quarter: 'v0.1.0 — Current Release',
      status: 'Completed',
      items: [
        'Zero-dependency core engine with pausable timers',
        '21 theme presets with contrast-checked tokens',
        'Complete dialog toolkit (confirm, prompt with 16 input types, steps)',
        'Swipe gesture velocity snapping in 4 directions',
        'Full React, Vue, Svelte, Angular, and React Native adapters',
      ],
    },
    {
      quarter: 'v0.2.0 — Next Milestone',
      status: 'In Progress',
      items: [
        'Web Components / Custom Elements standalone custom tag bundle',
        'Built-in audio cues using Web Audio API synthesis (zero MP3 assets)',
        'React Native VisionOS spatial glass elevation presets',
        'Interactive Figma tokens bridge export plugin',
      ],
    },
    {
      quarter: 'v1.0.0 — Stable LTS',
      status: 'Planned',
      items: [
        'Long-term API stability guarantee and semver lock',
        'Automated Visual Regression CI bot with Playwright screenshots',
        'Pre-compiled WASM blur filter fallback for canvas environments',
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-left">
      <div className="border-b border-[var(--site-border)] pb-6 mb-12">
        <span className="text-xs font-semibold text-[var(--site-link)] uppercase tracking-wider">Future Vision</span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--site-fg)] tracking-tight mt-1 mb-4">
          Public Roadmap
        </h1>
        <p className="text-base text-[var(--site-muted)]">
          Our planned milestones and open-source feature commitments for upcoming toastory releases.
        </p>
      </div>

      <div className="space-y-10">
        {roadmapItems.map((milestone) => (
          <div key={milestone.quarter} className="p-6 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[var(--site-fg)]">{milestone.quarter}</h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  milestone.status === 'Completed'
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-[var(--site-positive-text)]'
                    : milestone.status === 'In Progress'
                    ? 'bg-blue-500/15 border border-blue-500/30 text-[var(--site-link)]'
                    : 'bg-[var(--site-surface)] text-[var(--site-muted)]'
                }`}
              >
                {milestone.status}
              </span>
            </div>

            <ul className="space-y-2 text-sm text-[var(--site-muted)]">
              {milestone.items.map((it, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-[var(--site-link)]">▸</span>
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
