import type { PromiseHandle, PromiseMessages, ToastId, ToastOptions, ToastPatch } from './types';
import type { ToastStore } from './toast-manager';

const toPatch = (m: string | ToastPatch): ToastPatch => (typeof m === 'string' ? { title: m } : m);

const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/**
 * Handles async promise toasts: displays loading state, resolves to success or error,
 * calls lifecycle hooks, and provides `unwrap()` returning the raw promise result.
 */
export function runPromiseToast<T>(
  store: ToastStore,
  input: Promise<T> | (() => Promise<T>),
  messages: PromiseMessages<T>,
  options: ToastOptions = {},
): PromiseHandle<T> {
  let promise: Promise<T>;
  try {
    promise = typeof input === 'function' ? input() : input;
  } catch (error) {
    promise = Promise.reject(error);
  }

  const { id: requestedId, ...base } = options;
  const loadingPatch = toPatch(messages.loading);

  const id: ToastId = store.add({
    ...base,
    id: requestedId,
    dedupe: false,
    ...loadingPatch,
    type: 'loading',
    duration: 0,
  });

  const getOwner = () =>
    store.getToasts().find((record) => record.id === id && !record.dismissed)?.generation;
  const owner = getOwner();
  const ownsToast = () => owner !== undefined && owner === getOwner();

  const settle = (type: 'success' | 'error', raw: unknown, payload: unknown): void => {
    const desc =
      typeof messages.description === 'function'
        ? messages.description(
            type === 'success'
              ? { status: type, value: payload as T }
              : { status: type, error: payload },
          )
        : messages.description;
    store.update(id, {
      duration: base.duration ?? store.config.get().duration,
      ...toPatch(raw as string | ToastPatch),
      type,
      ...(desc !== undefined ? { description: desc } : {}),
      resetTimer: true,
    });
  };

  promise
    .then((value) => {
      if (!ownsToast()) return;
      if (messages.success === undefined) {
        store.dismiss(id);
      } else {
        settle(
          'success',
          typeof messages.success === 'function' ? messages.success(value) : messages.success,
          value,
        );
      }
    })
    .catch((error: unknown) => {
      if (!ownsToast()) return;
      settle(
        'error',
        messages.error === undefined
          ? errorText(error)
          : typeof messages.error === 'function'
            ? messages.error(error)
            : messages.error,
        error,
      );
    })
    .finally(() => messages.finally?.())
    .catch((error: unknown) => console.error(error));

  return {
    id,
    unwrap: () => promise,
  };
}
