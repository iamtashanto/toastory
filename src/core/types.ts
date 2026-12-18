/**
 * Shared type definitions for the toastory framework-agnostic core.
 * This module is 100% renderer-agnostic: no DOM, no framework imports.
 */

/** Identifier of a toast. Strings and numbers are supported. */
export type ToastId = string | number;

/**
 * Anything a renderer can display. The concrete meaning depends on the adapter:
 * a string for the web renderer, a React element for `toastory/react`,
 * a VNode for `toastory/vue`, etc.
 */
export type Renderable = unknown;

/** Built-in toast types. */
export type BuiltInToastType =
  'default' | 'message' | 'success' | 'error' | 'info' | 'warning' | 'loading';

/** Toast type name: a built-in type or custom registered type string. */
export type ToastType = BuiltInToastType | (string & {});

/** Placements supported by toast regions (7 positions: 3 top, 1 middle, 3 bottom). */
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center'
  | 'middle'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

/** The five rows of the dialog placement grid. */
export type DialogRow = 'top' | 'upper' | 'center' | 'lower' | 'bottom';

/** The three columns of the dialog placement grid. */
export type DialogColumn = 'start' | 'center' | 'end';

/** 15 dialog placements, row-column formatted. */
export type DialogPosition =
  | `${DialogRow}-${DialogColumn}`
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end'
  | 'center-start'
  | 'center-end'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

/** Unified position type encompassing 6 toast positions and 15 dialog placements. */
export type Position = ToastPosition | DialogPosition;

/** Known theme presets. */
export type ThemeName =
  | 'essentials'
  | 'showcase'
  | 'dialogs'
  | 'ios-glass'
  | 'liquid-glass'
  | 'aurora'
  | 'classic-stack'
  | 'classic-bar'
  | 'pill'
  | 'ripple'
  | 'gradient-strip'
  | 'sweet'
  | 'material'
  | 'basic'
  | 'minimal'
  | 'flat'
  | 'outline'
  | 'neon'
  | 'gradient'
  | 'brutal'
  | 'pastel'
  | (string & {});

/** Variants supported in the essentials theme. */
export type EssentialsToastVariant =
  | 'minimal'
  | 'success'
  | 'error'
  | 'warning'
  | 'accent-bar'
  | 'badge-title'
  | 'progress-bar'
  | 'pill'
  | 'undo-bar'
  | 'inline-confirm'
  | 'loading-percent'
  | 'avatar';

/** Variants supported in the showcase theme. */
export type ShowcaseToastVariant =
  | 'glass-gradient'
  | 'emerald'
  | 'neon-error'
  | 'ios-banner'
  | 'dev-dark'
  | 'countdown-ring'
  | 'stacked'
  | 'upload-card'
  | 'island'
  | 'gradient-border'
  | 'soft-light'
  | 'message-actions';

/** Variants supported in the ios-glass and liquid-glass themes. */
export type IosGlassToastVariant =
  | 'banner-light'
  | 'banner-dark'
  | 'capsule-success'
  | 'island-call'
  | 'hud-silent'
  | 'system-alert'
  | 'device-popup'
  | 'grouped-stack'
  | 'progress-ring'
  | 'shake-error'
  | 'focus-toggle'
  | 'compact-action';

/** Toast variant types across all themes. */
export type ToastVariant =
  EssentialsToastVariant | ShowcaseToastVariant | IosGlassToastVariant | (string & {});

/** Dialog variant types across all themes. */
export type DialogVariant =
  | 'warning-confirm'
  | 'danger-confirm'
  | 'type-to-confirm'
  | 'rename-prompt'
  | 'success'
  | 'update-info'
  | 'dark-logout'
  | 'ios-glass-alert'
  | 'bottom-sheet-confirm'
  | 'reauth-password'
  | 'otp-code'
  | 'session-countdown'
  | (string & {});

