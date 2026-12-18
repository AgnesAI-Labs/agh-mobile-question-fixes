// Agnes community plugin: mobile question-card fixes.
//
// The source package is a browser client patch for one specific harness web
// front-end: a client bundle declared in the package manifest, a scoped <style>
// element targeted at that front-end's question-card DOM attributes, and a
// capture-phase keydown listener that suppresses the host's submit handler so a
// touch soft keyboard keeps its native Enter newline.
//
// A community plugin cannot own a host's browser client bundle or document, and
// the card DOM itself is host chrome, so no DOM or CSS is injected here. What
// carries over is the host-independent rule set: the scoped style payload, the
// touch/native-bridge Enter decision, and the wiring and rollback contract. All
// of it is bundled as one skill, with reference snippets the host web client can
// adopt as-is.

import { readFileSync } from 'node:fs'

const SKILL = {
  name: 'mobile-question-card-fixes',
  dir: 'mobile-question-card-fixes',
  description:
    'Wire the scoped question-card scrolling styles and the touch Enter newline rule into a harness web client. Use when a mobile or touch layout clips a question card, double-scrolls its answer body, or submits instead of inserting a newline in a multi-line answer.',
}

export const main = {
  inject: ['skills'],
  apply(ctx) {
    const body = readFileSync(new URL(`./skills/${SKILL.dir}/SKILL.md`, import.meta.url), 'utf8')
    ctx.skills.register({ name: SKILL.name, description: SKILL.description, body })
  },
}
