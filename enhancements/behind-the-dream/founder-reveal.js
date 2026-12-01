import { founderRevealConfig as cfg } from './founder-reveal.config.js';

// Independent per-page controller. No globals, no shared DREAM AWAKENING state.
const NS = 'dcd-founder-fx';
const activeControllers = [];

function canAnimate() {
  if (!cfg.enabled || (cfg.respectReducedMotion && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  if (!('AbortController' in window) || (cfg.triggerOnScroll && !('IntersectionObserver' in window))) return false;
  if (!CSS.supports('clip-path', 'circle(50% at 50% 50%)')) return false;
  if (!CSS.supports('mask-image', 'radial-gradient(black, transparent)') && !CSS.supports('-webkit-mask-image', 'radial-gradient(black, transparent)')) return false;
  const sheet = [...document.styleSheets].some(sheet => sheet.href?.includes('/behind-the-dream/founder-reveal.css'));
  return sheet;
}

function mount(stage, isMobile) {
  if (!stage || !stage.querySelector('img') || stage.querySelector(`.${NS}-overlay`)) return;
  const previousPosition = stage.style.position;
  const positionAdjusted = getComputedStyle(stage).position === 'static';
  const controller = new AbortController();
  const { signal } = controller;
  let state = 'hidden';
  let observer;
  let hoverTimer;
  let finishTimer;
  let safetyTimer;

  const overlay = document.createElement('div');
  overlay.className = `${NS}-overlay`;
  overlay.innerHTML = `
    <div class="${NS}-glass" aria-hidden="true"></div>
    <div class="${NS}-ribbons" aria-hidden="true"></div>
    ${cfg.enableParticles ? `<div class="${NS}-particles" aria-hidden="true"></div>` : ''}
    <div class="${NS}-light" aria-hidden="true"></div>
    <div class="${NS}-content">
      <img class="${NS}-star" src="./enhancements/behind-the-dream/assets/star-glow.svg" alt="" aria-hidden="true" />
      <div class="${NS}-brand">DREAM CHASER DESIGN</div>
      <div class="${NS}-title">BEHIND THE DREAM</div>
      <p class="${NS}-verse">每個夢想背後，<br>都有一位相信它的人。</p>
      <div class="${NS}-hint">輕觸・揭開故事</div>
      <button class="${NS}-trigger" type="button" aria-label="揭開 Dream Chaser Design 主理人故事">DISCOVER THE FOUNDER</button>
    </div>`;

  function cleanup() {
    clearTimeout(hoverTimer);
    clearTimeout(finishTimer);
    clearTimeout(safetyTimer);
    observer?.disconnect();
    controller.abort();
    overlay.remove();
    stage.classList.remove(`${NS}-container`, `${NS}-revealing`);
    stage.style.removeProperty(`--${NS}-origin-x`);
    stage.style.removeProperty(`--${NS}-origin-y`);
    stage.style.removeProperty(`--${NS}-time`);
    if (positionAdjusted) stage.style.position = previousPosition;
    state = 'revealed';
  }
  function reveal(event) {
    if (state !== 'hidden') return;
    state = 'revealing';
    if (event?.clientX != null && !isMobile) {
      const rect = stage.getBoundingClientRect();
      stage.style.setProperty(`--${NS}-origin-x`, `${Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100))}%`);
      stage.style.setProperty(`--${NS}-origin-y`, `${Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100))}%`);
    }
    clearTimeout(hoverTimer);
    observer?.disconnect();
    const duration = isMobile ? cfg.mobileDuration : cfg.desktopDuration;
    stage.style.setProperty(`--${NS}-time`, `${duration}ms`);
    stage.classList.add(`${NS}-revealing`);
    finishTimer = setTimeout(cleanup, duration + 50);
    safetyTimer = setTimeout(cleanup, Math.max(duration + 100, cfg.failSafeTimeout));
  }

  try {
    if (positionAdjusted) stage.style.position = 'relative';
    stage.classList.add(`${NS}-container`);
    stage.append(overlay);
    overlay.querySelector(`.${NS}-star`).addEventListener('error', cleanup, { once: true, signal });
    if (cfg.triggerOnClick || cfg.triggerOnTouch || cfg.triggerOnKeyboard) {
      overlay.querySelector('button').addEventListener('click', reveal, { signal });
      // Deliberate click/tap on the founder glass also unveils it.
      // Scroll/swipe gestures work normally and do not dispatch a click.
      overlay.addEventListener('click', event => {
        if (event.target.closest('button')) return;
        reveal(event);
      }, { signal });
    }
    if (cfg.triggerOnHover && !isMobile && matchMedia('(hover: hover)').matches) {
      stage.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || state !== 'hidden') return;
        hoverTimer = setTimeout(() => reveal(event), cfg.hoverDelay);
      }, { signal });
      stage.addEventListener('pointerleave', () => clearTimeout(hoverTimer), { signal });
    }
    if (cfg.triggerOnScroll) {
      observer = new IntersectionObserver(entries => {
        if (state !== 'hidden') return;
        const entry = entries[0];
        // Tall portrait stages can never reach a 50%-of-element intersection ratio.
        const threshold = Math.min(cfg.viewportThreshold, Math.max(.12, (innerHeight / Math.max(stage.getBoundingClientRect().height, 1)) * .56));
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) reveal();
      }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
      observer.observe(stage);
    }
    activeControllers.push(cleanup);
  } catch (_) {
    cleanup(); // Original image remains unchanged and visible if setup fails.
  }
}

function init() {
  if (!canAnimate()) return;
  // V56 currently renders separate responsive founder scenes. Never touch hidden legacy layouts.
  const mobile = document.querySelector('#about .founder-sharp-mobile .sharp-top');
  const desktop = document.querySelector('#about .founder-desktop-v32 .d32-center');
  mount(mobile, true);
  mount(desktop, false);
  window.addEventListener('pagehide', () => activeControllers.forEach(fn => fn()), { once: true });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
