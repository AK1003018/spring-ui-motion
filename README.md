# Spring UI Motion

A UI motion engineering plugin for Google Antigravity by **Anish Kolhe** ([anishkolhe.space](https://anishkolhe.space)).

Spring UI Motion guides coding agents to build crisp, physically grounded web and React micro-interactions—pairing analytical spring equations, concentric border radii, stacked opacity crossfades, and tabular numerals with a deterministic `window.springMotion.renderAt(t)` contract for reliable 60/120fps frame capture.

## Included Components

- **Skill `spring-ui-motion`** (`skills/spring-ui-motion/SKILL.md`): End-to-end workflow for geometry setup, spring-driven state transitions, deterministic scrubbing, and verification.
- **Reference: Spring Physics** (`skills/spring-ui-motion/references/spring-physics.md`): Closed-form damped harmonic oscillator step function and a delta-clamped live `requestAnimationFrame` loop.
- **Reference: Motion Quality Guide** (`skills/spring-ui-motion/references/motion-quality-guide.md`): Common animation pitfalls, nested radius math, stacked CSS Grid state crossfades, and reduced-motion rules.
- **Helper Script** (`skills/spring-ui-motion/scripts/verify_scrub.mjs`): Headless Chromium parity check confirming that `window.springMotion.renderAt(t)` produces identical output regardless of scrub order.

## Prerequisites

- **Core skill & references:** No external dependencies required.
- **Optional scrub verification script:** Node.js 18+ and Playwright (`npm install playwright` and `npx playwright install chromium`).

## Installation

### Via Antigravity CLI (`agy`)
```bash
agy plugin install ./spring-ui-motion
```

### Validate Before Publishing
```bash
agy plugin validate --strict ./spring-ui-motion
```

## Usage Examples

Try any of these prompts once the plugin is enabled:

1. *"Build an interactive card with spring physics, nested border radii, and smooth state crossfades."*
2. *"Refactor this web animation into a deterministic 60fps `window.springMotion.renderAt(t)` demo."*
3. *"Review this UI motion code for layout shifts, abrupt state swaps, and non-deterministic timers."*

## Deterministic Export Contract

Standalone animated demos can expose the following global interface so frames can be rendered at any timestamp `t` (in seconds):

```js
window.springMotion = {
  duration: 4.0, // cycle length in seconds
  fps: 60,       // target frame rate (60 or 120)
  renderAt(t) {
    // Pure function of time t. Calling renderAt(t) out of order must
    // yield the exact same DOM and canvas output every time.
  },
};
```

Verify out-of-order scrubbing parity against a running demo or `file://` URL:

```bash
node skills/spring-ui-motion/scripts/verify_scrub.mjs http://localhost:3000
# Optional custom timestamps (seconds): <tHigh> <tLow>
node skills/spring-ui-motion/scripts/verify_scrub.mjs http://localhost:3000 2.6 0.4
```

## Author & License

- **Author:** Anish Kolhe — [https://anishkolhe.space](https://anishkolhe.space)
- **License:** [MIT](./LICENSE)
