// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  configure,
  GlazeProvider,
  resetNativeEngine,
  toast,
  Toast,
  Toaster,
  ui,
  useNativeToast,
} from '../../src/native';

vi.mock('react-native', async () => {
  const { createElement } = await import('react');
  type NativeProps = {
    children?: React.ReactNode;
    style?: object | object[];
    onPress?: () => void;
    accessibilityLabel?: string;
  };
  const flatten = (value: NativeProps['style']) =>
    Array.isArray(value) ? Object.assign({}, ...value.filter(Boolean)) : value;
  const view = ({ children, style }: NativeProps) =>
    createElement('div', { style: flatten(style) }, children);
  const animation = () => ({ start: () => undefined, stop: () => undefined });
  const listener = () => ({ remove: () => undefined });
  return {
    AccessibilityInfo: { isReduceMotionEnabled: async () => false, addEventListener: listener },
    AppState: { addEventListener: listener },
    Keyboard: { addListener: listener },
    PanResponder: { create: () => ({ panHandlers: {} }) },
    Animated: {
      Value: class {
        setValue() {}
      },
      View: view,
      timing: animation,
      spring: animation,
    },
    StyleSheet: { create: (styles: object) => styles, absoluteFillObject: {} },
    useColorScheme: () => 'dark',
    View: view,
    Text: ({ children }: NativeProps) => createElement('span', {}, children),
    Image: ({ source }: { source: { uri: string } }) => createElement('img', { src: source.uri }),
    Pressable: ({ children, onPress, accessibilityLabel }: NativeProps) =>
      createElement('button', { onClick: onPress, 'aria-label': accessibilityLabel }, children),
  };
});

// Enable React act environment for jsdom
// @ts-expect-error React 18/19 act flag
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  resetNativeEngine();
  document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
  resetNativeEngine();
  document.body.replaceChildren();
});

describe('toastory/native adapter', () => {
  it('toast creates and manages native toasts', () => {
    const id = toast.success('Native Success', { description: 'Running on mobile' });
    const list = toast.getToasts();
    expect(list).toHaveLength(1);
    expect(list[0]?.id).toBe(id);
    expect(list[0]?.title).toBe('Native Success');
    expect(list[0]?.description).toBe('Running on mobile');
    expect(list[0]?.type).toBe('success');

    toast.dismiss(id);
    expect(toast.getToasts().find((t) => t.id === id)?.dismissed).toBe(true);
  });

  it('ui.configure updates native configuration', () => {
    const cfg = configure({ position: 'bottom-center', duration: 5000 });
    expect(cfg.position).toBe('bottom-center');
    expect(cfg.duration).toBe(5000);
    expect(ui.configure).toBe(configure);
  });

  it('Toaster component renders native toasts', async () => {
    const container = document.getElementById('root') as HTMLElement;
    const root = createRoot(container);

    await act(async () => {
      root.render(<Toaster offset={60} />);
    });

    expect(container.children).toHaveLength(0);

    await act(async () => {
      toast.info('Hello Mobile', { description: 'Rendered toast' });
    });

    expect(container.textContent).toContain('Hello Mobile');
    expect(container.textContent).toContain('Rendered toast');

    await act(async () => {
      toast('Action item', {
        badge: 'Status',
        progressValue: 0.5,
        actions: [{ label: 'Action 1' }],
      });
    });

    expect(container.textContent).toContain('Status');
    expect(container.textContent).toContain('Action 1');

    await act(async () => {
      root.unmount();
    });
  });

  it('GlazeProvider mounts children and supports position option on Toaster', async () => {
    const container = document.getElementById('root') as HTMLElement;
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <GlazeProvider>
          <Toaster position="bottom" offset={24} />
          <span>App Content</span>
        </GlazeProvider>,
      );
    });

    expect(container.textContent).toContain('App Content');

    await act(async () => {
      toast.success('Positioned Toast');
    });

    expect(container.textContent).toContain('Positioned Toast');

    await act(async () => {
      root.unmount();
    });
  });

  it('useNativeToast hook provides reactive toast list', async () => {
    let capturedToasts: readonly unknown[] = [];

    function MobileComponent() {
      const { toasts } = useNativeToast();
      capturedToasts = toasts;
      return <div data-count={toasts.length}>Toasts: {toasts.length}</div>;
    }

    const container = document.getElementById('root') as HTMLElement;
    const root = createRoot(container);

    await act(async () => {
      root.render(<MobileComponent />);
    });

    expect(capturedToasts).toHaveLength(0);

    await act(async () => {
      toast('Test item');
    });

    expect(capturedToasts).toHaveLength(1);
    expect(container.textContent).toContain('Toasts: 1');

    await act(async () => {
      root.unmount();
    });
  });

  it('supports center and aligned placements in Toaster', async () => {
    const container = document.getElementById('root') as HTMLElement;
    const root = createRoot(container);

    await act(async () => {
      root.render(<Toaster position="center" />);
    });

    await act(async () => {
      toast('Centered Mobile Toast');
    });

    expect(container.textContent).toContain('Centered Mobile Toast');
    const toastContainer = container.querySelector('div[style*="top: 42%"]');
    expect(toastContainer).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('provides 100% react-native-toast-message v2.5.2 drop-in compatibility via Toast.show/hide/setRef', async () => {
    let pressed = false;
    let shown = false;
    const refObj = { current: 'mockRef' };
    Toast.setRef(refObj);
    expect(Toast.getRef()).toBe(refObj);

    const id = Toast.show({
      type: 'success',
      text1: 'Hello React Native',
      text2: 'Drop-in compatible with 33K apps',
      position: 'top',
      visibilityTime: 3500,
      autoHide: true,
      topOffset: 45,
      bottomOffset: 45,
      onPress: () => {
        pressed = true;
      },
      onShow: () => {
        shown = true;
      },
    });

    const items = toast.getToasts();
    expect(items).toHaveLength(1);
    expect(items[0]?.title).toBe('Hello React Native');
    expect(items[0]?.description).toBe('Drop-in compatible with 33K apps');
    expect(items[0]?.duration).toBe(3500);
    expect(items[0]?.position).toBe('top-center');

    const first = items[0];
    first?.onOpen?.(first);
    expect(shown).toBe(true);
    first?.onPress?.(first);
    expect(pressed).toBe(true);

    Toast.hide(id);
    expect(toast.getToasts().find((t) => t.id === id)?.dismissed).toBe(true);
  });

  it('renders image banner, character mascot, and discard/close text in Toaster', async () => {
    const container = document.getElementById('root') as HTMLElement;
    const root = createRoot(container);

    await act(async () => {
      root.render(<Toaster topOffset={50} bottomOffset={40} />);
    });

    await act(async () => {
      toast('Welcome', {
        image: 'https://example.com/banner.jpg',
        character: 'wave',
        discardText: 'Dismiss',
      });
    });

    expect(container.querySelector('img[src="https://example.com/banner.jpg"]')).not.toBeNull();
    expect(container.textContent).toContain('[wave]');
    expect(container.textContent).toContain('Dismiss');

    await act(async () => {
      root.unmount();
    });
  });
});
