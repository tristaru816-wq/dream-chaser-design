/**
 * DREAM AWAKENING — isolated, optional Hero animation module.
 * No external libraries, globals, monkey patches, navigation interception,
 * scrolling locks, or changes outside the original .hero section.
 *
 * Public ES module API: initHeroMotion(), pauseHeroMotion(),
 * resumeHeroMotion(), destroyHeroMotion().
 */
import {heroMotionConfig as defaults} from './hero-motion.config.js';

let instance = null;
const SESSION_KEY = 'dcd-hero-fx-intro-seen-v1';
const NAMESPACE = 'dcd-hero-fx-';

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isTouchLayout = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 680px)').matches;

function sessionHasPlayed() {
  try { return window.sessionStorage.getItem(SESSION_KEY) === '1'; }
  catch { return false; }
}

function markSessionPlayed() {
  try { window.sessionStorage.setItem(SESSION_KEY, '1'); }
  catch { /* Privacy mode: simply replay on next visit. */ }
}

function createLayer(tag, name, parent) {
  const element = document.createElement(tag);
  element.className = `${NAMESPACE}${name}`;
  element.setAttribute('aria-hidden', 'true');
  parent.appendChild(element);
  return element;
}

function splitTitleWithoutChangingBreaks(heading) {
  const original = heading.innerHTML;
  const originalNodes = [...heading.childNodes];
  const fragment = document.createDocumentFragment();
  let line = document.createElement('span');
  line.className = `${NAMESPACE}title-line`;
  for (const node of originalNodes) {
    if (node.nodeName === 'BR') {
      fragment.appendChild(line);
      fragment.appendChild(node);
      line = document.createElement('span');
      line.className = `${NAMESPACE}title-line`;
    } else {
      line.appendChild(node);
    }
  }
  fragment.appendChild(line);
  heading.appendChild(fragment);
  return () => { heading.innerHTML = original; };
}

class DreamAwakening {
  constructor(hero, config) {
    this.hero = hero;
    this.config = config;
    this.cleanups = [];
    this.timers = new Set();
    this.frame = 0;
    this.running = false;
    this.visible = true;
    this.pageVisible = !document.hidden;
    this.destroyed = false;
    this.particles = [];
    this.lastDraw = 0;
    this.pointer = {x:0,y:0,currentX:0,currentY:0};
    this.mobile = isTouchLayout();
    this.finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
    try { this.init(); }
    catch (error) { this.destroy(); throw error; }
  }

  listen(target, type, callback, options) {
    target.addEventListener(type, callback, options);
    this.cleanups.push(() => target.removeEventListener(type, callback, options));
  }

