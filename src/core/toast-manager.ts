import type { Clock } from './clock';
import { defaultClock } from './clock';
import type { ConfigStore } from './config';
import { createConfigStore } from './config';
import { normalizeId } from './ids';
import { createCountdown } from './timer';
import { createTypeRegistry } from './types-registry';
import type { TypeRegistry } from './types-registry';
import type {
  CloseReason,
  Listener,
  ToastCustomRenderer,
  ToastId,
  ToastOptions,
  ToastPatch,
  ToastRecord,
  Unsubscribe,
} from './types';

const safeCall = <A, B>(fn?: (a: A, b: B) => void, a?: A, b?: B): void => {
  try {
    fn?.(a as A, b as B);
  } catch (err) {
    console.error(err);
  }
};

/** Pause reason used by `startPaused`. */
export const MANUAL_PAUSE = 'manual';

/** Options for creating a toast manager / store. */
export interface ToastManagerOptions {
  config?: ConfigStore;
  clock?: Clock;
  now?: () => number;
  types?: TypeRegistry;
}

export type ToastStoreOptions = ToastManagerOptions;

/** Input for adding a toast. */
export interface AddToastInput extends ToastOptions {
  custom?: ToastCustomRenderer;
}

interface Entry {
  opts: ToastOptions;
  custom: ToastCustomRenderer | undefined;
  record: ToastRecord;
  timer: ReturnType<typeof createCountdown>;
  dedupeKey: string | undefined;
  exitHandle?: () => void;
  reason?: CloseReason;
  opened?: boolean;
}

/** State container for toasts. Pure logic: no DOM, no framework. */
export interface ToastManager {
  add(input: AddToastInput): ToastId;
  update(id: ToastId, patch: ToastPatch): boolean;
  dismiss(id?: ToastId, reason?: CloseReason): void;
  dismissAll(reason?: CloseReason): void;
  pause(id: ToastId | undefined, reason: string): void;
  resume(id: ToastId | undefined, reason: string): void;
  extend(id: ToastId, ms: number): void;
  getRemaining(id: ToastId): number;
  getToasts(): readonly ToastRecord[];
  getHistory(): readonly ToastRecord[];
  clear(): void;
  clearHistory(): void;
  subscribe(listener: Listener): Unsubscribe;
  readonly config: ConfigStore;
  readonly types: TypeRegistry;
}

export type ToastStore = ToastManager;