/** Action item button in a toast actions array. */
export interface ToastActionItem {
  label?: string;
  text?: string;
  onClick?(event: Pick<MouseEvent, 'preventDefault' | 'defaultPrevented'>): void;
  kind?: 'primary' | 'secondary' | 'ghost' | 'danger';
  autoDismiss?: boolean;
}

/** Avatar display options in a toast. */
export interface ToastAvatarOption {
  initials?: string;
  name?: string;
  src?: string;
  alt?: string;
  color?: string;
}

/** Switch toggle in a toast. */
export interface ToastToggleOption {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
}

/** Color scheme selection. `auto` follows system preference. */
export type ColorMode = 'light' | 'dark' | 'auto';
export type Mode = ColorMode;

/** Text direction. `auto` inherits from root context. */
export type Direction = 'ltr' | 'rtl' | 'auto';

/** Events that pause a countdown timer. */
export type PauseOn = 'hover' | 'focus' | 'hidden' | 'manual' | (string & {});

/** Directions in which a toast can be swiped away. */
export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

/** Why a toast was removed. */
export type CloseReason =
  'auto' | 'user' | 'swipe' | 'click' | 'action' | 'cancel' | 'api' | 'overflow' | 'replaced';

/** A clickable action or cancel button rendered inside a toast. */
export interface ToastAction {
  /** Visible button label. */
  label: string;
  /** Return a patch to update the current toast, or prevent its default dismissal. */
  onClick?: (event: { preventDefault(): void; defaultPrevented: boolean }) => unknown;
  /** Optional accessible label when the text alone is ambiguous. */
  ariaLabel?: string;
}

/** Slot class names a consumer can override. */
export interface ToastClassNames {
  toast?: string;
  title?: string;
  description?: string;
  icon?: string;
  avatar?: string;
  image?: string;
  character?: string;
  actionButton?: string;
  cancelButton?: string;
  closeButton?: string;
  progress?: string;
  content?: string;
  count?: string;
  link?: string;
  actions?: string;
  action?: string;
  cancel?: string;
  badge?: string;
  time?: string;
  kbd?: string;
  meta?: string;
}

/** Stacking mode for toasts. */
export type StackMode = boolean | 'stacked' | 'expanded' | 'list' | 'replace';

/** Built-in animation presets for toast enter/exit. */
export type AnimationType =
  'slide' | 'bounce' | 'zoom' | 'flip' | 'spring' | 'fade' | 'pop' | 'none';

/** Micro-animation presets for built-in toast icons. */
export type IconAnimation = 'pop' | 'pulse' | 'bounce' | 'spin' | 'none';

/** Region offset configuration. */
export type OffsetConfig =
  | number
  | string
  | {
      top?: number | string;
      bottom?: number | string;
      left?: number | string;
      right?: number | string;
    };

/** Context provided to `ui.toast.custom` renderers. */
export interface ToastRenderContext {
  id: ToastId;
  dismiss: () => void;
  update: (patch: ToastPatch) => void;
}

/** Custom renderer callback. */
export type ToastCustomRenderer = (context: ToastRenderContext) => Renderable;

/** Built-in sound cue names for audio feedback. */
export type BuiltInSoundCue =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'ding'
  | 'pop'
  | 'chime'
  | 'bell'
  | 'message'
  | 'bubble'
  | 'marimba'
  | 'crystal'
  | 'subtle'
  | 'harp';

/** Audio feedback sound cue name or custom string. */
export type SoundCue = BuiltInSoundCue | (string & {});

/** CTA Button definition inside toast notification. */
export interface ToastButton {
  /** Visible button text. */
  label: string;
  /** Click/press handler. */
  onClick?: (event: { preventDefault(): void; defaultPrevented: boolean }) => void;
  /** React Native press handler alias. */
  onPress?: (event: { preventDefault(): void; defaultPrevented: boolean }) => void;
  /** Optional CSS class. */
  className?: string;
  /** Optional inline styles. */
  style?: Record<string, string | number>;
  /** Visual button kind. */
  kind?: 'primary' | 'secondary' | 'danger';
  /** Whether clicking automatically dismisses the toast. Defaults to true. */
  autoDismiss?: boolean;
}

