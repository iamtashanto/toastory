import type { Clock } from './clock';
import { defaultClock } from './clock';

export interface PausableTimer {
  /** Starts or resumes the countdown. No effect when already running or finished. */
  start(): void;
  /**
   * Pauses the timer for a named reason (reference-counted).
   * @param reason The pause trigger identifier, e.g. 'hover', 'focus', 'hidden', 'manual'.
   */
  pause(reason?: string): void;
  /**
   * Resumes the timer for a named reason (decrements reference count).
   * Restarts the countdown when all pause reasons are cleared.
   */
  resume(reason?: string): void;
  /** Adds milliseconds to the remaining countdown (or subtracts if negative). */
  add(ms: number): void;
  /** Resets the countdown duration and restarts if previously active. */
  reset(ms?: number): void;
  /** Permanently cancels and tears down the timer. */
  cancel(): void;
  /** Current milliseconds remaining on the countdown. */
  remaining(): number;
  /** Current milliseconds elapsed on the countdown. */
  elapsed(): number;
  /** Whether the countdown is actively ticking. */
  isRunning(): boolean;
  /** Whether the countdown is held by one or more pause reasons. */
  isPaused(): boolean;
  /** List of all currently active pause reason names. */
  pausedReasons(): string[];
  /** Clears all pause reasons and resumes if started. */
  clearReasons(): void;
  /** Registers a progress tick listener called while ticking. */
  onTick(callback: (remaining: number, fraction: number) => void): () => void;
}

type Countdown = Omit<PausableTimer, 'onTick'>;

/** Shared countdown state. Store-owned timers skip creating progress listeners. */
export function createCountdown(
  duration: number,
  onDone: () => void,
  clock: Clock = defaultClock,
  changed?: () => void,
): Countdown {
  let total = duration;
  let remMs = duration;
  let startedAt = 0;
  let cancel: (() => void) | undefined;
  let started = false;
  let done = false;
  const reasons = new Map<string, number>();
  const canRun = () => Number.isFinite(remMs) && remMs > 0;
  const active = () => started && !reasons.size;
  const remaining = () =>
    done ? 0 : active() ? Math.max(0, remMs - (clock.now() - startedAt)) : remMs;

  const arm = (): void => {
    cancel?.();
    if (active() && canRun()) {
      startedAt = clock.now();
      cancel = clock.setTimeout(() => {
        started = false;
        done = true;
        remMs = 0;
        changed?.();
        onDone();
      }, remMs);
    }
    changed?.();
  };

  return {
    start() {
      if (done || !canRun() || active()) return;
      started = true;
      reasons.clear();
      arm();
    },
    pause(reason = 'manual') {
      if (done) return;
      if (active()) {
        remMs = remaining();
        cancel?.();
      }
      reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
      changed?.();
    },
    resume(reason = 'manual') {
      const count = reasons.get(reason);
      if (!count) return;
      if (count === 1) reasons.delete(reason);
      else reasons.set(reason, count - 1);
      if (active()) arm();
    },
    clearReasons() {
      if (reasons.size) {
        reasons.clear();
        arm();
      }
    },
    add(ms) {
      if (done || !Number.isFinite(remMs)) return;
      remMs = Math.max(1, remaining() + ms);
      total = Math.max(total, remMs);
      arm();
    },
    reset(ms = total) {
      done = false;
      remMs = total = ms;
      arm();
    },
    cancel() {
      cancel?.();
      started = false;
      done = true;
      remMs = 0;
      changed?.();
    },
    remaining,
    elapsed: () => Math.max(0, total - remaining()),
    isRunning: () => active() && canRun(),
    isPaused: () => !!reasons.size,
    pausedReasons: () => [...reasons.keys()],
  };
}

/** Creates a pausable countdown with optional progress ticks. */
export function createTimer(
  duration: number,
  onDone: () => void,
  clock: Clock = defaultClock,
): PausableTimer {
  const listeners = new Set<(remaining: number, fraction: number) => void>();
  let cancel: (() => void) | undefined;
  const tick = () => {
    const remaining = timer.remaining();
    const total = remaining + timer.elapsed();
    for (const listener of listeners) {
      try {
        listener(remaining, total ? remaining / total : 0);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const sync = () => {
    tick();
    if (timer.isRunning() && listeners.size) cancel ??= clock.setInterval(tick, 50);
    else {
      cancel?.();
      cancel = undefined;
    }
  };
  const timer = createCountdown(duration, onDone, clock, sync);
  return {
    ...timer,
    cancel() {
      listeners.clear();
      timer.cancel();
    },
    onTick(listener) {
      listeners.add(listener);
      sync();
      return () => {
        listeners.delete(listener);
        sync();
      };
    },
  };
}
