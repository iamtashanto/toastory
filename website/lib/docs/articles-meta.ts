import type { DocArticle } from './docs-data';

export const META_ARTICLES: Record<string, DocArticle> = {
  // 1. FAQ
  'meta/faq': {
    slug: 'meta/faq',
    title: 'Frequently Asked Questions (FAQ)',
    description: 'Common questions regarding bundle size, browser support, accessibility, and architectural decisions.',
    category: 'Meta & Reference',
    lastUpdated: 'October 2026',
    headings: [
      { id: 'zero-deps', title: 'Is toastory truly zero runtime dependencies?' },
      { id: 'browser-support', title: 'Which browsers are supported?' },
      { id: 'bundle-size', title: 'How is the under 6 KB bundle size achieved?' },
      { id: 'tree-shaking', title: 'Does importing toasts pull dialog and modal code?' },
    ],
    content: `
# Frequently Asked Questions

### Is toastory truly zero runtime dependencies?
**Yes.** The published package on npm has zero entries in \`dependencies\`. All framework bindings (React, Vue, Svelte, Angular, React Native) are marked as optional peer dependencies.

---

### Which browsers are supported?
toastory supports all modern browsers:
- Chrome / Chromium >= 88
- Safari / iOS Safari >= 14
- Firefox >= 85
- Edge >= 88

For older browsers lacking \`backdrop-filter\`, toastory automatically falls back to solid background colors via CSS \`@supports\`.

---

### How is the under 6 KB bundle size achieved?
toastory uses pure TypeScript compiled with tsup (esbuild) with strict tree-shaking flags. Toast logic is completely decoupled from modal and bottom sheet controllers.

---

### Does importing toasts pull dialog and modal code?
**No.** Tree-shaking guarantees that if you only import \`toast\` and \`<Toaster />\`, bundlers discard all dialog, prompt, sheet, and wizard code from your production bundle.
`,
  },

  // 2. TROUBLESHOOTING
  'meta/troubleshooting': {
    slug: 'meta/troubleshooting',
    title: 'Troubleshooting & Solutions',
    description: 'Diagnose common setup issues: hydration mismatches, z-index layering conflicts, CSP rules, and CSS imports.',
    category: 'Meta & Reference',
    lastUpdated: 'October 2026',
    headings: [
      { id: 'css-missing', title: 'Toasts appear transparent or unstyled' },
      { id: 'hydration-errors', title: 'Next.js hydration warning on <body>' },
      { id: 'z-index-conflicts', title: 'Modals appearing underneath navigation headers' },
      { id: 'csp-headers', title: 'Content Security Policy (CSP) blocking styles' },
    ],
    content: `
# Troubleshooting & Solutions

### Toasts appear transparent or unstyled
**Cause**: The theme CSS was not imported into your global application entrypoint.
**Fix**: Add the theme stylesheet import to your root layout:
\`\`\`typescript
import 'toastory/themes/ios-glass.css';
\`\`\`

---

### Next.js hydration warning on <body>
**Cause**: A browser extension or layout component mutated the DOM before React hydration completed.
**Fix**: Add \`suppressHydrationWarning\` to \`<html>\` in \`app/layout.tsx\`. toastory's React adapter avoids mounting to the DOM until after hydration completes.

---

### Modals appearing underneath navigation headers
**Cause**: A fixed header has a high \`z-index\` exceeding the default.
**Fix**: toastory uses \`--gk-z: 2147483000\` by default. You can increase this globally in your CSS:
\`\`\`css
:root {
  --gk-z: 2147483647;
}
\`\`\`
`,
  },

  // 3. BENCHMARKS
  'meta/benchmarks': {
    slug: 'meta/benchmarks',
    title: 'JavaScript Bundle Size and Benchmarks',
    description: 'Reproduce Toastory’s JavaScript bundle size checks and see which assets contribute to each budget.',
    category: 'Meta & Reference',
    lastUpdated: 'December 2026',
    headings: [
      { id: 'gzip-bundle-size-budgets', title: 'Gzip Bundle Size Budgets' },
      { id: 'reproduce-the-checks', title: 'Reproduce the Checks' },
    ],
    content: `
# JavaScript Bundle Size and Benchmarks

### Gzip Bundle Size Budgets

| Bundle | What the check measures | Budget |
| :--- | :--- | :--- |
| Core toast with one theme | Minified core entry and the Basic toast stylesheet, compressed together | Under 6 KB |
| Full web entry | Minified JavaScript including the toast and dialog APIs | Under 22 KB |
| Individual theme stylesheets | Toast and dialog CSS modules, measured separately | Under 4 KB per file |

### Reproduce the Checks

Run \`npm ci\`, \`npm run build\` and \`npm run size\` from a checkout of the Toastory repository.

The size script bundles the target entries with esbuild, compresses the output with Node's gzip implementation, and checks that a toast-only import leaves dialog and sheet code out of the bundle. The results measure package artifacts. Measure your own application build for its final download size and runtime behavior.
`,
  },
};
