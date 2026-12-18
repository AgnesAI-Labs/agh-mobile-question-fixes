---
name: mobile-question-card-fixes
description: Wire the scoped question-card scrolling styles and the touch Enter newline rule into a harness web client. Use when a mobile or touch layout clips a question card, double-scrolls its answer body, or a soft-keyboard Enter submits instead of inserting a newline in a multi-line answer.
---

# Mobile question-card fixes

Two independent, reversible fixes for a web client that renders question cards:

1. **Scoped card scrolling** — the card's outer `section` scrolls; the inner
   answer block keeps its natural height instead of scrolling again, and a
   collapsed card clamps its header to two lines.
2. **Touch Enter newline** — on a touch soft keyboard, an unmodified Enter in a
   multi-line answer edits text instead of submitting the answer.

Both fixes are scoped to cards marked with `data-question-key`. Card height,
typography, composer placement and draft ownership stay with the host: never
re-layout the card, restyle headings outside the collapsed state, move the
composer, or take over the answer draft.

## 1. Install the scoped styles

Install exactly this text as one `<style>` element in the document head and tag
the element so it can be found again (`style.dataset.plugin =
"mobile-question-card-fixes"`):

```css
[data-question-key] > section:has(> [data-question-scroll]) {
  overflow-x: hidden !important;
  overflow-y: auto !important;
  overscroll-behavior: contain;
}

[data-question-key] > section > [data-question-scroll] {
  flex: 0 0 auto !important;
  max-height: none !important;
  overflow: visible !important;
}

[data-question-key] > section:has(> header button[aria-expanded="false"]) > header h2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
```

- Keep every declaration; the `!important` flags are what overcome the host's own
  inline sizing.
- Never widen a selector or drop the `data-question-key` scope: an unscoped
  `overflow` or `max-height` rule changes unrelated panels.
- Do not touch card height, typography, composer placement or draft state. If the
  host already scrolls correctly, do not install the styles at all — inspect the
  card DOM first.
- Return a disposer that removes the style element, so toggling the fix off
  restores the card without a reload.

## 2. Decide Enter per keydown

The host submits an answer on Enter keydown. Before the host handler sees the
event, decide whether this one event should keep the browser's native newline:

```js
const MODIFIERS = ['shiftKey', 'ctrlKey', 'altKey', 'metaKey']

export function questionEnterUsesNewline(event, context) {
  const nativeState = context?.nativeState ?? null
  const keyboardAllowsNewline = context?.nativeBridge
    ? nativeState?.imeVisible === true && nativeState?.noHardwareKeyboard === true
    : context?.touchPrimary === true
  return keyboardAllowsNewline
    && event?.key === 'Enter'
    && event?.defaultPrevented !== true
    && event?.isComposing !== true
    && event?.keyCode !== 229
    && MODIFIERS.every((name) => event?.[name] !== true)
}
```

Wire it as a capture-phase listener:

```js
const touchPrimary = window.matchMedia('(hover: none), (pointer: coarse)')
const onKeyDown = (event) => {
  if (!questionEnterUsesNewline(event, {
    touchPrimary: touchPrimary.matches,
    nativeBridge: window.__MOBILE_BRIDGE__ !== undefined,
    nativeState: window.__MOBILE_KEYBOARD_STATE__ ?? null,
  })) return
  const answer = event.target
  if (!(answer instanceof HTMLTextAreaElement) || answer.disabled || answer.readOnly
    || answer.closest('[data-question-key]') === null) return
  event.stopPropagation()
}
document.addEventListener('keydown', onKeyDown, true)
```

Rules that must hold:

- **`stopPropagation()` only** — never `preventDefault()` and never insert text
  manually. The textarea's default action and `input` event must stay intact so
  the framework records an ordinary edit.
- **Native App keyboard outranks the browser pointer hint.** With a native bridge
  present, grant the newline only when the bridge reports the soft keyboard
  visible *and* no hardware keyboard. Unknown native state means a physical
  keyboard: let the host submit.
- **No modifiers, no IME.** Shift/Ctrl/Alt/Meta combinations keep their
  shortcuts; `isComposing` and `keyCode 229` (Android composition) always fall
  through to the host.
- **Only focused answers.** A disabled, read-only or detached `textarea`, or any
  node outside a question card, keeps the host behaviour.
- Also skip events already `defaultPrevented` by an upstream handler.

## Verify

- Desktop pointer, or a physical/unknown keyboard: Enter submits; Shift, Ctrl,
  Alt and Meta combinations keep their shortcuts.
- Touch soft keyboard: Enter inserts a newline, the answer still updates through
  the framework's normal edit path, and the answer draft is unchanged.
- Collapsed and expanded cards scroll with one scrollbar, and the collapsed header
  shows at most two lines.
- Toggle the fix off: the card scrolls and submits exactly as before, with no
  leftover style element or listener.
