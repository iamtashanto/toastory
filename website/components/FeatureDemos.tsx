'use client';

import React, { useState } from 'react';
import { ui, toast } from 'toastory';
import { CodeSnippet } from './CodeSnippet';

export function FeatureDemos() {
  const [customAccent, setCustomAccent] = useState('#3b82f6');
  const [customRadius, setCustomRadius] = useState(20);
  const [customBlur, setCustomBlur] = useState(22);
  const [reducedMotionActive, setReducedMotionActive] = useState(false);

  // 1. Toast demos
  const demoSuccess = () => {
    toast.success('Project compiled successfully', {
      description: 'Zero errors detected in 14 modules.',
      duration: 3500,
    });
  };

  const demoActionToast = () => {
    toast('Unsaved changes will be discarded', {
      description: 'Are you sure you want to revert to HEAD?',
      duration: 5000,
      action: {
        label: 'Revert',
        onClick: () => toast.error('Reverted to commit b71a9'),
      },
      cancel: {
        label: 'Keep',
        onClick: () => toast.info('Changes kept.'),
      },
    });
  };

  const demoPromise = () => {
    const task = new Promise((resolve) => setTimeout(resolve, 2500));
    toast.promise(task, {
      loading: 'Uploading 4 assets to S3...',
      success: 'All assets deployed successfully!',
      error: 'Upload aborted',
      description: 'CDN edge cache invalidated.',
    });
  };

  const demoProgressToast = () => {
    toast.info('Downloading system update', {
      description: 'Package 3 of 12 incoming...',
      progress: 'bar',
      progressValue: 0.65,
      duration: 4000,
    });
  };

  // 2. Dialog demos
  const demoConfirmDanger = async () => {
    const res = await ui.confirm({
      title: 'Delete billing method?',
      text: 'You will no longer be able to provision automated database instances.',
      tone: 'danger',
      confirmButton: { label: 'Remove Card', color: '#dc2626' },
      cancelButton: { label: 'Keep Card' },
    });
    if (res.isConfirmed) {
      toast.error('Card removed');
    }
  };

  const demoTypeToConfirm = async () => {
    const res = await ui.prompt({
      title: 'Danger: Drop Database',
      text: 'To confirm permanent deletion, please type "DELETE" below:',
      confirmText: 'DELETE',
      caseSensitive: true,
      tone: 'danger',
      confirmButton: { label: 'Drop DB Now', color: '#b91c1c' },
    });
    if (res.isConfirmed) {
      toast.error('Database dropped');
    }
  };

  const demoOtpDialog = async () => {
    await ui.prompt({
      title: 'Two-Factor Authentication',
      text: 'Enter the 6-digit security code sent to your authenticator app:',
      input: 'otp',
      otpLength: 6,
      resendCooldown: 30,
      confirmButton: { label: 'Verify Code' },
    });
  };

  const demoCountdownDialog = async () => {
    await ui.confirm({
      title: 'Inactivity Warning',
      text: 'Your current session will expire due to 15 minutes of inactivity.',
      countdown: 30,
      timer: 30000,
      timerProgressBar: true,
      confirmButton: { label: 'Stay Signed In' },
      cancelButton: { label: 'Log Out' },
    });
  };

  const demoStepsWizard = async () => {
    await ui.steps([
      {
        title: 'Step 1: Choose Workspace Name',
        input: 'text',
        placeholder: 'e.g. acme-corp',
        confirmButton: { label: 'Next Step' },
      },
      {
        title: 'Step 2: Hosting Region',
        input: 'select',
        options: [
          { value: 'us-east', label: 'US East (N. Virginia)' },
          { value: 'eu-west', label: 'EU West (Frankfurt)' },
          { value: 'ap-south', label: 'AP South (Mumbai)' },
        ],
        confirmButton: { label: 'Finish Setup' },
      },
    ]);
    toast.success('Workspace configured successfully!');
  };

  const demoBottomSheet = () => {
    ui.bottomSheet({
      title: 'Share Project',
      text: 'Anyone with this link can inspect live preview deployments.',
      snapPoints: [0.4, 0.75],
      confirmButton: { label: 'Copy Share Link' },
      cancelButton: { label: 'Done' },
    });
  };

  const demoActionSheet = () => {
    ui.sheet({
      title: 'Manage File',
      message: 'Choose an action for report-2026.pdf:',
      actions: [
        { label: 'Download Copy', value: 'download' },
        { label: 'Share with Team', value: 'share' },
        { label: 'Delete Permanently', value: 'delete', style: 'destructive' },
      ],
    });
  };

  const fireCustomLiveToast = () => {
    ui.defineTheme('live-custom', {
      radius: `${customRadius}px`,
      blur: `${customBlur}px`,
      light: { accent: customAccent },
      dark: { accent: customAccent },
    });

    toast.success('Custom Token Toast', {
      description: `Accent: ${customAccent} | Radius: ${customRadius}px | Blur: ${customBlur}px`,
      theme: 'live-custom',
    });
  };

  const generatedCustomCss = `/* Generated Theme Overrides */
[data-gk-theme="custom"] {
  --gk-accent: ${customAccent};
  --gk-radius: ${customRadius}px;
  --gk-blur: ${customBlur}px;
}`;

  return (
    <div className="w-full my-16 space-y-20 text-left">
      {/* 1. Toasts Feature Section */}
      <section className="space-y-6">
        <div className="border-b border-[var(--site-border)] pb-4">
          <span className="text-xs font-semibold text-[var(--site-link)] uppercase tracking-wider">Toasts and dialogs</span>
          <h3 className="text-2xl sm:text-3xl font-bold text-[var(--site-fg)] mt-1">
            Toasts: Types, Promises, Actions & Stacking
          </h3>
          <p className="text-[var(--site-muted)] text-sm sm:text-base mt-2">
            Polite live regions, actionable Undo buttons, 4-direction swipe dismissal, and automatic deduplication windows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Standard Toast</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Rich icons, titles, secondary descriptions, and auto-dismiss timing.
              </p>
            </div>
            <button
              type="button"
              onClick={demoSuccess}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors shadow-sm"
            >
              Trigger Success Toast ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Action & Undo Bar</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Inline actionable buttons with visible keyboard focus rings.
              </p>
            </div>
            <button
              type="button"
              onClick={demoActionToast}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors shadow-sm"
            >
              Trigger Action Toast ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Async Promise Toast</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Tracks Promise resolution with loading spinner and automatic unwrapping.
              </p>
            </div>
            <button
              type="button"
              onClick={demoPromise}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 text-blue-700 text-[var(--site-link)] font-medium text-xs transition-colors shadow-sm"
            >
              Trigger Promise Toast ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Determinate Progress</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Smooth progress tracks and rings with pausable hover/focus states.
              </p>
            </div>
            <button
              type="button"
              onClick={demoProgressToast}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors shadow-sm"
            >
              Trigger Progress Toast ↵
            </button>
          </div>
        </div>
      </section>

      {/* 1B. v0.3.0 Showcase: Spring Physics, Dynamic Island & Robot Mascots */}
      <section className="space-y-6">
        <div className="border-b border-[var(--site-border)] pb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-[var(--site-purple-text)] uppercase tracking-wider">Dynamic Island</span>
            <h3 className="text-2xl sm:text-3xl font-bold text-[var(--site-fg)] mt-1">
              Spring Physics, Dynamic Island &amp; 10 Animated Robot Mascots
            </h3>
            <p className="text-[var(--site-muted)] text-sm sm:text-base mt-2">
              Real damped harmonic oscillator physics, 4-direction velocity fling dismissal, Apple Dynamic Island morphing, custom discard controls, and 10 zero-asset animated SVG robot characters.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-base font-semibold text-[var(--site-fg)]">Dynamic Island &amp; HUD</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/15 text-[var(--site-purple-text)]">island: true</span>
              </div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Morphs from a compact top-center capsule into an interactive call, media, or live activity island.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  ui.sound('marimba');
                  toast.info('AirPods Pro Connected', {
                    description: 'Battery 94% · Spatial Audio Active',
                    island: true,
                    position: 'top-center',
                  });
                }}
                className="py-2.5 px-3 rounded-xl bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-700 text-[var(--site-purple-text)] font-medium text-xs transition-colors"
              >
                Dynamic Island ↵
              </button>
              <button
                type="button"
                onClick={() => {
                  ui.sound('subtle');
                  toast.message('Silent Mode · On', {
                    hud: true,
                    position: 'top-center',
                    duration: 2000,
                  });
                }}
                className="py-2.5 px-3 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-purple-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors"
              >
                Silent HUD Pill ↵
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-base font-semibold text-[var(--site-fg)]">10 SVG Robot Mascots</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/15 text-[var(--site-link)]">character</span>
              </div>
              <p className="text-xs text-[var(--site-muted)] mb-3">
                Click any robot variant to spawn an animated SVG mascot notification:
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['wave', 'idle', 'success', 'error', 'think', 'loading', 'sleep', 'shock', 'search', 'headPalm'] as const).map((robot) => (
                <button
                  key={robot}
                  type="button"
                  onClick={() => {
                    ui.sound('crystal');
                    toast(`Robot mascot: ${robot}`, {
                      description: `Animated SVG character="${robot}" with spring entrance.`,
                      character: robot,
                      shake: robot === 'error' || robot === 'shock',
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/50 text-[var(--site-fg)] transition-all active:scale-95"
                >
                  {robot}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-base font-semibold text-[var(--site-fg)]">Discard Text, Switch &amp; RN API</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-[var(--site-positive-text)]">discardText</span>
              </div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Customize close/discard labels (`discardText`, `discardIcon`), inline switches (`toggle`), and `Toast.show` compatibility.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  ui.sound('harp');
                  toast.warning('Draft unsaved', {
                    description: 'Custom discard button label + shortcut badge.',
                    closeButton: true,
                    discardText: 'Discard',
                    kbd: '⌘D',
                    timestamp: new Date(),
                  });
                }}
                className="py-2.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-700 text-[var(--site-positive-text)] font-medium text-xs transition-colors"
              >
                Custom Discard ↵
              </button>
              <button
                type="button"
                onClick={() => {
                  ui.sound('bell');
                  toast(undefined, {
                    type: 'success',
                    text1: 'RN Toast Message v2.5.2',
                    text2: 'Drop-in text1, text2 & visibilityTime work out of the box!',
                    visibilityTime: 4000,
                  });
                }}
                className="py-2.5 px-3 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-emerald-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors"
              >
                RN text1/text2 API ↵
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dialogs & Prompts Feature Section */}
      <section className="space-y-6">
        <div className="border-b border-[var(--site-border)] pb-4">
          <span className="text-xs font-semibold text-[var(--site-purple-text)] uppercase tracking-wider">Theme customization</span>
          <h3 className="text-2xl sm:text-3xl font-bold text-[var(--site-fg)] mt-1">
            Dialogs: Confirm, Prompts, OTP & Steps
          </h3>
          <p className="text-[var(--site-muted)] text-sm sm:text-base mt-2">
            SweetAlert2 replacement with Apple glass styling. Built-in focus trap, 16 input types, type-to-confirm guards, and drawer bottom sheets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Danger Destructive Confirm</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Modal confirmation with default focus lock on Cancel button to protect accidental deletions.
              </p>
            </div>
            <button
              type="button"
              onClick={demoConfirmDanger}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-700 text-[var(--site-negative-text)] font-medium text-xs transition-colors"
            >
              Confirm Destructive Action ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Type-to-Confirm Guard</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Disables the confirmation button until the user exactly types the specified confirmation string.
              </p>
            </div>
            <button
              type="button"
              onClick={demoTypeToConfirm}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-800 text-[var(--site-warning-text)] font-medium text-xs transition-colors"
            >
              Type-to-Confirm Modal ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">6-Box Discrete OTP Input</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Auto-advances between numeric inputs, clipboard paste parsing, and live resend timer countdown.
              </p>
            </div>
            <button
              type="button"
              onClick={demoOtpDialog}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-700 text-[var(--site-purple-text)] font-medium text-xs transition-colors"
            >
              Launch OTP Dialog ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Session Inactivity Countdown</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Real-time ticking seconds display with animated timer track and pause/resume hooks.
              </p>
            </div>
            <button
              type="button"
              onClick={demoCountdownDialog}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors"
            >
              Trigger Session Timer ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Multi-Step Wizard (`ui.steps`)</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Sequential wizard dialog with back/forward history and aggregated results.
              </p>
            </div>
            <button
              type="button"
              onClick={demoStepsWizard}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors"
            >
              Run 2-Step Wizard ↵
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold text-[var(--site-fg)] mb-1">Mobile Bottom Sheet & Action Sheet</div>
              <p className="text-xs text-[var(--site-muted)] mb-4">
                Swipeable gesture drawer with configurable snap points and drag handles.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={demoBottomSheet}
                className="py-2.5 px-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-medium text-xs transition-colors text-center"
              >
                Bottom Sheet
              </button>
              <button
                type="button"
                onClick={demoActionSheet}
                className="py-2.5 px-2 rounded-xl bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] font-medium text-xs transition-colors text-center"
              >
                Action Sheet
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live Token Customiser */}
      <section className="space-y-6">
        <div className="border-b border-[var(--site-border)] pb-4">
          <span className="text-xs font-semibold text-[var(--site-positive-text)] uppercase tracking-wider">Accessibility</span>
          <h3 className="text-2xl sm:text-3xl font-bold text-[var(--site-fg)] mt-1">
            Live Design Token Customiser
          </h3>
          <p className="text-[var(--site-muted)] text-sm sm:text-base mt-2">
            Adjust CSS variables live. Watch the toast restyle instantly and export the ready CSS token overrides.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="p-6 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-6 shadow-sm">
            <div>
              <label htmlFor="demo-accent" className="flex items-center justify-between text-sm font-medium text-[var(--site-fg)] mb-2">
                <span>Accent Color (`--gk-accent`)</span>
                <span className="font-mono text-xs text-[var(--site-muted)]">{customAccent}</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="demo-accent"
                type="color"
                  value={customAccent}
                  onChange={(e) => setCustomAccent(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <div className="flex flex-wrap gap-2">
                  {['#3b82f6', '#10b981', '#ec4899', '#8b5cf6', '#f59e0b', '#06b6d4'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCustomAccent(c)}
                      className="w-7 h-7 rounded-full border border-black/10 dark:border-white/20 transition-transform hover:scale-110"
                      style={{ backgroundColor: c }}
                      aria-label={`Select color ${c}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="demo-radius" className="flex items-center justify-between text-sm font-medium text-[var(--site-fg)] mb-2">
                <span>Corner Radius (`--gk-radius`)</span>
                <span className="font-mono text-xs text-[var(--site-muted)]">{customRadius}px</span>
              </label>
              <input
                type="range"
                min="0"
                id="demo-radius"
                max="36"
                value={customRadius}
                onChange={(e) => setCustomRadius(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <label htmlFor="demo-blur" className="flex items-center justify-between text-sm font-medium text-[var(--site-fg)] mb-2">
                <span>Backdrop Blur (`--gk-blur`)</span>
                <span className="font-mono text-xs text-[var(--site-muted)]">{customBlur}px</span>
              </label>
              <input
                type="range"
                min="0"
                id="demo-blur"
                max="40"
                value={customBlur}
                onChange={(e) => setCustomBlur(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={fireCustomLiveToast}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-500/25"
            >
              Preview Live Customized Toast ↵
            </button>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--site-muted)] mb-2">
              Generated CSS Token Output
            </div>
            <CodeSnippet code={generatedCustomCss} language="css" filename="theme-override.css" />
          </div>
        </div>
      </section>

      {/* 4. Accessibility & Performance Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-[var(--site-positive-text)] border border-emerald-500/30">
              WCAG 2.2 AA
            </span>
            <h4 className="text-lg font-bold text-[var(--site-fg)]">Accessibility & Live Regions</h4>
          </div>
          <p className="text-sm text-[var(--site-muted)] leading-relaxed">
            Standard toasts announce politely with `role=&quot;status&quot;` and `aria-live=&quot;polite&quot;`. Error notices escalate to `role=&quot;alert&quot;` and `aria-live=&quot;assertive&quot;`. Active dialogs trap keyboard focus and restore focus on dismiss.
          </p>
          <div className="pt-2 flex items-center justify-between text-xs text-[var(--site-muted)] border-t border-[var(--site-border-subtle)]">
            <span>Focus Navigation Hotkey:</span>
            <kbd className="px-2 py-1 rounded bg-[var(--site-surface-raised)] border border-[var(--site-border)] text-[var(--site-fg)] font-mono">Alt + T</kbd>
          </div>
          <div className="flex items-center justify-between text-xs text-[var(--site-muted)]">
            <span>Reduced Motion Preference:</span>
            <button
              type="button"
              onClick={() => {
                const next = !reducedMotionActive;
                setReducedMotionActive(next);
                if (next) {
                  document.documentElement.style.setProperty('--gk-duration', '0.01ms');
                  toast.info('Reduced motion simulated: all entrance springs and spins disabled.');
                } else {
                  document.documentElement.style.removeProperty('--gk-duration');
                  toast.success('Full motion animations restored.');
                }
              }}
              className="text-[var(--site-link)] hover:underline font-medium"
            >
              {reducedMotionActive ? 'Restore Animations' : 'Toggle Simulation'}
            </button>
          </div>
        </div>

        {/* 7 Placements & Web Audio Sound Cues */}
        <div className="p-6 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                Keyboard controls
              </span>
              <h4 className="text-lg font-bold text-[var(--site-fg)]">7 Screen Placements &amp; 14 Web Audio Synthesizer Cues</h4>
            </div>
            <span className="text-xs text-[var(--site-muted)]">Zero external mp3 files · Pure Web Audio harmonic mallet synthesis</span>
          </div>

          <p className="text-sm text-[var(--site-muted)] leading-relaxed">
            Position toasts precisely across 7 screen locations with auto-responsive mobile scaling and natural 4-direction spring velocity gesture dismissal. Trigger 14 musical, organic feedback cues with adjustable volume and graceful SSR degradation.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2 p-3.5 rounded-xl bg-[var(--site-surface)] border border-[var(--site-border)]">
              <span className="text-xs font-semibold text-[var(--site-fg)] block">Try All 7 Positions:</span>
              <div className="flex flex-wrap gap-1.5">
                {(['top-left', 'top-center', 'top-right', 'center', 'bottom-left', 'bottom-center', 'bottom-right'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => {
                      ui.configure({ position: pos });
                      toast.success(`Position: ${pos}`, {
                        description: `Notification anchored at ${pos}.`,
                        position: pos,
                        sound: 'pop',
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-[var(--site-surface-raised)] border border-[var(--site-border)] hover:border-blue-500/40 text-[var(--site-fg)] transition-all hover:scale-105"
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 p-3.5 rounded-xl bg-[var(--site-surface)] border border-[var(--site-border)]">
              <span className="text-xs font-semibold text-[var(--site-fg)] block">Play All 14 Synthesized Sound Cues:</span>
              <div className="flex flex-wrap gap-1.5">
                {(['success', 'error', 'warning', 'info', 'ding', 'pop', 'chime', 'bell', 'message', 'bubble', 'marimba', 'crystal', 'subtle', 'harp'] as const).map((cue) => (
                  <button
                    key={cue}
                    type="button"
                    onClick={() => {
                      ui.sound(cue);
                      toast.info(`Cue: ${cue}`, {
                        description: `Synthesized with pure harmonic partials.`,
                        sound: cue,
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-500/10 text-[var(--site-link)] border border-blue-500/20 hover:bg-blue-500/20 transition-all active:scale-95"
                  >
                    {cue} ♫
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card-bg)] space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-500/20 text-[var(--site-link)] border border-blue-500/30">
              Verifiable Benchmarks
            </span>
            <h4 className="text-lg font-bold text-[var(--site-fg)]">Ultra-lightweight Size Budget</h4>
          </div>
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[var(--site-fg)] font-medium">Core + Toast + 1 Theme</span>
                <span className="font-mono text-[var(--site-positive-text)] font-semibold">5.20 KB (budget &lt; 6.00 KB)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '86%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[var(--site-fg)] font-medium">Full Web Bundle (All Dialogs)</span>
                <span className="font-mono text-[var(--site-link)] font-semibold">14.10 KB (budget &lt; 22.00 KB)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '64%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[var(--site-fg)] font-medium">Runtime Dependencies</span>
                <span className="font-mono text-[var(--site-purple-text)] font-semibold">0 Bytes (Zero Dependencies)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: '0%' }} />
              </div>
            </div>
          </div>
          <div className="text-[11px] text-[var(--site-muted)] pt-2 border-t border-[var(--site-border-subtle)]">
            Measured via `esbuild --bundle --minify` with `gzipSync`. Verified 2026.
          </div>
        </div>
      </section>
    </div>
  );
}

