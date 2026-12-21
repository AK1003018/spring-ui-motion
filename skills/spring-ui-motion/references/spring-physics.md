# Spring Physics Reference

## 1. Closed-Form Step Response (For `renderAt(t)`)

Iterative velocity integration depends on call history and breaks out-of-order scrubbing. For deterministic timelines and `window.springMotion.renderAt(t)`, evaluate the analytical damped harmonic oscillator response from `0` to `1` directly from elapsed time `t` (seconds):

```js
/**
 * Normalized step response (0 -> 1) of a damped harmonic oscillator.
 * @param {number} t - Seconds since motion start (values <= 0 return 0).
 * @param {number} stiffness - Spring constant k (e.g. 160..480).
 * @param {number} damping - Viscous damping c (or 2 * zeta * Math.sqrt(k * mass)).
 * @param {number} mass - Mass m (default 1).
 */
export function springProgress(t, stiffness = 260, damping = 22, mass = 1) {
  if (t <= 0) return 0;

  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  if (zeta < 1 - 1e-4) {
    // Underdamped: slight overshoot before settling
    const root = Math.sqrt(1 - zeta * zeta);
    const wd = w0 * root;
    const decay = Math.exp(-zeta * w0 * t);
    return 1 - decay * (Math.cos(wd * t) + (zeta / root) * Math.sin(wd * t));
  }

  if (Math.abs(zeta - 1) <= 1e-4) {
    // Critically damped: fastest settle with no overshoot
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  }

  // Overdamped: deliberate settle with no overshoot
  const root = Math.sqrt(zeta * zeta - 1);
  const r1 = -w0 * (zeta - root);
  const r2 = -w0 * (zeta + root);
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}
```

### Practical Tuning Table

| Interaction Type | Stiffness `k` | Damping Ratio `zeta` | Feel |
| --- | --- | --- | --- |
| Cursor / drag follower | `380–480` | `0.85–1.0` | Responsive, minimal lag |
| Button / toggle / pill | `240–320` | `0.50–0.65` | Crisp snap with subtle overshoot |
| Sheet / drawer / card | `170–220` | `0.85–0.95` | Weighted settle without bounce |

## 2. Delta-Clamped Live Loop (Interactive Mode)

For real-time pointer interaction outside export mode, normalize `dt` to 60 Hz frames, clamp tab-switch spikes, and stop scheduling frames once the spring settles:

```js
let rafId = null;
let lastTime = 0;

function step(now) {
  const dt = lastTime ? Math.min(2.5, Math.max(0, (now - lastTime) / 16.6667)) : 1;
  lastTime = now;

  velocity += (target - value) * k * dt;
  velocity *= Math.pow(decay, dt);
  value += velocity * dt;

  if (Math.abs(target - value) < 0.015 && Math.abs(velocity) < 0.015) {
    value = target;
    velocity = 0;
    lastTime = 0;
    rafId = null;
    applyValue(value);
    return;
  }

  applyValue(value);
  rafId = requestAnimationFrame(step);
}
```
