import React, { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type * as NativeTypes from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import type {
  CloseReason,
  GlazeConfig,
  ToastApi,
  ToastOptions,
  ToastPatch,
  ToastRecord,
  ToastStore,
  ToastPosition,
} from '../core';
import { createToastEngine } from '../core';

/** Native engine holder for React Native environments. */
let nativeEngine: { store: ToastStore; toast: ToastApi } | undefined;

function getNativeEngine(): { store: ToastStore; toast: ToastApi } {
  if (!nativeEngine) {
    nativeEngine = createToastEngine();
  }
  return nativeEngine;
}

/** Triggers optional haptic feedback on supported Expo devices. */
async function triggerHaptic(type: string): Promise<void> {
  try {
    // Dynamic optional import for expo-haptics
    // @ts-expect-error expo-haptics is an optional peer dependency that may not be installed at compile time
    const Haptics = await import('expo-haptics');
    if (!Haptics) return;
    if (type === 'success') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (type === 'error') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else if (type === 'warning') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // expo-haptics is an optional peer dependency, gracefully ignore when not installed
  }
}

/**
 * Creates the React Native `toast` API with haptics integration.
 */
function createNativeToastApi(): ToastApi {
  const engine = getNativeEngine();
  const baseToast = engine.toast;

  const wrap =
    (fn: (msg?: unknown, opts?: ToastOptions) => string | number, kind = 'default') =>
    (msg?: unknown, opts: ToastOptions = {}) => {
      const type = opts.type ?? kind;
      if (opts.haptic !== false && type !== 'loading') void triggerHaptic(type);
      return fn(msg, opts);
    };

  const nativeApi = wrap(baseToast) as ToastApi;
  nativeApi.success = wrap(baseToast.success, 'success');
  nativeApi.error = wrap(baseToast.error, 'error');
  nativeApi.info = wrap(baseToast.info, 'info');
  nativeApi.warning = wrap(baseToast.warning, 'warning');
  nativeApi.loading = wrap(baseToast.loading, 'loading');
  nativeApi.message = wrap(baseToast.message, 'message');

  nativeApi.promise = baseToast.promise;
  nativeApi.custom = baseToast.custom;
  nativeApi.update = baseToast.update;
  nativeApi.dismiss = baseToast.dismiss;
  nativeApi.dismissAll = baseToast.dismissAll;
  nativeApi.getToasts = baseToast.getToasts;
  nativeApi.getHistory = baseToast.getHistory;
  Object.defineProperty(nativeApi, 'types', { value: baseToast.types, enumerable: true });

  return nativeApi;
}

/** Native toast API. */
export const toast: ToastApi = createNativeToastApi();

export interface ToastShowParams {
  type?: 'success' | 'error' | 'info' | 'warning' | 'loading' | string;
  text1?: string | React.ReactNode;
  text2?: string | React.ReactNode;
  position?: 'top' | 'bottom' | 'center' | string;
  autoHide?: boolean;
  visibilityTime?: number;
  topOffset?: number;
  bottomOffset?: number;
  keyboardOffset?: number;
  onShow?: () => void;
  onHide?: () => void;
  onPress?: () => void;
  props?: Record<string, unknown>;
  id?: string | number;
  swipeable?: boolean;
  image?: string;
  closeButton?: boolean;
  closeText?: string;
  discardText?: string;
  [key: string]: unknown;
}

let toastRef: unknown = null;

/**
 * Full react-native-toast-message v2.5.2 drop-in compatible interface.
 * Allows instant migration from react-native-toast-message with zero code changes.
 */
export const Toast = Object.assign(toast, {
  show(params: ToastShowParams | string): string | number {
    if (typeof params === 'string') {
      return toast(params);
    }
    const {
      type = 'success',
      text1,
      text2,
      position = 'top',
      autoHide = true,
      visibilityTime,
      topOffset,
      bottomOffset,
      keyboardOffset,
      onShow,
      onHide,
      onPress,
      ...rest
    } = params;

    const restOpts = rest as ToastOptions;
    const duration: number = autoHide === false ? 0 : (visibilityTime ?? restOpts.duration ?? 4000);
    const nativePos =
      position === 'top' ? 'top-center' : position === 'bottom' ? 'bottom-center' : position;

    return toast(text1 ?? (restOpts.title as string | undefined), {
      ...restOpts,
      type: type as ToastOptions['type'],
      title: text1 ?? restOpts.title,
      description: text2 ?? restOpts.description,
      duration,
      position: nativePos as ToastOptions['position'],
      topOffset,
      bottomOffset,
      keyboardOffset,
      onOpen: onShow ? () => onShow() : restOpts.onOpen,
      onClose: onHide ? () => onHide() : restOpts.onClose,
      onPress: onPress ? () => onPress() : restOpts.onPress,
    });
  },
  hide(id?: string | number): void {
    if (id !== undefined) toast.dismiss(id);
    else toast.dismissAll();
  },
  setRef(ref: unknown): void {
    toastRef = ref;
  },
  getRef(): unknown {
    return toastRef;
  },
});

export default Toast;

/** Configuration function for React Native. */
export function configure(patch: Partial<GlazeConfig>): Readonly<GlazeConfig> {
  return getNativeEngine().store.config.set(patch);
}

/** Resets the native engine for tests. */
export function resetNativeEngine(): void {
  if (nativeEngine) {
    nativeEngine.store.clear();
    nativeEngine.store.clearHistory();
    nativeEngine.store.config.reset();
  }
}

/** Native UI namespace. */
export const ui = {
  toast,
  configure,
  reset: resetNativeEngine,
};

/** Spring physics animation presets inspired by expo-dynamic-toast. */
export const nativeSpring = {
  glide: { damping: 32, stiffness: 170, mass: 1 },
  snappy: { damping: 24, stiffness: 280, mass: 0.8 },
} as const;

/** Native timing presets for animations. */
export const nativeTiming = {
  normal: { duration: 300 },
  exit: { duration: 200 },
} as const;

export interface NativeToasterProps {
  /** Toast placement across 7 positions (top-left, top-center, top-right, center, bottom-left, bottom-center, bottom-right). Defaults to 'top-center'. */
  position?:
    | 'top'
    | 'bottom'
    | 'center'
    | 'middle'
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';
  /** Optional top/bottom inset offset. */
  offset?: number;
  /** Distance in pixels from top screen boundary (react-native-toast-message compatible). */
  topOffset?: number;
  /** Distance in pixels from bottom screen boundary (react-native-toast-message compatible). */
  bottomOffset?: number;
  /** Distance in pixels above soft keyboard (react-native-toast-message compatible). */
  keyboardOffset?: number;
  /** Gap between stacked toasts in pixels. Defaults to 8. */
  gap?: number;
  /** Maximum number of visible toasts. Defaults to 4. */
  visibleToasts?: number;
  /** Whether stacked toasts expand on tap. */
  expand?: boolean;
  /** Whether close button is displayed. */
  closeButton?: boolean;
  /** Whether swipe to dismiss is enabled. Defaults to true. */
  swipeToDismiss?: boolean;
  /** Spring animation preset or configuration. */
  spring?: 'glide' | 'snappy' | { damping: number; stiffness: number; mass: number };
  /** Toast container style. */
  style?: StyleProp<ViewStyle>;
  /** Individual toast card style. */
  toastStyle?: StyleProp<ViewStyle>;
}

export interface GlazeProviderProps {
  children?: React.ReactNode;
}

/** Root provider for React Native toastory overlay hosting. */
export function GlazeProvider({ children }: GlazeProviderProps): React.JSX.Element {
  return <>{children}</>;
}

type NativePlatform = typeof NativeTypes;

const NativeRenderer = lazy(async () => {
  const platform = await import('react-native');
  return {
    default: (props: NativeToasterProps) => <NativeContent props={props} platform={platform} />,
  };
});

/** React Native renderer. Mount once in the application root. */
export function Toaster(props: NativeToasterProps): React.JSX.Element {
  return (
    <Suspense fallback={null}>
      <NativeRenderer {...props} />
    </Suspense>
  );
}

function NativeContent({
  props,
  platform,
}: {
  props: NativeToasterProps;
  platform: NativePlatform;
}) {
  const { AccessibilityInfo, AppState, Keyboard, View, useColorScheme } = platform;
  const store = getNativeEngine().store;
  const records = useSyncExternalStore(store.subscribe, store.getToasts, store.getToasts);
  const config = useSyncExternalStore(store.config.subscribe, store.config.get, store.config.get);
  const system = useColorScheme();
  const dark = config.mode === 'auto' ? system !== 'light' : config.mode === 'dark';
  const [keyboard, setKeyboard] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (live) setReduceMotion(value);
    });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const shown = Keyboard.addListener('keyboardDidShow', (event) =>
      setKeyboard(event.endCoordinates.height),
    );
    const hidden = Keyboard.addListener('keyboardDidHide', () => setKeyboard(0));
    const app = AppState.addEventListener('change', (state) => {
      for (const toast of store.getToasts()) {
        if (!(toast.pauseOn ?? store.config.get().pauseOn).includes('hidden')) continue;
        if (state === 'active') store.resume(toast.id, 'hidden');
        else store.pause(toast.id, 'hidden');
      }
    });
    return () => {
      live = false;
      motion.remove();
      shown.remove();
      hidden.remove();
      app.remove();
    };
  }, [store]);

  const positions = new Map<ToastPosition, ToastRecord[]>();
  for (const toast of records) {
    if (!toast.visible) continue;
    const fallback = props.position ?? config.position;
    const position =
      toast.position !== config.position || !props.position
        ? toast.position
        : fallback === 'top'
          ? 'top-center'
          : fallback === 'bottom'
            ? 'bottom-center'
            : fallback;
    const group = positions.get(position) ?? [];
    group.push(toast);
    positions.set(position, group);
  }

  if (!positions.size) return null;
  return (
    <View pointerEvents="box-none" style={nativeStyles.root}>
      {[...positions.entries()].map(([position, members]) => {
        const newest =
          members.filter((item) => !item.dismissed).pop() ?? members[members.length - 1];
        const bottom = position.startsWith('bottom');
        const center = position === 'center' || position === 'middle';
        const displayed = config.newestOnTop ? members.slice().reverse() : members;

        return (
          <View
            key={position}
            pointerEvents="box-none"
            style={[
              nativeStyles.region,
              bottom
                ? {
                    bottom:
                      (newest?.bottomOffset ?? props.bottomOffset ?? props.offset ?? 50) +
                      (keyboard
                        ? keyboard + (newest?.keyboardOffset ?? props.keyboardOffset ?? 0)
                        : 0),
                  }
                : center
                  ? nativeStyles.center
                  : { top: newest?.topOffset ?? props.topOffset ?? props.offset ?? 50 },
              {
                alignItems: position.endsWith('left')
                  ? 'flex-start'
                  : position.endsWith('right')
                    ? 'flex-end'
                    : 'center',
                gap: props.gap ?? config.gap,
              },
              props.style,
            ]}
          >
            {displayed.slice(0, props.visibleToasts ?? config.maxVisible).map((item) => (
              <NativeToast
                key={config.stack === 'replace' ? position : item.id}
                item={item}
                dark={item.invert ? !dark : dark}
                props={props}
                reduceMotion={reduceMotion}
                platform={platform}
              />
            ))}
          </View>
        );
      })}
    </View>
  );
}

