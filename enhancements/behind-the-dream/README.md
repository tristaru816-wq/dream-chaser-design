# DCD — BEHIND THE DREAM

Isolated, progressive-enhancement founder-photo reveal for Dream Chaser Design V56+.

## Integration

`index.html` adds one local stylesheet in `<head>` and one `type="module"` script near `</body>`. No original image, caption, signature, navigation, layout, or DREAM AWAKENING file is edited. The module mounts a temporary overlay in the **active** mobile `.founder-sharp-mobile .sharp-top` and desktop `.founder-desktop-v32 .d32-center` scenes. The separate legacy founder layouts remain untouched.

The original photo is always visible underneath. The overlay exists only after successful JS feature detection and initialization. It is removed on completion, asset failure, or safety timeout. Scroll observers and event handlers are disconnected. The glass stays in place until a visitor deliberately clicks/taps the glass or its DISCOVER THE FOUNDER button. Scrolling and hovering do not initiate unveiling. Re-entering the scene never restarts the animation during the current page load.

## Configuration

Edit `founder-reveal.config.js`. The quickest disable switch is `enabled: false`; this skips all mounting and restores the unmodified founder scene. `desktopDuration` and `mobileDuration` are milliseconds. `triggerOnScroll` and `triggerOnHover` are disabled for the click-only experience. `viewportThreshold` and `hoverDelay` remain as inactive optional settings. `failSafeTimeout` only starts when unveiling begins, never while waiting for a visitor to click.

## Assets

- `assets/star-glow.svg`: gold four-point star.
- `assets/golden-reveal.svg`: gold arcs.
- `assets/golden-particles.svg`: sparse static gold particles, moved gently via CSS.

Glass and reflection are CSS gradients, so `dark-glass.webp` and `glass-reflection.webp` are deliberately unnecessary. Text is live HTML and fully editable in `founder-reveal.js`. The original photographic source is not changed.

## Accessibility and resilience

The decorative layers are `aria-hidden`; the native button supports Enter/Space and has a descriptive accessible name. Scrolling is never intercepted. `prefers-reduced-motion`, missing stylesheet, and unsupported animation APIs bypass the overlay. Only the founder-area glass overlay and its button receive pointer input; `touch-action: pan-y` preserves normal mobile scrolling. After reveal, the overlay DOM is removed.

## Removal

Remove only the two `behind-the-dream` `<link>`/`<script>` references in `index.html`; optionally delete this directory. No legacy file depends on it.

## Preview and release

Production changes should be deployed only after explicit user approval. Compare `#about` and the rest of the site against production, especially narrow iOS Safari and Android Chrome.
