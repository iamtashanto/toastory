'use client';

import React, { useState, useEffect } from 'react';
import { ui, toast } from 'toastory';
import type { ToastPosition, RobotCharacter } from 'toastory';
import { THEME_REGISTRY } from '@/lib/theme-generator';
import { CodeSnippet } from '@/components/CodeSnippet';
import { decodePlayground, defaultConfig, encodePlayground, type PlaygroundConfig } from '@/lib/playground-config';
import { buildPlaygroundSnippet, dialogSettings, overlaySettings, sheetActions, toastSettings, wizardSteps } from '@/lib/playground-code';

type FrameworkTab = 'react' | 'nextjs' | 'js' | 'vue' | 'nuxt' | 'angular' | 'svelte' | 'electron' | 'native';

export default function PlaygroundPage() {
  const [settings, setSettings] = useState(defaultConfig);
  const { theme, mode, position, soundEnabled, soundCue, soundVolume, duration, richColors, invert, closeButton, feedbackKind, toastType, character, island, hud, shake, glow, gradientBorder, showBannerImage, discardText, kbdBadge, showTimestamp, showToggle, dialogTone, promptInputType, backdrop, allowOutsideClick, allowEscape, draggable, reverseButtons, swipeEnabled, title, description, actionLabel, cancelLabel, progress } = settings;
  const [activeCodeTab, setActiveCodeTab] = useState<FrameworkTab>('react');
  const [shareStatus, setShareStatus] = useState('');
  const [manualShareUrl, setManualShareUrl] = useState('');

  function set<K extends keyof PlaygroundConfig>(key: K, value: PlaygroundConfig[K]) {
    setSettings((previous) => ({ ...previous, [key]: value }));
  }

  useEffect(() => {
    const restore = () => {
      const { hash, search } = window.location;
      const query = new URLSearchParams(search);
      const initial = { theme: query.get('theme'), mode: query.get('mode') };
      setSettings(decodePlayground(hash || '#' + encodeURIComponent(JSON.stringify(initial))));
    };
    const timer = window.setTimeout(restore, 0);
    window.addEventListener('hashchange', restore);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', restore);
      ui.configure({ mode: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark' });
    };
  }, []);

  const handleShareUrl = async () => {
    const url = new URL(window.location.href);
    url.hash = encodePlayground(settings);
    window.history.replaceState(window.history.state, '', url);
    try {
      await navigator.clipboard.writeText(url.href);
      setShareStatus('Playground link copied.');
      setManualShareUrl('');
    } catch {
      setShareStatus('Copy the playground link from the field below.');
      setManualShareUrl(url.href);
    }
  };

  const applyPreset = (
    preset:
      | 'deployment'
      | 'robot'
      | 'island'
      | 'banner'
      | 'promise'
      | 'danger'
      | 'otp'
      | 'wizard'
      | 'sheet'
      | 'bottomSheet'
      | 'loading',
  ) => {
    setSettings(defaultConfig);

    if (preset === 'deployment') {
      set('feedbackKind', 'toast');
      set('toastType', 'success');
      set('title', 'Deployment Succeeded');
      set('description', '12 edge containers live on us-east in 410ms.');
      set('actionLabel', 'View Telemetry');
      set('cancelLabel', 'Dismiss');
      set('theme', 'ios-glass');
      set('richColors', true);
      set('progress', 'bar');
      set('soundCue', 'success');
    } else if (preset === 'robot') {
      set('feedbackKind', 'toast');
      set('toastType', 'success');
      set('character', 'wave');
      set('title', 'AI Build Agent Ready');
      set('description', 'Animated SVG robot mascot with spring entrance physics.');
      set('actionLabel', 'Inspect');
      set('cancelLabel', 'Later');
      set('theme', 'ios-glass');
      set('soundCue', 'crystal');
      set('glow', true);
    } else if (preset === 'island') {
      set('feedbackKind', 'toast');
      set('toastType', 'info');
      set('island', true);
      set('title', 'FaceTime Audio Connected');
      set('description', 'Elena Rostova · 02:45 duration');
      set('actionLabel', 'End Call');
      set('cancelLabel', 'Mute');
      set('theme', 'ios-glass');
      set('soundCue', 'chime');
    } else if (preset === 'banner') {
      set('feedbackKind', 'toast');
      set('toastType', 'success');
      set('showBannerImage', true);
      set('kbdBadge', '⌘B');
      set('discardText', 'Discard');
      set('showTimestamp', true);
      set('showToggle', true);
      set('title', 'toastory v0.3.5 Engine');
      set('description', 'Full-bleed header banner, custom discard label, and inline switch.');
      set('actionLabel', 'Explore');
      set('cancelLabel', '');
      set('theme', 'ios-glass');
      set('soundCue', 'mallet');
    } else if (preset === 'promise') {
      set('feedbackKind', 'promise');
      set('title', 'Syncing cloud database...');
      set('description', 'Streaming latest database snapshot to edge clusters.');
      set('theme', 'ios-glass');
      set('soundCue', 'pop');
    } else if (preset === 'danger') {
      set('feedbackKind', 'confirm');
      set('dialogTone', 'danger');
      set('title', 'Delete Production Cluster?');
      set('description', 'This operation permanently terminates 48 database instances and cannot be undone.');
      set('actionLabel', 'Delete Cluster');
      set('cancelLabel', 'Cancel');
      set('backdrop', 'blur');
      set('theme', 'ios-glass');
    } else if (preset === 'otp') {
      set('feedbackKind', 'prompt');
      set('promptInputType', 'otp');
      set('title', 'Two-Factor Authentication');
      set('description', 'Enter the 6-digit security code sent to your registered authenticator app:');
      set('actionLabel', 'Verify Code');
      set('cancelLabel', 'Cancel');
      set('theme', 'ios-glass');
    } else if (preset === 'wizard') {
      set('feedbackKind', 'steps');
      set('title', 'Project Setup Wizard');
      set('description', 'Configure environment and initialize cloud workspace:');
      set('actionLabel', 'Next Step');
      set('cancelLabel', 'Back');
      set('theme', 'ios-glass');
    } else if (preset === 'sheet') {
      set('feedbackKind', 'sheet');
      set('title', 'Export Format Options');
      set('description', 'Choose artifact output compression:');
      set('actionLabel', 'Export');
      set('cancelLabel', 'Cancel');
      set('theme', 'ios-glass');
    } else if (preset === 'bottomSheet') {
      set('feedbackKind', 'bottomSheet');
      set('title', 'Deployment Region Settings');
      set('description', 'Select primary routing data center and failover policy:');
      set('actionLabel', 'Save Region');
      set('cancelLabel', 'Close');
      set('theme', 'ios-glass');
    } else if (preset === 'loading') {
      set('feedbackKind', 'loading');
      set('title', 'Compiling Next.js static pages...');
      set('description', 'Analyzing production bundle traces and assets:');
      set('theme', 'ios-glass');
    }
  };

  const handleReset = () => {
    setSettings(defaultConfig);
    setActiveCodeTab('react');
    setManualShareUrl('');
    setShareStatus('Playground reset.');
    window.history.replaceState(window.history.state, '', window.location.pathname);
  };

  const playSynthesizerSound = (cue: string) => {
    if (!soundEnabled) return;
    try {
      ui.sound(cue as Parameters<typeof ui.sound>[0], soundVolume);
    } catch {
      // AudioContext unavailable in non-interactive state
    }
  };

  const handleFire = async () => {
    ui.configure({ mode });

    if (feedbackKind === 'toast') {
      playSynthesizerSound(soundCue);

      const toastOptions: Parameters<typeof toast.success>[1] = toastSettings(settings);
      if (showTimestamp) toastOptions.timestamp = new Date();
      if (showToggle) {
        toastOptions.toggle = {
          label: 'Live Sync',
          checked: true,
          onChange: (v: boolean) => {
            toast.info(`Live Sync toggled: ${v ? 'ON' : 'OFF'}`, { theme });
          },
        };
      }
      if (actionLabel.trim()) {
        toastOptions.action = {
          label: actionLabel.trim(),
          onClick: () => {
            toast.success(`Action "${actionLabel.trim()}" completed!`, { theme });
          },
        };
      }
      if (cancelLabel.trim()) {
        toastOptions.cancel = {
          label: cancelLabel.trim(),
          onClick: () => {
            toast.info(`Dismissed via "${cancelLabel.trim()}"`, { theme });
          },
        };
      }

      toast[toastType](title, toastOptions);
    } else if (feedbackKind === 'promise') {
      const task = new Promise((resolve) => setTimeout(resolve, 1200));
      toast.promise(task, {
        loading: title || 'Syncing…',
        success: description || 'Sync complete.',
        error: 'Sync failed.',
      }, { theme, position, duration });
    } else if (feedbackKind === 'confirm' || feedbackKind === 'alert' || feedbackKind === 'prompt') {
      const result = await ui[feedbackKind](dialogSettings(settings));
      if (result.isConfirmed && feedbackKind !== 'alert') {
        toast.success(feedbackKind === 'confirm' ? 'Confirmed' : 'Value submitted', { theme });
      }
    } else if (feedbackKind === 'steps') {
      await ui.steps(wizardSteps.map((step) => ({
        ...step, theme, backdrop, allowOutsideClick, allowEscape,
      })));
    } else if (feedbackKind === 'sheet') {
      const res = await ui.sheet({
        ...overlaySettings(settings),
        message: description,
        actions: sheetActions,
        cancel: { label: cancelLabel || 'Cancel' },
      });
      if (res.isConfirmed) {
        toast.info(`Selected action: "${res.value}"`, { theme });
      }
    } else if (feedbackKind === 'bottomSheet') {
      ui.bottomSheet({
        ...overlaySettings(settings),
        snapPoints: [0.4, 0.85],
        confirmButton: { label: actionLabel || 'Apply settings' },
        cancelButton: { label: cancelLabel || 'Cancel' },
      });
    } else if (feedbackKind === 'loading') {
      const handle = ui.loading({
        title, text: description, theme, backdrop, allowEscape,
        progress: 0.25,
      });
      setTimeout(() => handle.update({ progress: 0.75, text: 'Optimizing modules…' }), 1200);
      setTimeout(() => handle.close(), 2500);
    }
  };

  // Keyboard shortcut: Press Enter or Cmd+Enter to fire feedback
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('playground-fire-btn')?.click();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const generatedSnippet = buildPlaygroundSnippet(activeCodeTab, settings);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 text-left">
      {/* Studio Header */}
      <div className="border-b border-[var(--site-border)] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--site-fg)] tracking-tight">
            Toastory Playground
          </h1>
          <p className="text-sm sm:text-base text-[var(--site-muted)] mt-1 max-w-2xl">
            Preview toasts, dialogs, sheets and progress overlays, then copy a code example for your framework.
          </p>
        </div>

        {/* Global Studio Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleShareUrl}
            className="px-3.5 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs font-semibold text-[var(--site-fg)] transition-all shadow-sm flex items-center gap-1.5"
            title="Share configuration link"
          >
            Copy share link
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] hover:bg-[var(--site-surface-raised)] text-xs font-semibold text-[var(--site-muted)] hover:text-[var(--site-fg)] transition-colors"
          >
            Reset Defaults
          </button>

          <a
            href="https://www.supportkori.com/iamtashanto"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-[var(--site-negative-text)] transition-colors flex items-center gap-1"
          >
            <span>Support</span> ♥
          </a>
        </div>
      </div>

      {/* Quick Presets Strip */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-[var(--site-muted)] uppercase tracking-wider">
          Instant Showcase Presets:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'deployment', label: 'Deployment', icon: '🚀' },
            { id: 'robot', label: 'Robot Mascot', icon: '🤖' },
            { id: 'island', label: 'Dynamic Island', icon: '🏝' },
            { id: 'banner', label: 'Header Banner', icon: '🎨' },
            { id: 'promise', label: 'Async Promise', icon: '⏳' },
            { id: 'danger', label: 'Danger Dialog', icon: '⚠️' },
            { id: 'otp', label: 'OTP Verification', icon: '🔢' },
            { id: 'wizard', label: 'Wizard Steps', icon: '📋' },
            { id: 'sheet', label: 'Action Sheet', icon: '📱' },
            { id: 'bottomSheet', label: 'Bottom Sheet', icon: '📑' },
            { id: 'loading', label: 'Loading Overlay', icon: '↻' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id as Parameters<typeof applyPreset>[0])}
              className="px-3 py-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-blue-600/10 hover:border-blue-500/40 hover:text-[var(--site-link)] text-xs font-medium text-[var(--site-fg)] transition-all shadow-sm flex items-center gap-1.5"
            >
              <span>{p.icon}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Studio Two-Column Grid */}
      <p role="status" className="text-sm text-[var(--site-muted)]">{shareStatus}</p>
      {manualShareUrl && (
        <input aria-label="Playground share link" readOnly value={manualShareUrl} onFocus={(event) => event.currentTarget.select()} className="w-full rounded-lg border border-[var(--site-border)] p-2 text-sm" />
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Customization Controls (6 cols) */}
        <div className="min-w-0 lg:col-span-6 space-y-6">
          {/* Card 1: Feedback Kind & Preset Type */}
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-[var(--site-border)] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-fg)]">
                Feedback Component Kind
              </span>
              <span className="text-xs text-[var(--site-link)] font-mono font-medium">ui.{feedbackKind}</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {[
                { id: 'toast', label: 'Toast' },
                { id: 'promise', label: 'Promise' },
                { id: 'confirm', label: 'Confirm' },
                { id: 'prompt', label: 'Prompt' },
                { id: 'alert', label: 'Alert' },
                { id: 'steps', label: 'Steps' },
                { id: 'sheet', label: 'Action Sheet' },
                { id: 'bottomSheet', label: 'Bottom Sheet' },
                { id: 'loading', label: 'Loading' },
              ].map((k) => (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={feedbackKind === k.id}
                  onClick={() => set('feedbackKind', k.id as typeof feedbackKind)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-all text-center ${
                    feedbackKind === k.id
                      ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/20'
                      : 'border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-[var(--site-muted)] hover:text-[var(--site-fg)]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            {/* Toast Specific Status Type */}
            {feedbackKind === 'toast' && (
              <div className="pt-2 border-t border-[var(--site-border)]">
                <label className="block text-xs font-semibold text-[var(--site-muted)] mb-2">
                  Notification Status Tone:
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {(['success', 'error', 'info', 'warning', 'loading'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={toastType === t}
                      onClick={() => set('toastType', t)}
                      className={`px-2 py-1.5 rounded-lg text-xs capitalize transition-all text-center ${
                        toastType === t
                          ? 'bg-[var(--site-surface)] border border-blue-500 text-[var(--site-link)] font-bold'
                          : 'border border-[var(--site-border)] text-[var(--site-muted)] hover:text-[var(--site-fg)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Content & Copywriting */}
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-fg)] block border-b border-[var(--site-border)] pb-3">
              2. Notification Content &amp; Actions
            </span>

            <div className="space-y-3">
              <div>
                <label htmlFor="playground-title" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Title / Headline</label>
                <input
                  id="playground-title"
                  type="text"
                  maxLength={2000} value={title}
                  onChange={(e) => set('title', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-sm text-[var(--site-fg)] focus:outline-none focus:border-blue-500"
                  placeholder="Notification title..."
                />
              </div>

              <div>
                <label htmlFor="playground-description" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Description / Subtext</label>
                <textarea
                  id="playground-description"
                  rows={2}
                  maxLength={2000} value={description}
                  onChange={(e) => set('description', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-blue-500 resize-none"
                  placeholder="Detailed notification description..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="playground-action-label" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Primary Action Label</label>
                  <input
                    id="playground-action-label"
                  type="text"
                    maxLength={2000} value={actionLabel}
                    onChange={(e) => set('actionLabel', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-blue-500"
                    placeholder="e.g. View Details"
                  />
                </div>
                <div>
                  <label htmlFor="playground-cancel-label" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Cancel / Dismiss Label</label>
                  <input
                    id="playground-cancel-label"
                  type="text"
                    maxLength={2000} value={cancelLabel}
                    onChange={(e) => set('cancelLabel', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Dismiss"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Theme, Mode & Glass Surface */}
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-fg)] block border-b border-[var(--site-border)] pb-3">
              3. Visual Styling &amp; Glass Theme (21 Presets)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="playground-theme" className="block text-xs font-medium text-[var(--site-muted)] mb-1">CSS Theme Preset</label>
                <select
                  id="playground-theme"
                  value={theme}
                  onChange={(e) => set('theme', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-blue-500"
                >
                  {THEME_REGISTRY.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="playground-mode" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Mode</label>
                <select
                  id="playground-mode"
                  value={mode}
                  onChange={(e) => set('mode', e.target.value as 'dark' | 'light')}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-blue-500"
                >
                  <option value="dark">Dark Glass</option>
                  <option value="light">Light Glass</option>
                </select>
              </div>

              <div>
                <label htmlFor="playground-position" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Screen Position</label>
                <select
                  id="playground-position"
                  value={position}
                  onChange={(e) => set('position', e.target.value as ToastPosition)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-blue-500"
                >
                  <option value="top-center">top-center</option>
                  <option value="top-right">top-right</option>
                  <option value="top-left">top-left</option>
                  <option value="bottom-center">bottom-center</option>
                  <option value="bottom-right">bottom-right</option>
                  <option value="bottom-left">bottom-left</option>
                  <option value="center">center (HUD)</option>
                </select>
              </div>
            </div>

            {/* Visual Flags Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={richColors}
                  onChange={(e) => set('richColors', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Rich Colors</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={invert}
                  onChange={(e) => set('invert', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Invert Contrast</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={closeButton}
                  onChange={(e) => set('closeButton', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Close Button</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={glow}
                  onChange={(e) => set('glow', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Ambient Glow</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={gradientBorder}
                  onChange={(e) => set('gradientBorder', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Gradient Border</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBannerImage}
                  onChange={(e) => set('showBannerImage', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Header Banner</span>
              </label>
            </div>
          </div>

          {/* Card 4: Mascots & Dynamic Island */}
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-purple-text)] block border-b border-[var(--site-border)] pb-3">
              Mascots, Dynamic Island &amp; Micro-Interactions
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="playground-character" className="block text-xs font-medium text-[var(--site-muted)] mb-1">
                  Robot Mascot Character (10 SVG)
                </label>
                <select
                  id="playground-character"
                  value={character}
                  onChange={(e) => set('character', e.target.value as 'none' | RobotCharacter)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-purple-500"
                >
                  <option value="none">No mascot</option>
                  <option value="wave">wave (Welcome / Friendly)</option>
                  <option value="success">success</option>
                  <option value="shock">shock</option>
                  <option value="think">think</option>
                  <option value="search">search</option>
                  <option value="loading">loading</option>
                  <option value="error">error</option>
                  <option value="sleep">sleep</option>
                  <option value="base">base</option>
                  <option value="headPalm">headPalm</option>
                </select>
              </div>

              <div>
                <label htmlFor="playground-discard" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Custom Discard Label</label>
                <input
                  id="playground-discard"
                  type="text"
                  maxLength={2000} value={discardText}
                  onChange={(e) => set('discardText', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-purple-500"
                  placeholder="e.g. Discard, Snooze"
                />
              </div>
            </div>

            <label className="block text-xs font-medium text-[var(--site-muted)]">
              Keyboard shortcut badge
              <input type="text" maxLength={2000} value={kbdBadge} onChange={(event) => set('kbdBadge', event.target.value)} className="mt-1 block w-full rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] px-3 py-2" />
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={island}
                  onChange={(e) => set('island', e.target.checked)}
                  className="rounded accent-purple-600"
                />
                <span>Dynamic Island</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={hud}
                  onChange={(e) => set('hud', e.target.checked)}
                  className="rounded accent-purple-600"
                />
                <span>Silent HUD</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={shake}
                  onChange={(e) => set('shake', e.target.checked)}
                  className="rounded accent-purple-600"
                />
                <span>Shake Mount</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTimestamp}
                  onChange={(e) => set('showTimestamp', e.target.checked)}
                  className="rounded accent-purple-600"
                />
                <span>Timestamp</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)]">
                <input type="checkbox" checked={showToggle} onChange={(event) => set('showToggle', event.target.checked)} className="accent-purple-600" />
                Interactive toggle
              </label>
            </div>
          </div>

          {/* Card 5: Spring Physics & Audio Synthesizer */}
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-link)] block border-b border-[var(--site-border)] pb-3">
              5. Real Spring Physics &amp; Web Audio Synth
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-[var(--site-muted)]">Preview sound</span>
                  <button
                    type="button"
                    aria-pressed={soundEnabled}
                    onClick={() => set('soundEnabled', !soundEnabled)}
                    className={`text-[11px] font-semibold ${soundEnabled ? 'text-[var(--site-positive-text)]' : 'text-gray-500'}`}
                  >
                    {soundEnabled ? 'Active (ON)' : 'Muted (OFF)'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <select
                    aria-label="Sound cue"
                    value={soundCue}
                    disabled={!soundEnabled}
                    onChange={(e) => {
                      set('soundCue', e.target.value);
                      playSynthesizerSound(e.target.value);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] disabled:opacity-50"
                  >
                    {[
                      'crystal',
                      'ding',
                      'mallet',
                      'bell',
                      'bubble',
                      'chime',
                      'pop',
                      'subtle',
                      'success',
                      'warning',
                      'error',
                      'snap',
                      'whoosh',
                      'ping',
                    ].map((c) => (
                      <option key={c} value={c}>
                        cue: {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => playSynthesizerSound(soundCue)}
                    disabled={!soundEnabled}
                    className="px-3 py-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-xs font-semibold text-[var(--site-fg)] hover:bg-[var(--site-surface-raised)] disabled:opacity-40"
                    title="Audition synthesized sound cue"
                  >
                    ▶
                  </button>
                </div>
                <label className="mt-3 block text-xs text-[var(--site-muted)]">
                  Sound volume
                  <input type="range" min="0" max="1" step="0.05" disabled={!soundEnabled} value={soundVolume} onChange={(event) => set('soundVolume', Number(event.target.value))} className="mt-1 block w-full accent-blue-500" />
                </label>
              </div>

              <div>
                <label htmlFor="playground-duration" className="block text-xs font-medium text-[var(--site-muted)] mb-1">
                  Duration (ms): {duration === 0 ? 'Persistent (0ms)' : `${duration}ms`}
                </label>
                <input
                  id="playground-duration"
                  type="range"
                  min="0"
                  max="10000"
                  step="500"
                  value={duration}
                  onChange={(e) => set('duration', Number(e.target.value))}
                  className="w-full accent-blue-500 mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={swipeEnabled}
                  onChange={(e) => set('swipeEnabled', e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>1:1 Spring Gesture Swipe</span>
              </label>

              <div className="col-span-2 flex flex-wrap items-center gap-2 text-xs sm:col-span-1">
                <span className="text-[var(--site-muted)]">Progress:</span>
                {(['none', 'bar', 'ring'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={progress === p}
                    onClick={() => set('progress', p)}
                    className={`px-2 py-0.5 rounded text-[11px] capitalize ${
                      progress === p ? 'bg-blue-600 text-white font-medium' : 'text-[var(--site-muted)] hover:text-[var(--site-fg)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 6: Dialog, Prompt & Sheet Controls */}
          {(feedbackKind === 'confirm' ||
            feedbackKind === 'alert' ||
            feedbackKind === 'prompt' ||
            feedbackKind === 'sheet' ||
            feedbackKind === 'bottomSheet') && (
            <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-warning-text)] block border-b border-[var(--site-border)] pb-3">
                Dialog, Prompt &amp; Sheet Configuration
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="playground-tone" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Dialog Tone</label>
                  <select
                    id="playground-tone"
                  value={dialogTone}
                    onChange={(e) => set('dialogTone', e.target.value as 'info' | 'warning' | 'danger')}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-amber-500"
                  >
                    <option value="info">info (Standard Notice)</option>
                    <option value="warning">warning (Cautionary)</option>
                    <option value="danger">danger (Destructive / Red)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="playground-backdrop" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Modal Backdrop</label>
                  <select
                    id="playground-backdrop"
                  value={backdrop}
                    onChange={(e) => set('backdrop', e.target.value as 'blur' | 'dim' | 'none')}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-amber-500"
                  >
                    <option value="blur">blur (Frosted Glass)</option>
                    <option value="dim">dim (Dimmed Solid)</option>
                    <option value="none">none (Transparent)</option>
                  </select>
                </div>

                {feedbackKind === 'prompt' && (
                  <div>
                    <label htmlFor="playground-input-type" className="block text-xs font-medium text-[var(--site-muted)] mb-1">Prompt Input Type</label>
                    <select
                      id="playground-input-type"
                  value={promptInputType}
                      onChange={(e) => set('promptInputType', e.target.value as typeof promptInputType)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] text-xs text-[var(--site-fg)] focus:outline-none focus:border-amber-500"
                    >
                      <option value="text">text</option>
                      <option value="email">email</option>
                      <option value="password">password</option>
                      <option value="number">number</option>
                      <option value="range">range</option>
                      <option value="select">select</option>
                      <option value="date">date</option>
                      <option value="otp">otp (6-digit)</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draggable}
                    onChange={(e) => set('draggable', e.target.checked)}
                    className="rounded accent-amber-600"
                  />
                  <span>Draggable</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowOutsideClick}
                    onChange={(e) => set('allowOutsideClick', e.target.checked)}
                    className="rounded accent-amber-600"
                  />
                  <span>Outside Click</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowEscape}
                    onChange={(e) => set('allowEscape', e.target.checked)}
                    className="rounded accent-amber-600"
                  />
                  <span>ESC Key</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-[var(--site-fg)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reverseButtons}
                    onChange={(e) => set('reverseButtons', e.target.checked)}
                    className="rounded accent-amber-600"
                  />
                  <span>Reverse Buttons</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Trigger Deck, State Inspector & Code Export (6 cols) */}
        <div className="min-w-0 lg:col-span-6 space-y-6">
          {/* Card 1: Interactive Browser Action Station */}
          <div className="p-6 rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-600/10 via-[var(--site-card-bg)] to-purple-600/10 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--site-border)] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-link)]">
                Live Browser Action Station
              </span>
              <span className="text-[11px] text-[var(--site-muted)] font-mono">Real DOM + Audio</span>
            </div>

            {/* Big Hero Trigger Button */}
            <button
              id="playground-fire-btn"
              type="button"
              onClick={handleFire}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 text-white font-bold text-base transition-all shadow-xl shadow-blue-500/25 active:scale-[0.99] flex items-center justify-center gap-3 group"
            >
              <span>Trigger Feedback in Browser</span>
              <span className="px-2 py-0.5 rounded-lg bg-white/20 text-xs font-mono group-hover:bg-white/30 transition-colors">
                ↵ Enter
              </span>
            </button>

            {/* Quick Test Matrix */}
            <div>
              <span className="block text-xs font-semibold text-[var(--site-muted)] mb-2">
                One-Click Live Test Matrix:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSynthesizerSound('success');
                    toast.success('Telemetry Synchronized', {
                      description: 'Edge clusters responding in 18ms.',
                      theme,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs text-[var(--site-fg)] font-medium text-left"
                >
                  ⚡ Quick Success
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSynthesizerSound('error');
                    toast.error('Build Verification Failed', {
                      description: '1 syntax error in src/core/stream.ts:42',
                      theme,
                      shake: true,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs text-[var(--site-fg)] font-medium text-left"
                >
                  ✕ Shake Error
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSynthesizerSound('crystal');
                    toast.success('Robot Wave Active', {
                      description: 'Zero-asset animated SVG mascot with spring pop.',
                      character: 'wave',
                      theme,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs text-[var(--site-fg)] font-medium text-left"
                >
                  🤖 Mascot Pop
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSynthesizerSound('chime');
                    toast.info('Dynamic Island Call', {
                      description: 'Incoming Audio from Team Lead',
                      island: true,
                      theme,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs text-[var(--site-fg)] font-medium text-left"
                >
                  🏝 Dynamic Island
                </button>

                <button
                  type="button"
                  onClick={() => {
                    ui.confirm({
                      title: 'Delete Production Database?',
                      text: 'Cluster us-east-prod will be terminated.',
                      tone: 'danger',
                      theme,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs text-[var(--site-fg)] font-medium text-left"
                >
                  ⚠️ Danger Dialog
                </button>

                <button
                  type="button"
                  onClick={() => {
                    ui.bottomSheet({
                      title: 'Region Failover Policy',
                      text: 'Primary node: us-east-1 (N. Virginia)',
                      theme,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] hover:bg-[var(--site-surface)] text-xs text-[var(--site-fg)] font-medium text-left"
                >
                  📱 Bottom Sheet
                </button>
              </div>
            </div>

            {/* Utility Bar */}
            <div className="pt-2 border-t border-[var(--site-border)] flex items-center justify-between">
              <span className="text-xs text-[var(--site-muted)]">Active toasts rendered with spring damping</span>
              <button
                type="button"
                onClick={() => toast.dismissAll()}
                className="text-xs text-[var(--site-negative-text)] hover:text-[var(--site-negative-text)] font-semibold transition-colors"
              >
                Dismiss All Active
              </button>
            </div>
          </div>

          {/* Card 2: Active Configuration Inspector */}
          <div className="p-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--site-muted)] block">
              Active Inspector Matrix
            </span>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-fg)]">
                kind: <strong>{feedbackKind}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-link)]">
                theme: <strong>{theme}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-purple-text)]">
                pos: <strong>{position}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-positive-text)]">
                sound: <strong>{soundEnabled ? soundCue : 'off'}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-warning-text)]">
                physics: <strong>{swipeEnabled ? '1:1 Spring (2D Fling)' : 'Static'}</strong>
              </span>
              {character !== 'none' && (
                <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-purple-500/40 text-[var(--site-purple-text)]">
                  robot: <strong>{character}</strong>
                </span>
              )}
              {island && (
                <span className="px-2.5 py-1 rounded-lg bg-[var(--site-surface)] border border-blue-500/40 text-[var(--site-link)]">
                  island: <strong>active</strong>
                </span>
              )}
            </div>
          </div>

          {/* Card 3: Multi-Framework Code Generator (9 Frameworks) */}
          <div className="rounded-3xl border border-[var(--site-border)] bg-[var(--site-card-bg)] p-5 space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--site-border)] pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--site-fg)]">
                  Copy-Ready Code Generator
                </span>
                <span className="block text-[11px] text-[var(--site-muted)]">
                  Instant integration snippet for your application
                </span>
              </div>

              {/* 9 Framework Select Tabs */}
              <div className="flex flex-wrap items-center gap-1">
                {[
                  { id: 'react', label: 'React' },
                  { id: 'nextjs', label: 'Next.js' },
                  { id: 'js', label: 'Plain JS' },
                  { id: 'vue', label: 'Vue' },
                  { id: 'nuxt', label: 'Nuxt' },
                  { id: 'angular', label: 'Angular' },
                  { id: 'svelte', label: 'Svelte' },
                  { id: 'electron', label: 'Electron' },
                  { id: 'native', label: 'React Native' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={activeCodeTab === tab.id}
                    onClick={() => setActiveCodeTab(tab.id as FrameworkTab)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      activeCodeTab === tab.id
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-[var(--site-muted)] hover:text-[var(--site-fg)] hover:bg-[var(--site-surface-raised)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {generatedSnippet === null ? (
              <p className="p-4 text-sm text-[var(--site-muted)]">React Native snippets are available for toast and promise feedback. Select either one to generate native code.</p>
            ) : <CodeSnippet
              code={generatedSnippet}
              language={
                activeCodeTab === 'vue' || activeCodeTab === 'nuxt' || activeCodeTab === 'svelte'
                  ? 'html'
                  : 'typescript'
              }
              filename={
                activeCodeTab === 'react'
                  ? 'App.tsx'
                  : activeCodeTab === 'nextjs'
                    ? 'app/components/Notice.tsx'
                    : activeCodeTab === 'vue'
                      ? 'Notification.vue'
                      : activeCodeTab === 'nuxt'
                        ? 'components/Notice.vue'
                        : activeCodeTab === 'angular'
                          ? 'feedback.component.ts'
                          : activeCodeTab === 'svelte'
                            ? 'App.svelte'
                            : activeCodeTab === 'native'
                              ? 'Screen.tsx'
                              : 'main.ts'
              }
            />}
          </div>
        </div>
      </div>
    </div>
  );
}