/** Mascot character / robot avatar preset names. */
export type RobotCharacter =
  | 'wave'
  | 'success'
  | 'error'
  | 'think'
  | 'loading'
  | 'sleep'
  | 'shock'
  | 'search'
  | 'headPalm'
  | 'base';

/**
 * Options accepted by every toast creation call.
 */
export interface ToastOptions {
  /** Stable identifier. Reusing an active id updates in-place. */
  id?: ToastId;
  /** Toast type preset. */
  type?: ToastType;
  /** Heading text or renderable node. */
  title?: Renderable;
  /** react-native-toast-message title alias. */
  text1?: Renderable;
  /** Secondary subtitle or body text. */
  description?: Renderable;
  /** react-native-toast-message description alias. */
  text2?: Renderable;
  /** Theme-declared variant preset. */
  variant?: ToastVariant;
  /** Tone icon chip badge or custom badge description. */
  badge?: string | { icon?: Renderable; tone?: string; label?: string };
  /** Keyboard shortcut hint chip, e.g. 'Esc'. */
  kbd?: string;
  /** Short trailing label. */
  meta?: string | null;
  /** Timestamp: number, Date, formatted string or boolean for 'now'. */
  timestamp?: number | Date | string | boolean;
  /** Locale for timestamp relative time formatting (e.g. 'en', 'es'). */
  timestampLocale?: string;
  /** Countdown style, a fraction between 0 and 1, or null to clear progress. */
  progress?: 'bar' | 'ring' | 'none' | boolean | number | null;
  /** Determinate progress value between 0 and 1. */
  progressValue?: number;
  /** Progress label string, e.g. "64%" or "4.2 MB of 6.8 MB". */
  progressLabel?: string;
  /** Action buttons array. */
  actions?: ToastActionItem[];
  /** Multiple CTA buttons list (robot-toast & react-native compatible). */
  buttons?: ToastButton[];
  /** Interactive toggle switch. */
  toggle?: ToastToggleOption;
  /** Group key for grouped notifications stack. */
  group?: string;
  /** Play error shake animation on entrance. */
  shake?: boolean;
  /** Glowing border / box-shadow. */
  glow?: boolean;
  /** Gradient border accent. */
  gradientBorder?: boolean;
  /** Dynamic Island pill layout. */
  island?: boolean;
  /** Centered floating HUD overlay (does not steal focus). */
  hud?: boolean;
  /** Icon: false disables, custom string or node replaces the built-in icon. */
  icon?: Renderable | false;
  /** Avatar URL, initials object, or node shown before text. */
  avatar?: Renderable | ToastAvatarOption;
  /** Hero image banner or image URL. */
  image?: string | ToastAvatarOption | null;
  /** Mascot robot/character avatar variant. */
  character?: RobotCharacter | (string & {});
  /** Mascot robot variant alias. */
  robotVariant?: RobotCharacter | (string & {});
  /** Duration in ms. `0` or `Infinity` makes it persistent. */
  duration?: number;
  /** react-native-toast-message duration alias. */
  visibilityTime?: number;
  /** react-native-toast-message autoHide control: false makes it persistent. */
  autoHide?: boolean;
  /** Screen region placement. */
  position?: ToastPosition;
  /** Optional top offset in pixels (react-native-toast-message compatible). */
  topOffset?: number;
  /** Optional bottom offset in pixels (react-native-toast-message compatible). */
  bottomOffset?: number;
  /** Optional keyboard offset in pixels (react-native-toast-message compatible). */
  keyboardOffset?: number;
  /** Play audio feedback cue, sound url, or custom generator. */
  sound?: boolean | SoundCue | string | ((type: ToastType) => void);
  /** Disable native haptics for this toast. */
  haptic?: boolean;
  /** Audio playback volume (0.0 to 1.0). Defaults to 0.5. */
  soundVolume?: number;
  /** Primary action button. */
  action?: ToastAction | null;
  /** Quiet secondary action. Passing null removes it. */
  secondary?: ToastAction | null;
  /** Secondary cancel button. */
  cancel?: ToastAction | null;
  /** Show explicit close button. */
  closeButton?: boolean;
  /** Accessible label for the close button. */
  closeButtonLabel?: string;
  /** Custom close / discard button icon. */
  closeIcon?: Renderable;
  /** Custom text for close / discard button (e.g., 'Dismiss', 'Close'). */
  closeText?: string;
  /** Discard button text alias. */
  discardText?: string;
  /** Discard button icon alias. */
  discardIcon?: Renderable;
  /** Toast body press/click handler. */
  onPress?: (toast?: ToastRecord) => void;
  /** Enter/exit animation preset. */
  animation?: AnimationType;
  /** Built-in icon micro-animation preset. Defaults to 'pop' ('spin' for loading). */
  iconAnimation?: IconAnimation;
  /** Whether the toast icon animates on enter. Defaults to true. */
  animateIcon?: boolean;
  /** Allow user dismissal. */
  dismissible?: boolean;
  /** Dismiss on body click. */
  closeOnClick?: boolean;
  /** Triggers that pause countdown. */
  pauseOn?: PauseOn[];
  /** Enable swipe dismissal. */
  swipe?: boolean;
  /** Directions allowed for swipe. */
  swipeDirections?: SwipeDirection[];
  /** Distance in pixels to trigger swipe dismiss. */
  dragThreshold?: number;
  /** Rich, saturated type backgrounds. */
  richColors?: boolean;
  /** Invert color scheme. */
  invert?: boolean;
  /** Theme preset override. */
  theme?: ThemeName;
  /** Additional CSS class. */
  className?: string;
  /** Granular slot CSS classes. */
  classNames?: ToastClassNames;
  /** Inline style overrides. */
  style?: Record<string, string | number>;
  /** Unstyled mode removing theme styles. */
  unstyled?: boolean;
  /** Sanitized HTML string for description. */
  html?: string;
  /** Hyperlink URL. */
  href?: string;
  /** Hyperlink target. */
  target?: '_self' | '_blank' | '_parent' | '_top';
  /** ARIA live level. */
  ariaLive?: 'polite' | 'assertive' | 'off';
  /** ARIA role. */
  role?: 'status' | 'alert' | 'log';
  /** Deduplication: boolean or custom string key. */
  dedupe?: boolean | string;
  /** High priority toast: bypasses maxVisible queue limit and uses assertive live region. */
  important?: boolean;
  /** Lifecycle hook: fired when toast mounts/opens. Exactly once. */
  onOpen?: (toast: ToastRecord) => void;
  /** react-native-toast-message open callback alias. */
  onShow?: () => void;
  /** Lifecycle hook: fired when toast closes/exits. Exactly once. */
  onClose?: (toast: ToastRecord, reason: CloseReason) => void;
  /** react-native-toast-message close callback alias. */
  onHide?: () => void;
  /** Lifecycle hook: fired on user dismissal. Exactly once. */
  onDismiss?: (toast: ToastRecord, reason: CloseReason) => void;
  /** Lifecycle hook: fired when auto-close timer elapses. Exactly once. */
  onAutoClose?: (toast: ToastRecord) => void;
  /** Container element id. */
  container?: string;
  /** Text direction. */
  dir?: Direction;
}

