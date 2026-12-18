import { describe, expect, it } from 'vitest';
import { createToastEngine } from '../../src/core';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
}

describe('promise helper (runPromiseToast)', () => {
  it('handles synchronous throw from promise factory function', async () => {
    const { toast } = createToastEngine();
    const handle = toast.promise(
      () => {
        throw new Error('Sync explosion');
      },
      {
        loading: 'Starting...',
        error: (err) => `Caught: ${(err as Error).message}`,
      },
    );

    await expect(handle.unwrap()).rejects.toThrow('Sync explosion');
  });

  it('supports description functions and string descriptions', async () => {
    const { toast, store } = createToastEngine();

    const successTask = Promise.resolve({ count: 5 });
    const h1 = toast.promise(successTask, {
      loading: 'Counting...',
      success: 'Done',
      description: (outcome) =>
        outcome.status === 'success' ? `Found ${outcome.value.count}` : 'Failed',
    });
    await h1.unwrap();
    expect(store.getToasts()[0]?.description).toBe('Found 5');

    const successStaticTask = Promise.resolve('ok');
    const hStatic = toast.promise(successStaticTask, {
      loading: 'Loading...',
      success: 'Static Success',
      description: 'Static success description',
    });
    await hStatic.unwrap();
    expect(store.getToasts()[1]?.description).toBe('Static success description');

    const failFnTask = Promise.reject(new Error('Func error'));
    const hFailFn = toast.promise(failFnTask, {
      loading: 'Failing...',
      error: 'Failed',
      description: (outcome) => (outcome.status === 'error' ? 'Function error description' : ''),
    });
    await expect(hFailFn.unwrap()).rejects.toThrow('Func error');
    expect(store.getToasts()[2]?.description).toBe('Function error description');

    const failTask = Promise.reject(new Error('Network error'));
    const h2 = toast.promise(failTask, {
      loading: 'Failing...',
      error: 'Failed',
      description: 'Static error description',
    });
    await expect(h2.unwrap()).rejects.toThrow('Network error');
    expect(store.getToasts()[3]?.description).toBe('Static error description');
  });
  it('ignores a slow promise after the same id belongs to a newer call', async () => {
    const { toast } = createToastEngine();
    const old = deferred<string>();
    const newer = deferred<string>();
    const one = toast.promise(old.promise, { loading: 'First', success: 'Stale' }, { id: 'task' });
    const two = toast.promise(
      newer.promise,
      { loading: 'Second', success: 'Current' },
      { id: 'task' },
    );
    newer.resolve('new');
    await two.unwrap();
    old.resolve('old');
    await one.unwrap();
    expect(toast.getToasts()[0]?.title).toBe('Current');
  });

  it('does not revive a promise toast after a newer replace-mode notification', async () => {
    const { toast, store } = createToastEngine();
    store.config.set({ stack: 'replace' });
    const upload = deferred<string>();
    const ongoing = toast.promise(upload.promise, { loading: 'Upload', success: 'Old result' });
    const current = toast.info('New notification');
    upload.resolve('done');
    await ongoing.unwrap();
    expect(toast.getToasts().map(({ id }) => id)).toEqual([current]);
    expect(toast.update(ongoing.id, { title: 'Old writer' })).toBe(false);
  });
});
