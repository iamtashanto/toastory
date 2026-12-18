import type { DialogOptions, SheetAction } from '../../src/core/types';
import type { PlaygroundConfig } from './playground-config';

type Framework = 'react' | 'nextjs' | 'js' | 'vue' | 'nuxt' | 'angular' | 'svelte' | 'electron' | 'native';

export const BANNER_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160"><rect width="600" height="160" fill="#27488a"/><text x="32" y="96" font-family="system-ui,sans-serif" font-size="30" fill="white">Toastory preview</text></svg>',
)}`;

export const promptChoices = ['Development', 'Staging', 'Production'];

export const wizardSteps = [
  { title: 'Workspace identifier', text: 'Name your development workspace.', input: 'text', placeholder: 'e.g. acme-corp' },
  { title: 'Region selection', text: 'Choose your primary region.', input: 'select', options: ['us-east-1', 'eu-central-1', 'ap-southeast-1'] },
  { title: 'Access level', text: 'Select your authorization tier.', input: 'radio', options: ['Standard Developer', 'Security Lead', 'Organization Admin'] },
] satisfies DialogOptions[];

export const sheetActions = [
  { label: 'Download JSON artifact', value: 'json' },
  { label: 'Export TAR.GZ archive', value: 'tar' },
  { label: 'Delete cached bundle', value: 'delete', tone: 'danger' },
] satisfies SheetAction[];

export function toastSettings(config: PlaygroundConfig) {
  return {
    description: config.description || undefined,
    duration: config.duration,
    position: config.position,
    theme: config.theme,
    richColors: config.richColors,
    invert: config.invert,
    closeButton: config.closeButton,
    progress: config.progress,
    swipe: config.swipeEnabled,
    character: config.character === 'none' ? undefined : config.character,
    island: config.island || undefined,
    hud: config.hud || undefined,
    shake: config.shake || undefined,
    glow: config.glow || undefined,
    gradientBorder: config.gradientBorder || undefined,
    image: config.showBannerImage ? BANNER_IMAGE : undefined,
    discardText: config.discardText.trim() || undefined,
    kbd: config.kbdBadge.trim() || undefined,
  };
}

export function overlaySettings(config: PlaygroundConfig) {
  return {
    title: config.title,
    text: config.description,
    theme: config.theme,
    backdrop: config.backdrop,
    allowOutsideClick: config.allowOutsideClick,
    allowEscape: config.allowEscape,
  };
}

export function dialogSettings(config: PlaygroundConfig) {
  const alert = config.feedbackKind === 'alert';
  const prompt = config.feedbackKind === 'prompt';
  return {
    ...overlaySettings(config),
    tone: config.dialogTone,
    draggable: config.draggable,
    reverseButtons: config.reverseButtons,
    confirmButton: { label: config.actionLabel || (alert ? 'Acknowledge' : prompt ? 'Submit value' : 'Confirm action') },
    cancelButton: alert ? undefined : { label: config.cancelLabel || 'Cancel' },
    input: prompt ? config.promptInputType : undefined,
    inputValue: prompt && config.promptInputType === 'email' ? 'developer@example.com' : undefined,
    placeholder: prompt ? 'Enter requested value…' : undefined,
    options: prompt && config.promptInputType === 'select' ? promptChoices : undefined,
  };
}

function literal(value: unknown, indent = 2): string {
  return JSON.stringify(value, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\n/g, '\n' + ' '.repeat(indent));
}

function generateBody(config: PlaygroundConfig, native: boolean) {
  const c = config;
  const style = { theme: c.theme, position: c.position, duration: c.duration };
  const nativeOptions = { description: c.description, position: c.position, duration: c.duration, closeButton: c.closeButton };
  switch (c.feedbackKind) {
    case 'toast': {
      const options = native ? nativeOptions : toastSettings(c);
      const callbacks = native ? [] : [
        c.showTimestamp && 'timestamp: new Date()',
        c.showToggle && "toggle: { label: 'Live Sync', checked: true, onChange: (value) => toast.info(value ? 'Live Sync enabled' : 'Live Sync disabled') }",
        c.actionLabel.trim() && `action: { label: ${literal(c.actionLabel.trim())}, onClick: () => toast.success('Action completed') }`,
        c.cancelLabel.trim() && `cancel: { label: ${literal(c.cancelLabel.trim())}, onClick: () => toast.info('Dismissed') }`,
      ].filter(Boolean);
      const codeOptions = callbacks.length ? literal(options).slice(0, -4) + ',\n    ' + callbacks.join(',\n    ') + '\n  }' : literal(options);
      return [
        !native && c.soundEnabled ? `ui.sound(${literal(c.soundCue)}, ${c.soundVolume});` : '',
        `toast.${c.toastType}(${literal(c.title)}, ${codeOptions});`,
      ].filter(Boolean).join('\n  ');
    }
    case 'promise':
      return `const task = new Promise((resolve) => setTimeout(resolve, 1200));
  toast.promise(task, ${literal({
    loading: c.title || 'Syncing…',
    success: c.description || 'Sync complete.',
    error: 'Sync failed.',
  })}, ${literal(native ? nativeOptions : style)});`;
    case 'alert':
      return `await ui.alert(${literal(dialogSettings(c))});`;
    case 'confirm':
    case 'prompt':
      return `const result = await ui.${c.feedbackKind}(${literal(dialogSettings(c))});
  if (result.isConfirmed) toast.success(${literal(c.feedbackKind === 'confirm' ? 'Confirmed' : 'Value submitted')}, ${literal({ theme: c.theme })});`;
    case 'steps':
      return `await ui.steps(${literal(wizardSteps.map((step) => ({
        ...step, theme: c.theme, backdrop: c.backdrop, allowOutsideClick: c.allowOutsideClick, allowEscape: c.allowEscape,
      })))});`;
    case 'sheet':
      return `const result = await ui.sheet(${literal({
        ...overlaySettings(c), message: c.description, actions: sheetActions, cancel: { label: c.cancelLabel || 'Cancel' },
      })});
  if (result.isConfirmed) toast.info('Selected action: ' + String(result.value), ${literal({ theme: c.theme })});`;
    case 'bottomSheet':
      return `ui.bottomSheet(${literal({
        ...overlaySettings(c), snapPoints: [0.4, 0.85], confirmButton: { label: c.actionLabel || 'Apply settings' },
        cancelButton: { label: c.cancelLabel || 'Cancel' },
      })});`;
    case 'loading':
      return `const handle = ui.loading(${literal({
        title: c.title, text: c.description, progress: 0.25, theme: c.theme, backdrop: c.backdrop, allowEscape: c.allowEscape,
      })});
  setTimeout(() => handle.update({ progress: 0.75, text: 'Optimizing modules…' }), 1200);
  setTimeout(() => handle.close(), 2500);`;
  }
}

export function buildPlaygroundSnippet(framework: Framework, config: PlaygroundConfig): string | null {
  if (framework === 'native' && config.feedbackKind !== 'toast' && config.feedbackKind !== 'promise') return null;

  const native = framework === 'native';
  const react = framework === 'react' || framework === 'nextjs';
  const usesToast = ['toast', 'promise', 'confirm', 'prompt', 'sheet'].includes(config.feedbackKind);
  const usesUi = !react || !['toast', 'promise'].includes(config.feedbackKind) || (config.feedbackKind === 'toast' && config.soundEnabled);
  const imports = [
    ...(react ? ['Toaster'] : []),
    ...(usesUi ? ['ui'] : []),
    ...(usesToast ? ['toast'] : []),
  ];
  const source = `import { ${imports.join(', ')} } from 'toastory${react ? '/react' : ''}';