/** Fields that can be modified on an existing toast. */
export type ToastPatch = Omit<ToastOptions, 'id'> & {
  /** Resets the timer countdown after patching. Defaults to true. */
  resetTimer?: boolean;
};

/** Immutable snapshot record of an active toast. */
export interface ToastRecord extends ToastOptions {
  id: ToastId;
  type: ToastType;
  duration: number;
  position: ToastPosition;
  ariaLive: 'polite' | 'assertive' | 'off';
  role: 'status' | 'alert' | 'log';
  createdAt: number;
  updatedAt: number;
  revision: number;
  /** Ownership of a toast id. Changes when it is shown again, even with the same id. */
  generation: number;
  timerEpoch: number;
  count: number;
  visible: boolean;
  dismissed: boolean;
  pausedBy: string[];
  remaining: number;
  custom?: ToastCustomRenderer;
}

/** Definition for registering a custom toast type. */
export interface ToastTypeDefinition {
  defaults?: ToastOptions;
  icon?: Renderable;
  color?: string;
  duration?: number;
  ariaLive?: 'polite' | 'assertive' | 'off';
}

/** Global configuration for toasts and dialogs. */
export interface GlazeConfig {
  theme: ThemeName;
  mode: ColorMode;
  position: ToastPosition;
  duration: number;
  maxVisible: number;
  gap: number;
  stack: StackMode;
  dir: Direction;
  hotkey: string;
  pauseOn: PauseOn[];
  container: string | undefined;
  shadow: boolean;
  closeButton: boolean;
  richColors: boolean;
  invert: boolean;
  swipe: boolean;
  dragThreshold: number;
  progress: boolean;
  closeOnClick: boolean;
  exitDuration: number;
  historyLimit: number;
  regionLabel: string;
  closeLabel: string;
  startPaused: boolean;
  newestOnTop: boolean;
  dedupeWindow: number;
  /** Global sound setting or a callback receiving the toast type. */
  sound?: ToastOptions['sound'];
  /** Global sound volume between 0.0 and 1.0. Defaults to 0.5. */
  soundVolume?: number;
  animation?: AnimationType;
  iconAnimation?: IconAnimation;
  animateIcon?: boolean;
  offset?: OffsetConfig;
  mobileOffset?: number | string;
}