function nativeContent(Text: NativePlatform['Text'], value: unknown, style: TextStyle) {
  return React.isValidElement(value) ? (
    value
  ) : typeof value === 'number' || typeof value === 'string' ? (
    <Text style={style}>{value}</Text>
  ) : null;
}

function NativeToast({
  item,
  dark,
  props,
  reduceMotion,
  platform,
}: {
  item: ToastRecord;
  dark: boolean;
  props: NativeToasterProps;
  reduceMotion: boolean;
  platform: NativePlatform;
}) {
  const { Animated, Image, PanResponder, Pressable, Text, View } = platform;
  const store = getNativeEngine().store;
  const offset = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const color = dark ? '#f8fafc' : '#172033';
  const muted = dark ? '#cbd5e1' : '#475569';
  const current = store.config.get();

  useEffect(() => {
    const motion = Animated.timing(opacity, {
      toValue: item.dismissed ? 0 : 1,
      duration: reduceMotion ? 0 : nativeTiming.exit.duration,
      useNativeDriver: true,
    });
    motion.start();
    return () => motion.stop();
  }, [item.dismissed, opacity, reduceMotion]);

  const gesture = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, state) =>
      item.dismissible !== false &&
      (item.swipe ?? props.swipeToDismiss ?? current.swipe) &&
      Math.abs(state.dx) > 10 &&
      Math.abs(state.dx) > Math.abs(state.dy),
    onPanResponderGrant: () => store.pause(item.id, 'swipe'),
    onPanResponderMove: (_event, state) => offset.setValue(state.dx),
    onPanResponderRelease: (_event, state) => {
      store.resume(item.id, 'swipe');
      if (Math.abs(state.dx) >= (item.dragThreshold ?? current.dragThreshold))
        store.dismiss(item.id, 'swipe');
      const spring =
        typeof props.spring === 'object' ? props.spring : nativeSpring[props.spring ?? 'glide'];
      if (reduceMotion) offset.setValue(0);
      else Animated.spring(offset, { ...spring, toValue: 0, useNativeDriver: true }).start();
    },
    onPanResponderTerminate: () => {
      store.resume(item.id, 'swipe');
      offset.setValue(0);
    },
  });

  function press(action: NonNullable<ToastOptions['action']>, reason: CloseReason) {
    let prevented = false;
    const patch = action.onClick?.({
      preventDefault: () => {
        prevented = true;
      },
      get defaultPrevented() {
        return prevented;
      },
    });
    if (
      !store
        .getToasts()
        .some((toast) => toast.id === item.id && toast.generation === item.generation)
    )
      return;
    if ((patch as { constructor?: unknown } | undefined)?.constructor === Object)
      store.update(item.id, patch as ToastPatch);
    else if (!prevented) store.dismiss(item.id, reason);
  }

  const actions = [item.cancel, item.secondary, item.action];
  const image = typeof item.image === 'string' ? item.image : item.image?.src;
  const closeText = item.closeText ?? item.discardText;
  const custom = item.custom?.({
    id: item.id,
    dismiss: () => store.dismiss(item.id),
    update: (patch) => {
      store.update(item.id, patch);
    },
  });
  const avatar = typeof item.avatar === 'string' ? item.avatar : undefined;

  return (
    <Animated.View
      {...gesture.panHandlers}
      accessibilityLiveRegion={item.ariaLive === 'off' ? 'none' : item.ariaLive}
      style={[
        nativeStyles.card,
        {
          backgroundColor: dark ? '#20283a' : '#fff',
          borderColor: dark ? '#39455c' : '#d0d9e6',
          opacity,
          transform: [{ translateX: offset }],
        },
        props.toastStyle,
      ]}
    >
      {image && <Image resizeMode="cover" source={{ uri: image }} style={nativeStyles.image} />}
      <View style={nativeStyles.heading}>
        {avatar &&
          (/^(https?:|file:)/.test(avatar) ? (
            <Image source={{ uri: avatar }} style={nativeStyles.avatar} />
          ) : (
            <Text style={[nativeStyles.avatarLabel, { color }]}>
              {avatar.slice(0, 2).toUpperCase()}
            </Text>
          ))}
        {item.icon !== false && nativeContent(Text, item.icon, nativeStyles.title)}
        {item.character || item.robotVariant ? (
          <Text style={{ color: muted }}>[{item.character ?? item.robotVariant}]</Text>
        ) : null}
        <View style={nativeStyles.content}>
          {item.onPress || item.closeOnClick ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                item.onPress?.(item);
                if (item.closeOnClick) store.dismiss(item.id, 'click');
              }}
            >
              {nativeContent(Text, item.title, { ...nativeStyles.title, color })}
            </Pressable>
          ) : (
            nativeContent(Text, item.title, { ...nativeStyles.title, color })
          )}
          {nativeContent(Text, item.description, { ...nativeStyles.body, color: muted })}
        </View>
        {item.count > 1 && <Text style={{ color: muted }}>×{item.count}</Text>}
        {item.meta && <Text style={{ color: muted }}>{item.meta}</Text>}
        {item.dismissible !== false &&
          ((item.closeButton ?? props.closeButton ?? current.closeButton) || closeText) && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.closeButtonLabel ?? 'Close notification'}
              onPress={() => store.dismiss(item.id, 'user')}
            >
              <Text style={{ color, padding: 6 }}>{closeText ?? '×'}</Text>
            </Pressable>
          )}
      </View>
      {nativeContent(Text, custom, { ...nativeStyles.body, color })}
      {item.badge && (
        <Text style={{ color: muted }}>
          {typeof item.badge === 'string' ? item.badge : item.badge.label}
        </Text>
      )}
      {item.progressValue !== undefined && (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={item.progressLabel ?? 'Progress'}
          accessibilityValue={{ min: 0, max: 100, now: Math.round(item.progressValue * 100) }}
          style={nativeStyles.track}
        >
          <View
            style={{
              backgroundColor: '#4176e3',
              height: 4,
              width: `${Math.max(0, Math.min(100, item.progressValue * 100))}%`,
            }}
          />
        </View>
      )}
      <View style={nativeStyles.actions}>
        {item.actions?.length
          ? item.actions.map((action, index) => (
              <Pressable
                key={index}
                accessibilityRole="button"
                onPress={() => {
                  const event = {
                    defaultPrevented: false,
                    preventDefault() {
                      this.defaultPrevented = true;
                    },
                  };
                  action.onClick?.(event);
                  if (action.autoDismiss !== false && !event.defaultPrevented)
                    store.dismiss(item.id, 'action');
                }}
                style={nativeStyles.button}
              >
                <Text style={{ color }}>{action.label ?? action.text}</Text>
              </Pressable>
            ))
          : actions.map(
              (action, index) =>
                action && (
                  <Pressable
                    key={index}
                    accessibilityRole="button"
                    accessibilityLabel={action.ariaLabel}
                    onPress={() => press(action, index === 0 ? 'cancel' : 'action')}
                    style={nativeStyles.button}
                  >
                    <Text style={{ color }}>{action.label}</Text>
                  </Pressable>
                ),
            )}
      </View>
    </Animated.View>
  );
}

const nativeStyles = {
  root: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 99999,
    elevation: 20,
  },
  region: { position: 'absolute', left: 16, right: 16 },
  center: { top: '42%' },
  card: {
    padding: 14,
    borderRadius: 16,
    minWidth: 220,
    width: '100%',
    maxWidth: 420,
    borderWidth: 1,
    gap: 5,
    elevation: 5,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  content: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  body: { fontSize: 13 },
  image: { width: '100%', height: 100, borderRadius: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  avatarLabel: { padding: 8, fontWeight: '600' },
  track: { height: 4, backgroundColor: '#94a3b8', borderRadius: 2, overflow: 'hidden' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8 },
  button: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(115,130,158,0.18)',
  },
} as const;

/** React Native hook for reactive toast state. */
export function useNativeToast(): { toast: ToastApi; toasts: readonly ToastRecord[] } {
  const store = getNativeEngine().store;
  return { toast, toasts: useSyncExternalStore(store.subscribe, store.getToasts, store.getToasts) };
}

export { playSound, chime } from '../web/sound';
export type { SoundNote } from '../web/sound';
