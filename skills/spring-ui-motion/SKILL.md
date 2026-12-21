---
name: spring-ui-motion
description: >-
  Engineer crisp, physically grounded HTML/CSS/Canvas/React micro-interactions
  using analytical spring physics, nested corner geometry, stacked opacity
  crossfades, tabular numerals, and a deterministic window.springMotion.renderAt(t)
  contract for 60/120fps frame export. Use when designing, building, auditing,
  or exporting animated UI cards, widgets, controls, and product demos.
---

# Spring UI Motion

Treat every interactive widget or product demo as a constrained physical mechanism governed by exact geometry, damped spring math, and pure functions of time—rather than ad-hoc timers or generic fade transitions.

## References & Verification Tools

Read these on demand when writing physics code, auditing quality, or checking frame determinism:

- [spring-physics.md](./references/spring-physics.md): Closed-form damped harmonic oscillator `springProgress(t)` for scrubbing/export, plus an auto-stopping live `requestAnimationFrame` loop.
- [motion-quality-guide.md](./references/motion-quality-guide.md): Common motion defects to eliminate, concentric corner formulas, CSS Grid state-crossfade pattern, and accessibility defaults.
- [verify_scrub.mjs](./scripts/verify_scrub.mjs): Duration-aware Playwright test verifying out-of-order scrub parity on DOM and `<canvas>` elements.

## Workflow

### 1. Define Static Surface & Geometry First
1. **Calm Base Palette**: Start with neutral surfaces and reserve a single primary accent color for active focus or focal indicators.
2. **Concentric Corner Radii**: Keep inner rounded elements geometrically aligned with their container:
   `innerRadius = Math.max(0, outerRadius - padding)`.
3. **Stable Footprint**: Fix outer dimensions or contain expanding children with `overflow: hidden` so hover states, tooltips, and number updates never shift surrounding layout.
4. **Tabular Numerals**: Apply `font-variant-numeric: tabular-nums` on every counter, timer, price, or rolling digit.

### 2. Build Physics-Driven Motion & Smooth State Swaps
1. **Use Damped Springs**: Replace symmetric `ease-in-out` curves on interactive tracking, snap-backs, and drawers with stiffness/damping/mass parameters tuned to the element's weight.
2. **Crossfade Overlapping States**: When labels or icons change (for example, `"Copy"` → `"Copied"` or `"Monthly"` → `"Annual"`), stack both layers inside the same CSS Grid cell (`grid-area: 1 / 1`) and crossfade opacity/transform/filter. Avoid hard text swaps mid-transition.
3. **Lead With One Focal Beat**: Move the primary element clearly; keep secondary cues restrained so the motion reads cleanly in a single glance.
4. **Eliminate Common Defects**: Strip generic vertical fade-in entrances, unpaused decorative background `@keyframes`, idle pulsing glows/badges, and width-jittering counters.

### 3. Implement the Deterministic Time Contract
When creating a standalone HTML/CSS/Canvas demo meant for frame capture or scrubbing, expose `window.springMotion`:

```js
window.springMotion = {
  duration: 4.0, // total cycle duration in seconds
  fps: 60,       // target export rate (60 or 120)
  renderAt(t) {
    // Pure function of t (seconds). Must produce identical DOM and
    // canvas pixels regardless of previous renderAt() calls.
  },
};
```

- When `?export=1` is present in the query string (or once `renderAt(t)` is called), cancel live `requestAnimationFrame` loops, timers, and CSS transitions so `t` is the sole clock.

### 4. Verify Before Finishing
1. **Scrub Parity**: Run [verify_scrub.mjs](./scripts/verify_scrub.mjs) against the rendered page to confirm `renderAt(tHigh)` → `renderAt(tLow)` → `renderAt(tHigh)` yields identical DOM and canvas state.
2. **Zero Layout Shift**: Check that interactive states, counters, and tooltips do not alter bounding boxes or push sibling elements.
3. **Reduced Motion**: Wrap live browser motion in `@media (prefers-reduced-motion: reduce)` handling so users who prefer reduced motion receive immediate, comfortable state changes.
