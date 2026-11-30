/**
 * DREAM AWAKENING — single source of truth for the optional Hero effects.
 * Set enabled to false, refresh: no effects or content changes are applied.
 * No external dependencies; this file is an ES module.
 */
export const heroMotionConfig = {
  enabled: true,
  heroSelector: '.hero[aria-labelledby="hero-title"]',
  intro: {
    enabled: true,
    duration: 3200,
    playOncePerSession: true
  },
  titleReveal: true,
  titleShimmer: true,
  backgroundGlow: true,
  backgroundBreathing: true,
  buttonGlow: true,
  buttonRipple: true,
  logoGlow: true,
  particles: {
    enabled: true,
    desktopCount: 35,
    mobileCount: 12
  },
  parallax: {
    desktop: true,
    mobile: true,
    desktopStrength: 8,
    mobileStrength: 4
  },
  lightIntensity: 0.75,
  respectReducedMotion: true,
  pauseWhenHidden: true,
  pauseWhenOffscreen: true
};
