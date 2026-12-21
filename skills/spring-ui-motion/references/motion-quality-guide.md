# Motion Quality Guide

## Defects to Audit & Fix

1. **Generic vertical fade entrances**: Avoid applying identical upward translate + opacity fades to every card on mount. Anchor motion to the user's trigger, hinge, or baseline instead.
2. **Hard text or icon swaps**: Never flip DOM text abruptly halfway through an animation. Layer the outgoing and incoming states in the same slot and crossfade.
3. **Unpaused background CSS loops**: Infinite `@keyframes` drifts desynchronize during scrubbing and video export. Drive time-based motion from `renderAt(t)` in export mode.
4. **Width-jittering numbers**: Dynamic metrics shift neighboring controls unless `font-variant-numeric: tabular-nums` and stable container sizing are applied.
5. **Decorative pulsing glows or badges**: Remove idle glow/pulse animations that compete with the actual interaction focal point.

## Concentric Corner Radii

Keep visual padding uniform along rounded corners:

```text
innerRadius = Math.max(0, outerRadius - padding)
```

Example: if an outer card uses `border-radius: 24px` and `padding: 8px`, nested rows or buttons inside it use `border-radius: 16px`.

## Stacked State Crossfade (CSS Grid)

```html
<button class="morph-btn" data-state="idle">
  <span class="morph-layer" data-for="idle">Copy Link</span>
  <span class="morph-layer" data-for="done" aria-hidden="true">Copied</span>
</button>
```

```css
.morph-btn {
  display: grid;
  place-items: center;
}

.morph-layer {
  grid-area: 1 / 1;
  transition:
    opacity 180ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 180ms ease;
}

.morph-btn[data-state="idle"] [data-for="done"],
.morph-btn[data-state="done"] [data-for="idle"] {
  opacity: 0;
  filter: blur(2px);
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .morph-layer {
    transition-duration: 0.01ms;
    filter: none;
    transform: none;
  }
}
```