export type ToastoryConfig = GlazeConfig;
export type ToastoryConfigPatch = Partial<ToastoryConfig>;
export type Config = ToastoryConfig;
export type GlazeConfigPatch = Partial<GlazeConfig>;

/** Outcome delivered to promise descriptions. */
export type PromiseOutcome<T> =
  { status: 'success'; value: T } | { status: 'error'; error: unknown };

/** Message or patch for a promise state phase. */
export type PromiseMessage<V> = string | ToastPatch | ((value: V) => string | ToastPatch);

/** Options given to `ui.toast.promise`. */
export interface PromiseMessages<T> {
  loading: string | ToastPatch;
  success?: PromiseMessage<T>;
  error?: PromiseMessage<unknown>;
  description?: string | ((outcome: PromiseOutcome<T>) => string);
  finally?: () => void | Promise<void>;
}

export type PromiseData<T> = PromiseMessages<T>;

/** Return handle from `ui.toast.promise`. */
export interface PromiseHandle<T> {
  id: ToastId;
  unwrap(): Promise<T>;
}

/** Input kinds supported by dialog prompts. */
export type DialogInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'search'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'range'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'week'
  | 'month'
  | 'file'
  | 'otp';

/** Icon preset for dialogs. */
export type DialogIcon =
  'success' | 'error' | 'warning' | 'info' | 'question' | 'custom' | (string & {});

/** Tone preset for dialogs. */
export type DialogTone = 'info' | 'warning' | 'danger';

/** Backdrop visual style. */
export type DialogBackdrop = 'blur' | 'dim' | 'none' | (string & {});

/** Reason why a dialog was dismissed without confirm/deny. */
export type DismissReason = 'cancel' | 'backdrop' | 'close' | 'esc' | 'timer';

/** Result resolved by a dialog promise. */
export interface DialogResult<V = unknown> {
  isConfirmed: boolean;
  isDenied: boolean;
  isDismissed: boolean;
  value: V | undefined;
  dismiss: DismissReason | undefined;
}

