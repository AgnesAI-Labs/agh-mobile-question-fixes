# Mobile question fixes

Two scoped, reversible fixes for a harness web client that renders question
cards: card-body scrolling (instead of a double scrollbar or a clipped answer)
and a touch-soft-keyboard Enter that inserts a newline instead of submitting a
multi-line answer.

The upstream package ships a browser client bundle for one specific front-end: it
injects a `<style>` element targeted at that front-end's card DOM and adds a
capture-phase keydown listener. A community plugin cannot own a host's browser
client or document, so this conversion packages the host-independent half as one
skill:

- the scoped card scrolling / collapsed-header clamp CSS payload;
- the touch and native-bridge Enter decision, as a reference function;
- the capture-phase wiring contract, the safety rules (no `preventDefault`, no
  manual text insertion) and what must stay with the host (card height,
  typography, composer placement, answer draft ownership).

## Bundled skill

`mobile-question-card-fixes` — use it when a touch layout clips a question card,
double-scrolls its answer body, or submits instead of inserting a newline.

## Install

```sh
agh plugins install <packed-tgz>
```

## License

Apache-2.0. See `LICENSE`.
