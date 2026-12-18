import { siteUrl, toastoryVersion } from '@/lib/release';
import { DOC_NAVIGATION } from '@/lib/docs/docs-data';

export const dynamic = 'force-static';

export async function GET() {
  let output = `# Toastory
> Open-source UI feedback toolkit for toast notifications, confirmations, prompts, sheets, and loading indicators. The JavaScript core has zero runtime dependencies.

JavaScript package version: ${toastoryVersion}. License: MIT.

- [Source repository](https://github.com/iamtashanto/toastory)
- [npm registry](https://www.npmjs.com/package/toastory)
- [Packages and platform quickstarts](${siteUrl}/packages)
- [JavaScript quickstart](${siteUrl}/docs/getting-started/quickstart)
- [Live web playground](${siteUrl}/playground)
- [Theme gallery](${siteUrl}/themes)
- [Release notes](${siteUrl}/changelog)
- [Full reference in Markdown](${siteUrl}/llms-full.txt)

The web API provides toasts, dialogs, sheets, and overlays. The React Native entry point provides native toast notifications. Flutter, Laravel, and Django use their own packages and installation instructions.

## Key APIs
- \`import { ui, toast } from 'toastory'\`
- \`toast.success(message, options)\` / \`toast.error()\` / \`toast.warning()\` / \`toast.info()\`
- \`toast.promise(promise, { loading, success, error })\`
- \`await ui.confirm({ title, text, tone: 'danger' })\`
- \`await ui.prompt({ title, input: 'text' | 'otp' | 'range' | ... })\`
- \`await ui.steps(stepsArray)\`
- \`ui.bottomSheet({ title, snapPoints: [0.4, 0.8] })\`
- \`ui.sheet({ title, actions: [...] })\`
- \`ui.loading({ text, progress })\`

- \`ui.configure({ stack: 'replace' })\` enables a single replacement card per position.

## Documentation Pages
`;

  DOC_NAVIGATION.forEach((sec) => {
    output += `\n### ${sec.title}\n`;
    sec.items.forEach((it) => {
      output += `- [${it.title}](${siteUrl}/docs/${it.slug}): ${it.summary}\n`;
    });
  });

  return new Response(output, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

