import assert from 'node:assert/strict';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { buildPlaygroundSnippet } from '../website/lib/playground-code';
import {
  decodePlayground,
  defaultConfig,
  encodePlayground,
} from '../website/lib/playground-config';

describe('Playground sharing', () => {
  it('restores empty strings, disabled options and non-default states', () => {
    const config = {
      ...defaultConfig,
      theme: 'liquid-glass',
      title: 'বাংলা / toast',
      description: '',
      character: 'headPalm',
      position: 'center',
      soundEnabled: false,
      duration: 0,
      progress: 'ring',
    } as const;
    expect(decodePlayground(encodePlayground(config))).toEqual(config);
  });

  it('reads old share links and rejects unsupported options and malformed fragments', () => {
    const old = {
      theme: 'liquid-glass',
      closeButton: false,
      position: 'bogus',
      soundVolume: 2,
      duration: -1,
      feedbackKind: 'prompt',
      promptInputType: 'select',
    };
    expect(decodePlayground('#' + encodeURIComponent(JSON.stringify(old)))).toEqual({
      ...defaultConfig,
      theme: 'liquid-glass',
      closeButton: false,
      feedbackKind: 'prompt',
      promptInputType: 'select',
    });
    expect(decodePlayground('#%broken')).toEqual(defaultConfig);
  });
});

describe('Playground exports', () => {
  it('exports syntactically valid code for every supported feedback and framework combination', () => {
    const web = ['react', 'nextjs', 'js', 'vue', 'nuxt', 'angular', 'svelte', 'electron'] as const;
    const kinds = [
      'toast',
      'promise',
      'alert',
      'confirm',
      'prompt',
      'steps',
      'sheet',
      'bottomSheet',
      'loading',
    ] as const;
    for (const framework of [...web, 'native'] as const) {
      for (const feedbackKind of kinds) {
        const config = {
          ...defaultConfig,
          title: "It's an example </script>",
          actionLabel: 'View "details"',
          description: 'First line\nSecond line',
          showTimestamp: true,
          showToggle: true,
          feedbackKind,
          promptInputType: 'select',
          progress: 'ring',
        } as const;
        const source = buildPlaygroundSnippet(framework, config);

        if (framework === 'native' && feedbackKind !== 'toast' && feedbackKind !== 'promise') {
          expect(source).toBeNull();
          continue;
        }

        assert.ok(source, `${framework} ${feedbackKind}`);
        const script = source.match(/<script[^>]*>([\s\S]+?)<\/script>/)?.[1] ?? source;
        const jsx = framework === 'react' || framework === 'nextjs' || framework === 'native';

        expect(
          ts.transpileModule(script, {
            fileName: jsx ? 'demo.tsx' : 'demo.ts',
            compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
            reportDiagnostics: true,
          }).diagnostics,
          `${framework} ${feedbackKind}`,
        ).toEqual([]);
        expect(script).not.toContain('example </script>');
        const method =
          feedbackKind === 'toast'
            ? 'toast.success'
            : feedbackKind === 'promise'
              ? 'toast.promise'
              : `ui.${feedbackKind}`;
        expect(script).toContain(method + '(');
      }
    }
  });
});
