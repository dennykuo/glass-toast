# Changelog

## 0.2.1 (2026-12-31)

### Changed

- The entrance glow is softer, more transparent, and slightly smaller.

### Fixed

- The entrance glow and shadow are no longer cut off in a box around the toast. The stack now clips only when it overflows and needs to scroll.
- A bottom-center toast no longer makes a stack that fits on screen scrollable, which could block clicks on the page around it.

## 0.2.0 (2026-12-24)

### Added

- New `@dennykuo/glass-toast/core` entry for projects that load `style.css` themselves. It has the same API as the main entry, minus `ensureStyles`. It never injects styles, and neither `core.js` nor any chunk it imports contains the inline CSS string, so the bundle ships only your copy of the stylesheet. `register({ injectStyles })` is accepted and ignored. Both `import` and `require` are supported, with `.d.ts` / `.d.cts` types.

### Changed

- Strict CSP and self-loaded stylesheet setups now recommend `/core` instead of `register({ injectStyles: false })` on the main entry. That setup still works.
- Runtime style injection moved into its own module. The main entry, `/auto`, UMD and CDN builds behave as before and still inject styles by default.

## 0.1.3 (2026-11-16)

### Fixed

- Short action buttons sit next to the close button on desktop, leaving more room for the message.

## 0.1.2 (2026-11-15)

### Added

- Pass an open native `dialog` to show and announce a toast inside it. Closing the dialog clears its toasts.

### Fixed

- Retry actions run once at a time. Async actions keep the toast open while pending and allow a retry after failure.
- Toast stacks scroll on short screens so older actions and close buttons remain reachable.
- Non-finite durations use the default, and large durations are capped at the browser timer limit.
- Calling `show()` without a DOM returns a no-op dismiss function.
- The default jsDelivr link serves a browser JavaScript file while CommonJS keeps its existing entry.

### Changed

- Pages deploys after a clean install from npm and verifies the live docs, CDN examples, and demo after deployment.

## 0.1.1 (2026-11-14)

### Added

- Added a [Traditional Chinese documentation site](https://dennykuo.github.io/glass-toast/) and an [interactive demo](https://dennykuo.github.io/glass-toast/demo.html), with links from both READMEs.
- Added `register({ closeLabel })` to localize the close button's accessible name. The default is `Close`.

### Fixed

- Closing a notification preserves focus when the user moves it elsewhere during the exit animation.
- Improved action button text contrast in dark mode and when hovering over an error action in light mode.
- Long action labels wrap on narrow screens, leaving room for the message and close button. The close icon is easier to see in light mode.
- Clearing or evicting notifications cancels their timers. Clearing all notifications restores focus to the trigger when focus was inside a toast and the trigger is still available.
- Screen reader messages update separate live regions while the visible buttons remain available for interaction.
- Added CommonJS type declarations for the main entry point so TypeScript can resolve types from both ESM and CommonJS.
- Added a declaration for the stylesheet entry so strict TypeScript projects can import it without a global CSS shim.

### Changed

- The supported Node.js range for the package and development tools is now `^22.13.0 || >=24.0.0`.

## 0.1.0 (2026-10-08)

- Initial stable npm release of the dependency-free toast library, with ESM and UMD builds, TypeScript declarations, and a standalone stylesheet.
