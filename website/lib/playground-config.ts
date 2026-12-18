import type { RobotCharacter, ToastPosition } from '../../src/core/types';
import { THEME_REGISTRY } from './theme-generator';

export const defaultConfig = {
  theme: 'ios-glass',
  mode: 'dark' as 'dark' | 'light',
  position: 'top-center' as ToastPosition,
  soundEnabled: true,
  soundCue: 'crystal',
  soundVolume: 0.5,
  duration: 4000,
  richColors: false,
  invert: false,
  closeButton: true,
  feedbackKind: 'toast' as 'toast' | 'promise' | 'confirm' | 'prompt' | 'alert' | 'steps' | 'sheet' | 'bottomSheet' | 'loading',
  toastType: 'success' as 'success' | 'error' | 'info' | 'warning' | 'loading',
  character: 'none' as 'none' | RobotCharacter,
  island: false,
  hud: false,
  shake: false,
  glow: false,
  gradientBorder: false,
  showBannerImage: false,
  discardText: '',
  kbdBadge: '',
  showTimestamp: false,
  showToggle: false,
  dialogTone: 'danger' as 'info' | 'warning' | 'danger',
  promptInputType: 'text' as 'text' | 'email' | 'password' | 'number' | 'range' | 'select' | 'date' | 'otp',
  backdrop: 'blur' as 'blur' | 'dim' | 'none',
  allowOutsideClick: true,
  allowEscape: true,
  draggable: false,
  reverseButtons: false,
  swipeEnabled: true,
  title: 'Deployment Finished',
  description: 'All 24 microservices updated in us-east-1.',
  actionLabel: 'View Telemetry',
  cancelLabel: 'Dismiss',
  progress: 'bar' as 'none' | 'bar' | 'ring',
};

export type PlaygroundConfig = typeof defaultConfig;

const allowedValues: Partial<Record<keyof PlaygroundConfig, readonly string[]>> = {
  theme: THEME_REGISTRY.map(({ name }) => name),
  mode: ['dark', 'light'],
  position: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right', 'center', 'middle'],
  soundCue: ['crystal', 'ding', 'mallet', 'bell', 'bubble', 'chime', 'pop', 'subtle', 'success', 'warning', 'error', 'snap', 'whoosh', 'ping'],
  feedbackKind: ['toast', 'promise', 'confirm', 'prompt', 'alert', 'steps', 'sheet', 'bottomSheet', 'loading'],
  toastType: ['success', 'error', 'info', 'warning', 'loading'],
  character: ['none', 'wave', 'success', 'error', 'think', 'loading', 'sleep', 'shock', 'search', 'headPalm', 'base'],
  dialogTone: ['info', 'warning', 'danger'],
  promptInputType: ['text', 'email', 'password', 'number', 'range', 'select', 'date', 'otp'],
  backdrop: ['blur', 'dim', 'none'],
  progress: ['none', 'bar', 'ring'],
};

export function encodePlayground(config: PlaygroundConfig): string {
  return '#' + encodeURIComponent(JSON.stringify(config));
}

export function decodePlayground(hash: string): PlaygroundConfig {
  const restored = { ...defaultConfig };
  try {
    const value: unknown = JSON.parse(decodeURIComponent(hash.slice(1)));
    if (!value || typeof value !== 'object' || Array.isArray(value)) return restored;
    const input = value as Record<string, unknown>;

    for (const [key, defaultValue] of Object.entries(defaultConfig)) {
      const field = key as keyof PlaygroundConfig;
      const candidate = field === 'position' && input.position === 'center-center' ? 'center' : input[field];
      const allowed = allowedValues[field];
      if (typeof candidate !== typeof defaultValue) continue;
      if (typeof candidate === 'string' && (candidate.length > 2000 || (allowed && !allowed.includes(candidate)))) continue;
      if (typeof candidate === 'number' && (candidate < 0 || candidate > (field === 'soundVolume' ? 1 : 10000))) continue;
      Object.assign(restored, { [field]: candidate });
    }
  } catch {
    // Invalid or unrelated fragments leave the default configuration in place.
  }
  return restored;
}