  later(callback, delay) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      if (!this.destroyed) callback();
    }, delay);
    this.timers.add(timer);
    return timer;
  }

  addFlag(name, enabled) {
    if (enabled) this.hero.classList.add(`${NAMESPACE}${name}`);
  }

  init() {
    const {hero,config} = this;
    hero.classList.add(`${NAMESPACE}root`);
    hero.style.setProperty('--dcd-hero-fx-duration', `${Math.max(200, Number(config.intro?.duration) || 3200)}ms`);
    hero.style.setProperty('--dcd-hero-fx-intensity', String(Math.min(1,Math.max(0,Number(config.lightIntensity) || 0))));

    const scene = createLayer('div','scene',hero);
    const glow = createLayer('div','glow',scene);
    this.glow = glow;
    this.scene = scene;
    this.cleanups.push(() => scene.remove());
    this.addFlag('background-glow',config.backgroundGlow);
    this.addFlag('background-breathing',config.backgroundGlow && config.backgroundBreathing);
    this.addFlag('title-shimmer',config.titleShimmer);
    this.addFlag('button-glow',config.buttonGlow);
    this.addFlag('logo-glow',config.logoGlow);
    this.addFlag('title-reveal',config.titleReveal);

    if (config.particles?.enabled) {
      this.canvas = createLayer('canvas','particles',scene);
      this.context = this.canvas.getContext('2d',{alpha:true,desynchronized:true});
      if (this.context) {
        this.resizeParticles();
        this.listen(window,'resize',() => this.resizeParticles(),{passive:true});
      }
    }

    const artwork = hero.querySelector('.hero-art');
    if (config.logoGlow && artwork) {
      const logoGlow = createLayer('div','orbit-light',artwork);
      this.cleanups.push(() => logoGlow.remove());
    }

    if (config.buttonGlow || config.buttonRipple) {
      hero.querySelectorAll('.hero-actions .button').forEach(button => {
        if (config.buttonGlow) {
          const light = createLayer('span','button-light',button);
          this.cleanups.push(() => light.remove());
        }
        if (this.finePointer && config.buttonGlow) {
          this.listen(button,'pointermove',event => {
            const rect = button.getBoundingClientRect();
            button.style.setProperty('--dcd-hero-fx-btn-x',`${(event.clientX-rect.left)/rect.width*100}%`);
            button.style.setProperty('--dcd-hero-fx-btn-y',`${(event.clientY-rect.top)/rect.height*100}%`);
          },{passive:true});
          this.cleanups.push(() => {
            button.style.removeProperty('--dcd-hero-fx-btn-x');
            button.style.removeProperty('--dcd-hero-fx-btn-y');
          });
        }
        if (config.buttonRipple) {
          this.listen(button,'pointerdown',event => {
            if (this.destroyed || !this.running) return;
            const rect = button.getBoundingClientRect();
            const circle = createLayer('span','ripple',button);
            circle.style.setProperty('--dcd-hero-fx-btn-x',`${event.clientX-rect.left}px`);
            circle.style.setProperty('--dcd-hero-fx-btn-y',`${event.clientY-rect.top}px`);
            const remove = () => circle.remove();
            circle.addEventListener('animationend',remove,{once:true});
            this.later(remove,650);
          },{passive:true});
        }
      });
    }

    // Only for this Hero: wrappers are inline and the original <br>s are retained.
    const shouldIntro = Boolean(config.intro?.enabled) &&
      (!config.intro.playOncePerSession || !sessionHasPlayed());
    this.playIntro = shouldIntro;
    if (shouldIntro) {
      const title = hero.querySelector('#hero-title');
      if (config.titleReveal && title) {
        this.restoreTitle=splitTitleWithoutChangingBreaks(title);
        this.cleanups.push(() => this.restoreTitle?.());
      }
      const curtain = createLayer('div','intro',hero);
      createLayer('div','star',curtain);
      this.cleanups.push(() => curtain.remove());
      // A missing/unsupported animation must NEVER leave an opaque curtain behind.
      const duration = Math.max(200,Number(config.intro.duration)||3200);
      this.later(() => this.finishIntro(), duration + 80);
      this.later(() => this.finishIntro(), duration + 1800); // final failsafe
      // Synchronous activation avoids an accidental one-frame flash of the
      // unmasked Hero before the cinematic curtain is painted.
      hero.classList.add(`${NAMESPACE}intro-active`);
    }

    if (this.finePointer && config.parallax?.desktop) {
      this.listen(hero,'pointermove',event => {
        const bounds = hero.getBoundingClientRect();
        const strength = Math.min(8,Math.max(0,Number(config.parallax.desktopStrength)||0));
        this.pointer.x = ((event.clientX-bounds.left)/bounds.width-.5)*2*strength;
        this.pointer.y = ((event.clientY-bounds.top)/bounds.height-.5)*2*strength;
      },{passive:true});
      this.listen(hero,'pointerleave',() => {this.pointer.x=0;this.pointer.y=0;},{passive:true});
    } else if (this.mobile && config.parallax?.mobile) {
      // Mobile: optical movement on the ADD-ON layer only; no sensor permission.
      this.listen(window,'scroll',() => {
        const bounds = hero.getBoundingClientRect();
        const strength = Math.min(4,Math.max(0,Number(config.parallax.mobileStrength)||0));
        this.pointer.y = Math.max(-strength,Math.min(strength,-bounds.top/Math.max(bounds.height,1)*strength));
      },{passive:true});
    }

    if (config.pauseWhenHidden) this.listen(document,'visibilitychange',() => {
      this.pageVisible = !document.hidden;
      this.syncPause();
    });
    if (config.pauseWhenOffscreen && 'IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(entries => {
        this.visible = entries[0]?.isIntersecting ?? true;
        this.syncPause();
      },{rootMargin:'100px 0px 100px 0px',threshold:0});
      this.observer.observe(hero);
      this.cleanups.push(() => this.observer.disconnect());
    }
    this.syncPause();
  }

  finishIntro(markPlayed=true) {
    this.hero.classList.remove(`${NAMESPACE}intro-active`);
    this.hero.querySelector(`.${NAMESPACE}intro`)?.remove();
    // Restore exact original H1 DOM after animation: no wrappers are left.
    if (this.restoreTitle) {
      this.restoreTitle();
      this.restoreTitle=null;
    }
    if (markPlayed && this.playIntro && this.config.intro?.playOncePerSession) markSessionPlayed();
    this.playIntro=false;
  }

  resizeParticles() {
    if (!this.canvas || !this.context) return;
    const {width,height} = this.hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio||1,this.mobile?1.4:1.8);
    const maxArea = this.mobile?1500000:2600000;
    const scale = Math.min(dpr,Math.sqrt(maxArea/Math.max(width*height,1)));
    this.canvas.width = Math.max(1,Math.floor(width*scale));
    this.canvas.height = Math.max(1,Math.floor(height*scale));
    this.context.setTransform(scale,0,0,scale,0,0);
    this.cssWidth=width;
    this.cssHeight=height;
    const count = Math.max(0,Math.min(this.mobile?16:50,Math.floor(this.mobile?this.config.particles.mobileCount:this.config.particles.desktopCount)));
    this.particles=Array.from({length:count},(_,i)=>({
      x:Math.random()*width,
      y:Math.random()*height,
      size:.35+Math.random()*1.05,
      speed:.003+Math.random()*.014,
      phase:Math.random()*Math.PI*2,
      drift:(Math.random()-.5)*.08,
      bias:i%3===0
    }));
  }

  paint(time) {
    if (!this.context) return;
    const frameInterval = this.mobile?42:32;
    if (time-this.lastDraw<frameInterval) return;
    this.lastDraw=time;
    const ctx=this.context;
    ctx.clearRect(0,0,this.cssWidth,this.cssHeight);
    const intensity = Math.min(1,Math.max(0,Number(this.config.lightIntensity)||0));
    for (const p of this.particles) {
      p.y-=p.speed*frameInterval;
      p.x+=p.drift;
      if (p.y<-5) p.y=this.cssHeight+5;
      if (p.x<0) p.x=this.cssWidth;
      if (p.x>this.cssWidth) p.x=0;
      const twinkle = (.32 + .30*Math.sin(time*.00065+p.phase));
      const alpha=Math.max(0,twinkle*intensity*(p.bias?.62:.40));
      ctx.fillStyle=`rgba(246,207,143,${alpha.toFixed(3)})`;
      ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
      if (p.bias) {
        ctx.fillStyle=`rgba(249,204,133,${(alpha*.13).toFixed(3)})`;
        ctx.fillRect(p.x-p.size*4,p.y-.3,p.size*8,.6);
      }
    }
  }

  tick=(time)=>{
    if (!this.running || this.destroyed) return;
    const p=this.pointer;
    p.currentX+=(p.x-p.currentX)*.055;
    p.currentY+=(p.y-p.currentY)*.055;
    if (this.glow && (Math.abs(p.currentX)>.01 || Math.abs(p.currentY)>.01)) {
      this.glow.style.setProperty('--dcd-hero-fx-x',`${p.currentX.toFixed(2)}px`);
      this.glow.style.setProperty('--dcd-hero-fx-y',`${p.currentY.toFixed(2)}px`);
    }
    this.paint(time);
    this.frame=window.requestAnimationFrame(this.tick);
  }

  syncPause() {
    const active=this.pageVisible && this.visible && !this.destroyed;
    this.hero.classList.toggle(`${NAMESPACE}paused`,!active);
    if (active && !this.running) {
      this.running=true;
      this.frame=window.requestAnimationFrame(this.tick);
    } else if (!active && this.running) {
      this.running=false;
      window.cancelAnimationFrame(this.frame);
      this.frame=0;
    }
  }

  pause() { this.pageVisible=false;this.syncPause(); }
  resume() { this.pageVisible=!document.hidden;this.syncPause(); }

  destroy() {
    if (this.destroyed) return;
    this.finishIntro(false);
    this.destroyed=true;
    this.running=false;
    window.cancelAnimationFrame(this.frame);
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
    // Reverse order: inner decorations and original title markup restored first.
    [...this.cleanups].reverse().forEach(cleanup=>{try{cleanup();}catch{}});
    this.cleanups.length=0;
    [...this.hero.classList].filter(name=>name.startsWith(NAMESPACE)).forEach(name=>this.hero.classList.remove(name));
    ['--dcd-hero-fx-duration','--dcd-hero-fx-intensity','--dcd-hero-fx-x','--dcd-hero-fx-y']
      .forEach(name=>this.hero.style.removeProperty(name));
    this.hero.querySelectorAll(`.${NAMESPACE}ripple`).forEach(node=>node.remove());
  }
}

export function initHeroMotion(config=defaults) {
  if (instance) return instance;
  if (!config?.enabled || (config.respectReducedMotion && prefersReducedMotion())) return null;
  const hero = document.querySelector(config.heroSelector || '.hero');
  if (!hero) return null;
  try { instance=new DreamAwakening(hero,config);return instance; }
  catch(error) {
    // If anything fails, retain a fully usable original site.
    if (instance) instance.destroy();
    instance=null;
    console.warn('[DREAM AWAKENING] Effects disabled; original Hero remains available.',error);
    return null;
  }
}
export function pauseHeroMotion(){instance?.pause();}
export function resumeHeroMotion(){instance?.resume();}
export function destroyHeroMotion(){instance?.destroy();instance=null;}

if (document.readyState==='loading') {
  document.addEventListener('DOMContentLoaded',()=>initHeroMotion(),{once:true});
} else {
  initHeroMotion();
}