import 'toastory/themes/${config.theme}.css';`;
  const body = generateBody(config, native);
  const setup = react || native ? '' : `ui.configure({ mode: ${literal(config.mode)} });\n  `;
  const handler = `async function showFeedback() {\n  ${setup}${body}\n}`;
  if (native) {
    const position = config.position;
    return `import { Button, View } from 'react-native';
import { Toaster, toast } from 'toastory/native';

${handler}

export default function FeedbackScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Button title="Show feedback" onPress={showFeedback} />
      <Toaster position={${literal(position)}} closeButton={${config.closeButton}} swipeToDismiss={${config.swipeEnabled}} />
    </View>
  );
}`;
  }
  if (react) {
    return `${framework === 'nextjs' ? "'use client';\n\n" : ''}${source}

${handler}

export default function FeedbackDemo() {
  return (
    <>
      <Toaster theme={${literal(config.theme)}} mode={${literal(config.mode)}} position={${literal(config.position)}} />
      <button type="button" onClick={showFeedback}>Show feedback</button>
    </>
  );
}`;
  }
  if (framework === 'vue' || framework === 'nuxt') {
    return `<script setup lang="ts">\n${source}\n\n${handler}\n</script>

<template>
  <button type="button" @click="showFeedback">Show feedback</button>
</template>`;
  }
  if (framework === 'svelte') {
    return `<script lang="ts">\n${source}\n\n${handler}\n</script>

<button type="button" onclick={showFeedback}>Show feedback</button>`;
  }
  if (framework === 'angular') {
    return `import { Component } from '@angular/core';
${source}

${handler}

@Component({
  selector: 'app-feedback',
  standalone: true,
  template: '<button type="button" (click)="showFeedback()">Show feedback</button>',
})
export class FeedbackComponent {
  readonly showFeedback = showFeedback;
}`;
  }
  return `${framework === 'electron' ? '// Run in the Electron renderer process.\n' : ''}${source}

${handler}

const button = document.createElement('button');
button.type = 'button';
button.textContent = 'Show feedback';
button.addEventListener('click', showFeedback);
document.body.append(button);`;
}