/** Choice item for select or radio inputs. */
export interface DialogChoice {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Configuration of a dialog action button. */
export interface DialogButton {
  show?: boolean;
  label?: string;
  color?: string;
  aria?: string;
}

/** Imperative handle over an open dialog. */
export interface DialogHandle<T = unknown> {
  close(result?: Partial<DialogResult<T>>): void;
  update(patch: Partial<DialogOptions>): void;
  setLoading(loading: boolean | 'confirm' | 'deny'): void;
  showError(message: string | undefined | null): void;
  timer: {
    pause(): void;
    resume(): void;
    add(ms: number): void;
    remaining(): number;
    paused(): boolean;
  };
  readonly result: Promise<DialogResult<T>>;
}

export type ValidateResult = string | undefined | null;

/** Options for dialogs (confirm, alert, prompt, steps). */
export interface DialogOptions {
  /** Theme-declared variant preset. */
  variant?: DialogVariant;
  /** Button layout direction or hairline division. */
  buttonLayout?: 'row' | 'stack' | 'divided';
  /** Expected text for type-to-confirm validation. */
  confirmText?: string;
  /** Whether type-to-confirm matching is case sensitive. */
  caseSensitive?: boolean;
  /** Inline callout notice box. */
  notice?: { icon?: Renderable; text: string; tone?: 'info' | 'warning' | 'danger' };
  /** OTP length in digits (defaults to 6). */
  otpLength?: number;
  /** OTP input kind. Defaults to 'numeric'. */
  otpType?: 'numeric' | 'alphanumeric';
  /** Callback fired when all OTP digits are filled. */
  onOtpComplete?: (code: string) => void;
  /** Live countdown in seconds or boolean. */
  countdown?: number | boolean;
  /** Resend cooldown in seconds. */
  resendCooldown?: number;
  /** Callback when user clicks resend code. */
  onResend?: () => void;
  title?: string;
  text?: string;
  html?: string;
  icon?: DialogIcon;
  iconContent?: Renderable;
  tone?: DialogTone;
  confirmButton?: DialogButton;
  denyButton?: DialogButton;
  cancelButton?: DialogButton;
  reverseButtons?: boolean;
  focusOn?: 'confirm' | 'deny' | 'cancel' | 'input' | 'close' | 'none';
  input?: DialogInputType;
  inputValue?: string | number | boolean;
  placeholder?: string;
  options?: readonly DialogChoice[] | readonly string[] | Readonly<Record<string, string>>;
  inputLabel?: string;
  inputAttributes?: Readonly<Record<string, string>>;
  validate?: (value: unknown, handle: DialogHandle) => ValidateResult | Promise<ValidateResult>;
  preConfirm?: (value: unknown, handle: DialogHandle) => unknown | Promise<unknown>;
  preDeny?: (value: unknown, handle: DialogHandle) => unknown | Promise<unknown>;
  allowOutsideClick?: boolean;
  allowEscape?: boolean;
  backdrop?: DialogBackdrop;
  position?: DialogPosition;
  grow?: 'row' | 'column' | 'fullscreen';
  draggable?: boolean;
  width?: string | number;
  padding?: string | number;
  footer?: string;
  image?: { src: string; alt: string; width?: number; height?: number };
  timer?: number;
  timerProgressBar?: boolean;
  closeButtonLabel?: string;
  className?: string;
  theme?: ThemeName;
  priority?: number;
  didOpen?: (handle: DialogHandle) => void;
  willClose?: (handle: DialogHandle, result: DialogResult) => void;
}

/** Discriminated union mapping input types to typed values. */
export type TypedDialogOptions<T = unknown> =
  | (Omit<DialogOptions, 'input' | 'inputValue' | 'validate' | 'preConfirm'> & {
      input?: undefined;
      inputValue?: undefined;
      validate?: (
        value: undefined,
        handle: DialogHandle<undefined>,
      ) => ValidateResult | Promise<ValidateResult>;
      preConfirm?: (value: undefined, handle: DialogHandle<undefined>) => T | Promise<T>;
    })
  | (Omit<DialogOptions, 'input' | 'inputValue' | 'validate' | 'preConfirm'> & {
      input: 'number' | 'range';
      inputValue?: number;
      validate?: (
        value: number,
        handle: DialogHandle<number>,
      ) => ValidateResult | Promise<ValidateResult>;
      preConfirm?: (value: number, handle: DialogHandle<number>) => T | Promise<T>;
    })
  | (Omit<DialogOptions, 'input' | 'inputValue' | 'validate' | 'preConfirm'> & {
      input: 'checkbox';
      inputValue?: boolean;
      validate?: (
        value: boolean,
        handle: DialogHandle<boolean>,
      ) => ValidateResult | Promise<ValidateResult>;
      preConfirm?: (value: boolean, handle: DialogHandle<boolean>) => T | Promise<T>;
    })
  | (Omit<DialogOptions, 'input' | 'inputValue' | 'validate' | 'preConfirm'> & {
      input:
        | 'text'
        | 'email'
        | 'password'
        | 'tel'
        | 'url'
        | 'search'
        | 'textarea'
        | 'select'
        | 'radio'
        | 'date'
        | 'time'
        | 'datetime-local'
        | 'week'
        | 'month'
        | 'file'
        | 'otp';
      inputValue?: string;
      validate?: (
        value: string,
        handle: DialogHandle<string>,
      ) => ValidateResult | Promise<ValidateResult>;
      preConfirm?: (value: string, handle: DialogHandle<string>) => T | Promise<T>;
    });

/** State of an active dialog. */
export interface DialogState {
  options: DialogOptions;
  loading: 'confirm' | 'deny' | null;
  error: string | undefined;
  open: boolean;
  revision: number;
}

/** Visual style of an action sheet entry. */
export type SheetActionStyle = 'default' | 'destructive' | 'cancel';

/** Action choice in an action sheet. */
export interface SheetAction {
  label: string;
  value?: unknown;
  style?: SheetActionStyle;
  tone?: DialogTone;
  icon?: string;
  disabled?: boolean;
  description?: string;
}

/** Options for action sheet modal. */
export interface SheetOptions {
  title?: string;
  text?: string;
  message?: string;
  html?: string;
  actions: readonly SheetAction[];
  cancel?: { label: string } | false;
  cancelLabel?: string;
  backdrop?: DialogBackdrop;
  allowOutsideClick?: boolean;
  allowEscape?: boolean;
  className?: string;
  theme?: ThemeName;
}

/** Options for bottom sheet modal. */
export interface BottomSheetOptions {
  title?: string;
  text?: string;
  html?: string;
  icon?: DialogIcon | string;
  iconContent?: Renderable;
  tone?: DialogTone;
  confirmButton?: DialogButton;
  cancelButton?: DialogButton;
  variant?: DialogVariant;
  snapPoints?: readonly number[];
  initialSnap?: number;
  dismissible?: boolean;
  handle?: boolean;
  backdrop?: DialogBackdrop;
  allowOutsideClick?: boolean;
  allowEscape?: boolean;
  closeButtonLabel?: string;
  handleLabel?: string;
  className?: string;
  theme?: ThemeName;
  didOpen?: (handle: BottomSheetHandle) => void;
  willClose?: (handle: BottomSheetHandle) => void;
}

export interface BottomSheetHandle {
  close(reason?: DismissReason): void;
  snapTo(index: number): void;
  update(patch: Pick<BottomSheetOptions, 'title' | 'text' | 'html'>): void;
  readonly body: Renderable;
  readonly result: Promise<DialogResult>;
}

/** Options for loading overlay. */
export interface LoadingOptions {
  text?: string;
  title?: string;
  progress?: number;
  backdrop?: DialogBackdrop;
  allowEscape?: boolean;
  className?: string;
  theme?: ThemeName;
}

export interface LoadingHandle {
  update(patch: Pick<LoadingOptions, 'text' | 'progress'>): void;
  close(): void;
  readonly closed: Promise<void>;
}

/** Unsubscribe function. */
export type Unsubscribe = () => void;

/** Listener callback. */
export type Listener<T = void> = (state: T) => void;

/** Observable store interface matching React useSyncExternalStore and Svelte store contracts. */
export interface Store<T> {
  subscribe(listener: ((state: T) => void) | (() => void)): Unsubscribe;
  getSnapshot(): T;
  setState(updater: T | ((prev: T) => T), immediate?: boolean): void;
}