export function createToastManager(options: ToastManagerOptions = {}): ToastManager {
  const config = options.config ?? createConfigStore();
  const clock = options.clock ?? defaultClock;
  const now = options.now ?? clock.now;
  const types = options.types ?? createTypeRegistry();

  const entries = new Map<ToastId, Entry>();
  let generation = 0;
  let snapshot: readonly ToastRecord[] = [];
  let history: readonly ToastRecord[] = [];
  const listeners = new Set<Listener>();

  const emit = (): void => {
    snapshot = Array.from(entries.values(), ({ record }) => record);
    listeners.forEach((listener) => listener());
  };

  const build = (
    id: ToastId,
    opts: ToastOptions,
    previous: ToastRecord | undefined,
    custom: ToastCustomRenderer | undefined,
  ): ToastRecord => {
    const cfg = config.get();
    const type = opts.type ?? 'default';
    const merged: ToastOptions = {
      ...types.get(type)?.defaults,
      ...opts,
    };
    merged.title ??= merged.text1;
    merged.description ??= merged.text2;
    merged.onOpen ??= merged.onShow;
    merged.onClose ??= merged.onHide;
    if (!merged.actions && merged.buttons) {
      merged.actions = merged.buttons.map((b) => ({
        label: b.label,
        onClick: (e: { preventDefault(): void; defaultPrevented: boolean }) =>
          (b.onClick ?? b.onPress)?.(e),
        autoDismiss: b.autoDismiss,
        kind: b.kind,
      }));
    }
    const sticky =
      cfg.stack === 'replace' &&
      (type === 'error' ||
        merged.action ||
        merged.cancel ||
        merged.secondary ||
        merged.actions?.length);
    const rawDuration =
      merged.autoHide === false
        ? 0
        : (merged.duration ?? merged.visibilityTime ?? (sticky ? 0 : cfg.duration));
    const duration = rawDuration > 0 && rawDuration < Infinity ? rawDuration : 0;
    const urgent = merged.important || type === 'error';
    const stamp = now();

    return {
      ...merged,
      id,
      type,
      duration,
      position: merged.position ?? cfg.position,
      ariaLive: merged.ariaLive ?? (urgent ? 'assertive' : 'polite'),
      role: merged.role ?? (urgent ? 'alert' : 'status'),
      createdAt: previous?.createdAt ?? stamp,
      updatedAt: stamp,
      revision: (previous?.revision ?? -1) + 1,
      generation: previous?.generation ?? ++generation,
      timerEpoch: previous?.timerEpoch ?? 0,
      count: previous?.count ?? 1,
      visible: previous?.visible ?? false,
      dismissed: false,
      pausedBy: previous?.pausedBy ?? (cfg.startPaused ? [MANUAL_PAUSE] : []),
      remaining: previous?.remaining ?? (duration || Infinity),
      custom,
      progressValue:
        typeof merged.progress === 'number'
          ? merged.progress
          : merged.progress === null
            ? undefined
            : merged.progressValue,
    };
  };

  const remainingOf = ({ record, timer }: Entry): number =>
    record.duration ? timer.remaining() : Infinity;

  const dedupeKeyOf = (o: ToastOptions): string | undefined => {
    if (o.dedupe === false) return;
    if (typeof o.dedupe === 'string') return o.dedupe;
    const title = o.title ?? o.text1;
    const description = o.description ?? o.text2;
    if (typeof title === 'string' || typeof description === 'string') {
      return `${o.type}|${String(title)}|${String(description)}`;
    }
  };

  const slot = (record: ToastRecord): string => `${record.position}:${record.container ?? ''}`;

  const promote = (): void => {
    const { maxVisible } = config.get();
    const counts = new Map<string, number>();
    for (const entry of entries.values()) {
      if (entry.record.dismissed) continue;
      const key = slot(entry.record);
      const used = counts.get(key) ?? 0;
      const imp = !!entry.record.important;
      if (used < maxVisible || imp) {
        if (!entry.record.visible) {
          entry.record = { ...entry.record, visible: true };
          if (!entry.record.pausedBy.length && entry.record.duration > 0) entry.timer.start();
        }
        if (!imp) counts.set(key, used + 1);
      } else if (entry.record.visible) {
        entry.record = { ...entry.record, visible: false };
        entry.timer.pause();
      }
    }
  };

  const remove = (entry: Entry): void => {
    entry.exitHandle?.();
    entry.timer.cancel();
    entries.delete(entry.record.id);
    history = [{ ...entry.record, dismissed: true }, ...history].slice(
      0,
      config.get().historyLimit,
    );
  };

  const notifyClose = (entry: Entry): void => {
    safeCall(entry.record.onClose, entry.record, entry.reason ?? 'api');
  };

  const refresh = (): void => {
    promote();
    emit();
    flushOpened();
  };

  const finalize = (entry: Entry): void => {
    remove(entry);
    refresh();
    notifyClose(entry);
  };

  const dismissEntry = (entry: Entry, reason: CloseReason): void => {
    if (entry.record.dismissed) return;
    if (
      entry.record.dismissible === false &&
      (reason === 'user' || reason === 'swipe' || reason === 'click')
    )
      return;
    entry.reason = reason;
    entry.record = {
      ...entry.record,
      dismissed: true,
      remaining: 0,
      revision: entry.record.revision + 1,
    };
    entry.timer.cancel();

    if (reason !== 'auto') safeCall(entry.record.onDismiss, entry.record, reason);
    if (entries.get(entry.record.id) !== entry) return;

    refresh();

    const exit = config.get().exitDuration;
    if (exit <= 0 || !entry.record.visible) {
      finalize(entry);
    } else {
      entry.exitHandle = clock.setTimeout(() => finalize(entry), exit);
    }
  };

  const makeEntry = (id: ToastId, input: AddToastInput): Entry => {
    const { custom, ...opts } = input;
    const record = build(id, opts, undefined, custom);
    const entry: Entry = {
      opts,
      custom,
      record,
      timer: undefined as unknown as ReturnType<typeof createCountdown>,
      dedupeKey: dedupeKeyOf(opts),
    };
    entry.timer = createCountdown(
      record.duration,
      () => {
        safeCall(entry.record.onAutoClose, entry.record);
        dismissEntry(entry, 'auto');
      },
      clock,
    );
    if (record.pausedBy.length) entry.timer.pause();
    return entry;
  };

  const restartTimer = (entry: Entry): void => {
    entry.timer.cancel();
    if (entry.record.duration > 0) {
      entry.timer.reset(entry.record.duration);
      if (entry.record.visible && !entry.record.pausedBy.length) entry.timer.start();
    }
    entry.record = {
      ...entry.record,
      timerEpoch: entry.record.timerEpoch + 1,
      remaining: remainingOf(entry),
    };
  };

  const flushOpened = (): void => {
    for (const entry of entries.values()) {
      if (entry.record.visible && !entry.opened && !entry.record.dismissed) {
        entry.opened = true;
        safeCall(entry.record.onOpen, entry.record);
      }
    }
  };

  const store: ToastManager = {
    config,
    types,

    add(input: AddToastInput): ToastId {
      const cfg = config.get();
      const id = normalizeId(input.id);
      const existing = entries.get(id);
      if (existing && !existing.record.dismissed) {
        const { custom, ...patch } = input;
        existing.custom = custom ?? existing.custom;
        existing.record = { ...existing.record, generation: ++generation, custom: existing.custom };
        store.update(id, patch);
        if (!snapshot.includes(existing.record)) emit();
        return id;
      }
      if (existing) finalize(existing);

      const key = dedupeKeyOf(input);
      if (key !== undefined) {
        for (const other of entries.values()) {
          if (
            other.dedupeKey === key &&
            !other.record.dismissed &&
            (input.dedupe !== undefined || now() - other.record.updatedAt < cfg.dedupeWindow) &&
            other.record.container === input.container &&
            other.record.position === (input.position ?? cfg.position)
          ) {
            other.record = {
              ...other.record,
              count: other.record.count + 1,
              generation: ++generation,
              revision: other.record.revision + 1,
              updatedAt: now(),
            };
            restartTimer(other);
            emit();
            return other.record.id;
          }
        }
      }

      const entry = makeEntry(id, input);
      const replaced =
        cfg.stack === 'replace'
          ? [...entries.values()].filter((other) => slot(other.record) === slot(entry.record))
          : [];
      for (const other of replaced) {
        other.reason ??= 'replaced';
        remove(other);
      }
      entries.set(id, entry);
      refresh();
      replaced.forEach(notifyClose);
      return id;
    },

    update(id, patch) {
      const entry = entries.get(id);
      if (!entry || entry.record.dismissed) return false;
      const { resetTimer = true, ...rest } = patch;
      const next: ToastOptions = { ...entry.opts };
      if (rest.type !== undefined && rest.type !== entry.record.type) {
        delete next.duration;
        delete next.ariaLive;
        delete next.role;
        delete next.icon;
      }
      let changed = false;
      for (const key in rest) {
        const value = (rest as Record<string, unknown>)[key];
        if (value !== undefined) {
          if ((entry.opts as Record<string, unknown>)[key] !== value) changed = true;
          (next as Record<string, unknown>)[key] = value;
        }
      }
      if (!changed && rest.type === undefined && rest.position === undefined) return true;
      entry.opts = next;
      entry.dedupeKey = dedupeKeyOf(next);
      const rebuilt = build(id, next, entry.record, entry.custom);
      const positionChanged = rebuilt.position !== entry.record.position;
      entry.record = rebuilt;
      if (positionChanged) {
        entry.record = { ...entry.record, visible: false };
        promote();
      }
      if (resetTimer || positionChanged) restartTimer(entry);
      else {
        entry.record = {
          ...entry.record,
          remaining: remainingOf(entry),
        };
      }
      emit();
      flushOpened();
      return true;
    },

    dismiss(id, reason = 'api') {
      if (id === undefined) return store.dismissAll(reason);
      const entry = entries.get(id);
      if (entry) dismissEntry(entry, reason);
    },

    dismissAll(reason = 'api') {
      for (const entry of entries.values()) dismissEntry(entry, reason);
    },

    pause(id, reason) {
      for (const e of id !== undefined ? [entries.get(id)] : entries.values()) {
        if (!e || e.record.pausedBy.includes(reason)) continue;
        e.timer.pause(reason);
        e.record = {
          ...e.record,
          pausedBy: [...e.record.pausedBy, reason],
          remaining: remainingOf(e),
        };
      }
      emit();
    },

    resume(id, reason) {
      for (const e of id !== undefined ? [entries.get(id)] : entries.values()) {
        if (!e || !e.record.pausedBy.includes(reason)) continue;
        e.timer.resume(reason);
        const pausedBy = e.record.pausedBy.filter((v) => v !== reason);
        e.record = { ...e.record, pausedBy, remaining: remainingOf(e) };
        if (!pausedBy.length && e.record.visible && e.record.duration > 0) e.timer.start();
      }
      emit();
    },

    extend(id, ms) {
      const entry = entries.get(id);
      if (!entry || entry.record.dismissed) return;
      entry.timer.add(ms);
      entry.record = {
        ...entry.record,
        remaining: remainingOf(entry),
        timerEpoch: entry.record.timerEpoch + 1,
        revision: entry.record.revision + 1,
      };
      emit();
    },

    getRemaining(id) {
      const entry = entries.get(id);
      return entry && !entry.record.dismissed ? remainingOf(entry) : 0;
    },

    getToasts: () => snapshot,
    getHistory: () => history,

    clear() {
      for (const entry of entries.values()) {
        entry.exitHandle?.();
        entry.timer.cancel();
      }
      entries.clear();
      snapshot = [];
      emit();
    },

    clearHistory() {
      history = [];
      emit();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };

  return store;
}

export const createToastStore = createToastManager;
