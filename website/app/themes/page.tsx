'use client';

import React, { useEffect, useState } from 'react';
import { CodeSnippet } from '@/components/CodeSnippet';
import Link from 'next/link';
import { ui, toast } from 'toastory';
import { THEME_REGISTRY } from '@/lib/theme-generator';

export default function ThemesPage() {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [mode, setMode] = useState<'dark' | 'light'>('dark');
  const [targetType, setTargetType] = useState<'toast' | 'dialog'>('toast');
  const [bgStyle, setBgStyle] = useState<'mesh' | 'slate' | 'cyber' | 'sunset'>('mesh');

  const [copyStatus, setCopyStatus] = useState('');
  const [manualCopy, setManualCopy] = useState('');

  useEffect(() => () => {
    ui.configure({ mode: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark' });
  }, []);

  const backgroundClasses = {
    mesh: 'bg-gradient-to-br from-[#0c0d16] via-[#121424] to-[#0a0a12]',
    slate: 'bg-[#18181b]',
    cyber: 'bg-gradient-to-tr from-[#05050f] via-[#0b1329] to-[#021f2d]',
    sunset: 'bg-gradient-to-br from-[#200b14] via-[#1a0f26] to-[#0b0c14]',
  };

  const filteredThemes = filterCategory === 'all'
    ? THEME_REGISTRY
    : THEME_REGISTRY.filter((t) => t.category === filterCategory);

  const handleTrigger = (themeName: string) => {
    ui.configure({ mode });

    if (targetType === 'toast') {
      toast.success(`${themeName} Theme Active`, {
        description: `Rendered in ${mode} mode with Apple glass styling.`,
        theme: themeName,
        sound: 'chime',
      });
    } else {
      ui.confirm({
        title: `${themeName} Modal Dialog`,
        text: `Interactive confirmation dialog styled using the ${themeName} theme tokens.`,
        theme: themeName,
        confirmButton: { label: 'Confirm' },
        cancelButton: { label: 'Dismiss' },
      });
    }
  };

  const handleCopyConfig = async (theme: typeof THEME_REGISTRY[0]) => {
    const config = JSON.stringify(
      {
        theme: theme.name,
        mode: mode,
        radius: theme.radius,
        blur: theme.blur,
        tokens: mode === 'dark' ? theme.dark : theme.light,
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(config);
      setCopyStatus(`Copied ${theme.name} configuration.`);
      setManualCopy('');
    } catch {
      setCopyStatus('Clipboard unavailable. The configuration is available below.');
      setManualCopy(config);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-left">
      {/* Page Header */}
      <div className="max-w-3xl mb-10">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--site-fg)] tracking-tight mt-1 mb-4">
          Toastory theme gallery
        </h1>
        <p className="text-base sm:text-lg text-[var(--site-muted)] leading-relaxed">
          Preview the 21 bundled themes for toasts and dialogs in light and dark mode. Copy the theme settings or open any preset in the Playground.
        </p>
      </div>

      <p role="status" className="mb-3 text-sm text-[var(--site-muted)]">{copyStatus}</p>
      {manualCopy && <CodeSnippet code={manualCopy} language="json" />}
      {/* Control Bar: Filters, Modes, and Backgrounds */}
      <div className="p-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface-raised)] mb-10 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'glass', 'modern', 'minimal', 'playful'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={filterCategory === cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-colors ${
                filterCategory === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-[var(--site-muted)] hover:text-[var(--site-fg)] hover:bg-[var(--site-surface)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Mode & Target Toggles */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Component Target */}
          <div className="flex items-center bg-[var(--site-surface)] border border-[var(--site-border)] rounded-xl p-0.5">
            <button
              type="button"
              aria-pressed={targetType === 'toast'}
              onClick={() => setTargetType('toast')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                targetType === 'toast' ? 'bg-blue-600 text-white font-medium' : 'text-[var(--site-muted)] hover:text-[var(--site-fg)]'
              }`}
            >
              Toasts
            </button>
            <button
              type="button"
              aria-pressed={targetType === 'dialog'}
              onClick={() => setTargetType('dialog')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                targetType === 'dialog' ? 'bg-blue-600 text-white font-medium' : 'text-[var(--site-muted)] hover:text-[var(--site-fg)]'
              }`}
            >
              Dialogs
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-[var(--site-surface)] border border-[var(--site-border)] rounded-xl p-0.5">
            <button
              type="button"
              aria-pressed={mode === 'dark'}
              onClick={() => setMode('dark')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                mode === 'dark' ? 'bg-blue-600 text-white font-medium' : 'text-[var(--site-muted)] hover:text-[var(--site-fg)]'
              }`}
            >
              Dark Mode
            </button>
            <button
              type="button"
              aria-pressed={mode === 'light'}
              onClick={() => setMode('light')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                mode === 'light' ? 'bg-blue-600 text-white font-medium' : 'text-[var(--site-muted)] hover:text-[var(--site-fg)]'
              }`}
            >
              Light Mode
            </button>
          </div>

          {/* Canvas Backdrop */}
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--site-muted)]">Backdrop:</span>
            {(['mesh', 'slate', 'cyber', 'sunset'] as const).map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={bgStyle === b}
              onClick={() => setBgStyle(b)}
                className={`w-5 h-5 rounded-full border transition-transform ${
                  bgStyle === b ? 'border-blue-500 scale-110 ring-2 ring-blue-500' : 'border-[var(--site-border)]'
                }`}
                style={{
                  background:
                    b === 'mesh'
                      ? 'linear-gradient(135deg, #1e1b4b, #0f172a)'
                      : b === 'slate'
                      ? '#18181b'
                      : b === 'cyber'
                      ? '#002b3d'
                      : '#3b0764',
                }}
                aria-label={`Backdrop ${b}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Themes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredThemes.map((theme) => {
          const tokens = mode === 'dark' ? theme.dark : theme.light;
          return (
            <div
              key={theme.name}
              className={`rounded-2xl border border-white/10 p-6 flex flex-col justify-between overflow-hidden relative shadow-lg ${backgroundClasses[bgStyle]}`}
            >
              <div>
                {/* Header info */}
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold text-white capitalize">{theme.name}</h2>
                </div>

                <p className="text-xs text-gray-400 mb-6 leading-relaxed line-clamp-2">
                  {theme.description}
                </p>

                {/* Simulated Live Component Card */}
                <div
                  className="p-4 rounded-xl mb-6 border transition-all"
                  style={{
                    backgroundColor: tokens.bg,
                    borderColor: tokens.border,
                    color: tokens.fg,
                    borderRadius: theme.radius,
                    boxShadow: tokens.shadow,
                    backdropFilter: `blur(${theme.blur}) saturate(${theme.saturate})`,
                    WebkitBackdropFilter: `blur(${theme.blur}) saturate(${theme.saturate})`,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-none mt-0.5"
                      style={{ color: tokens.success }}
                    >
                      ✓
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold leading-tight">{theme.name} Active</div>
                      <div className="text-[11px] mt-0.5 opacity-80 truncate">
                        Blur: {theme.blur} • Radius: {theme.radius}
                      </div>
                    </div>
                  </div>

                  {targetType === 'dialog' && (
                    <div className="mt-3 pt-3 border-t flex justify-end gap-2" style={{ borderColor: tokens.border }}>
                      <span aria-hidden="true"
                        className="px-2.5 py-1 rounded text-[11px] font-medium"
                        style={{ backgroundColor: tokens.accent, color: tokens.accentFg }}
                      >
                        Confirm
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleTrigger(theme.name)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
                >
                  Replay Live ↵
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyConfig(theme)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Copy configuration JSON"
                    aria-label={`Copy ${theme.name} configuration`}
                  >
                    Copy
                  </button>
                  <Link
                    href={`/playground?theme=${theme.name}&mode=${mode}`}
                    aria-label={`Open ${theme.name} in Playground`}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-blue-400 hover:text-blue-300 transition-colors"
                    title="Open in Playground"
                  >
                    Playground →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

