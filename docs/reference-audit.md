# Reference and implementation audit

The local design captures were used to check contrast, card geometry, focus affordances, button spacing and responsive layouts. Toastory implements its own components, styles and assets.

| Reference | Behavior checked in Toastory | Scope |
| --- | --- | --- |
| Ding | Single-card replacement per position, spring sizing, asynchronous ownership, returned action patches, trailing labels, determinate progress, sound and dismissal shortcuts | Enable with `ui.configure({ stack: 'replace' })`. The existing multitoast behavior remains the default. Import a Toastory theme in web integrations. The website offers a shadcn registry item for the React host. |
| Kōdon | Angular provider, queue and expanded stack, position, swipe and reusable IDs | Use `provideToastory` and the shared web renderer. |
| expo-dynamic-toast | Native notes, custom content, progress, actions, position, safe insets and haptic feedback | The React Native entry uses native primitives. The harness verifies bindings with mocked platform primitives. |
| not-a-toast | Themes, rich content, actions, progress, unstyled and custom renderers, promise lifecycle and dismissal | Verified in the web adapter and theme suite. |
| robot-toast | Original character presets, progress, drag dismissal, actions, placement and promise lifecycle | Original vector glyphs and inline style overrides use Toastory tokens. The package directory includes an opt-in text reveal recipe. |
| toastflow | Vue plugin and composables, SSR-safe entry points, queue, events, styling and timer control | Nuxt uses the Vue plugin inside a client plugin. |

Toastory's dialog, bottom sheet, action sheet and loading APIs use the same typed web entry as notifications. Existing dialog coverage includes OTP, dismissal guards, validation, sequencing and timers. The reference packages use their own public APIs and artwork.

## Regression checks

- Promise completion cannot update a newer call that reused its ID.
- Replacing a toast keeps one web card in place and invalidates the previous writer.
- An action can return a patch and clear itself while keeping the card open.
- The native adapter renders through React Native components.
- The website installs from the npm registry with a synchronized lockfile.
