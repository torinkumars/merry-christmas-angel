// One surprise per scene, mostly answering a tap.
import { gsap } from 'gsap';
import confetti from 'canvas-confetti';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const centerOf = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }; };

let heartShape, snowShape, starShape;
function shapes() {
  if (!heartShape && confetti.shapeFromText) {
    heartShape = confetti.shapeFromText({ text: '💗', scalar: 2 });
    snowShape = confetti.shapeFromText({ text: '❄️', scalar: 2 });
    starShape = confetti.shapeFromText({ text: '✨', scalar: 2 });
  }
  return [heartShape, snowShape, starShape].filter(Boolean);
}

export function burst(el, kind = 'hearts', count = 26) {
  if (reduced()) return;
  const origin = el ? centerOf(el) : { x: 0.5, y: 0.6 };
  const [heart, snow, star] = shapes();
  const pick = kind === 'hearts' ? [heart, star] : kind === 'snow' ? [snow, star] : [star, heart, snow];
  confetti({ particleCount: count, spread: 75, startVelocity: 32, origin, scalar: 1.6, ticks: 140, shapes: pick.filter(Boolean), flat: true });
  confetti({ particleCount: Math.round(count * 0.8), spread: 100, startVelocity: 26, origin, scalar: 0.8, colors: ['#e8432e', '#e9b949', '#2f6b4f', '#ffffff'] });
}

// Gate: the envelope shakes, the seal pops off, gold sparkles burst, then a white flash.
export function playGateOpen(root) {
  return new Promise((resolve) => {
    const env = root.querySelector('.envelope-art');
    const seal = root.querySelector('.seal-art');
    const btn = root.querySelector('.open-btn');
    if (reduced() || !env) { resolve(); return; }
    btn.disabled = true;
    const tl = gsap.timeline({ onComplete: resolve });
    tl.to(btn, { scale: 0.8, opacity: 0, duration: 0.25 })
      .to(env, { rotation: 5, duration: 0.07, yoyo: true, repeat: 7, ease: 'none' }, 0.05)
      .to(seal, { scale: 1.5, rotation: 200, duration: 0.35, ease: 'back.in(2)' }, 0.55)
      .to(seal, { y: 260, rotation: 420, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0.9)
      .add(() => burst(env, 'stars', 60), 0.9)
      .to(env, { scale: 1.35, y: -20, filter: 'drop-shadow(0 0 40px #ffd77a)', duration: 0.7, ease: 'power2.out' }, 0.95)
      .to(root, { backgroundColor: '#fff6e0', duration: 0.35 }, 1.45)
      .to(root.querySelector('.scene-content'), { opacity: 0, scale: 1.08, duration: 0.35 }, 1.45);
  });
}

// Gifts: shake, lid flies off, golden glow, Mochi pops up, sparkles.
export function playGiftOpen(box) {
  return new Promise((resolve) => {
    if (!box || reduced()) { resolve(); return; }
    box.disabled = true;
    const lid = box.querySelector('.lid-art');
    const peek = box.querySelector('.peek-art');
    const glow = document.createElement('span');
    glow.className = 'gift-glow';
    box.append(glow);
    const tl = gsap.timeline({ onComplete: resolve });
    tl.to(box, { rotation: 6, duration: 0.08, yoyo: true, repeat: 5, ease: 'none' })
      .set(box, { rotation: 0 })
      .to(lid, { y: -170, x: 40, rotation: 38, opacity: 0, duration: 0.7, ease: 'power2.out' })
      .fromTo(glow, { scale: 0, opacity: 1 }, { scale: 3.2, opacity: 0, duration: 0.9, ease: 'power2.out' }, '<')
      .to(peek, { y: -46, scale: 1.12, duration: 0.45, ease: 'back.out(3)' }, '<0.1')
      .add(() => burst(box, 'stars', 50), '<')
      .to({}, { duration: 0.55 });
  });
}

function floatHearts(root, n = 10) {
  for (let k = 0; k < n; k++) {
    const h = document.createElement('span');
    h.className = 'rise-heart';
    h.textContent = ['💗', '💖', '🤍', '❤️'][k % 4];
    h.setAttribute('aria-hidden', 'true');
    h.style.left = `${8 + Math.random() * 84}%`;
    root.append(h);
    gsap.fromTo(h, { y: 0, opacity: 0, scale: 0.6 }, {
      y: -(innerHeight * (0.55 + Math.random() * 0.35)), opacity: 1, scale: 1 + Math.random() * 0.5,
      x: (Math.random() - 0.5) * 120, duration: 4 + Math.random() * 2.5, delay: 0.8 + k * 0.45, ease: 'sine.out',
      onComplete: () => h.remove(),
    });
    gsap.to(h, { opacity: 0, duration: 0.8, delay: 4 + k * 0.45 });
  }
}

const hop = (el, rot = 0) => gsap.timeline()
  .to(el, { y: -26, rotation: rot, duration: 0.22, ease: 'power2.out' })
  .to(el, { y: 0, rotation: 0, duration: 0.5, ease: 'bounce.out' });

// Extra cartoons of Torin & Angelina: each one shows only once its image exists in src/assets/img.
const EXTRA_CARTOONS = {
  hub: { img: 'us-wave', side: 'center' },
  calls: { img: 'us-calls', side: 'right' },
  gifts: { img: 'us-unbox', side: 'left' },
  lane: [{ img: 'us-auto', side: 'right' }, { img: 'us-booth', side: 'left' }],
};

function addExtraCartoon(id, root, art) {
  const list = [EXTRA_CARTOONS[id]].flat().filter(Boolean);
  list.forEach((cfg) => addOneCartoon(cfg, root, art));
}

function addOneCartoon(cfg, root, art) {
  if (!art?.[cfg.img]) return;
  const im = document.createElement('img');
  im.src = art[cfg.img];
  im.alt = '';
  im.setAttribute('aria-hidden', 'true');
  im.className = `extra-cartoon extra-${cfg.side}`;
  root.append(im);
  if (reduced()) return;
  gsap.fromTo(im, { y: 160, opacity: 0, rotation: cfg.side === 'left' ? -10 : 10 }, { y: 0, opacity: 1, rotation: 0, duration: 0.9, delay: 0.8, ease: 'back.out(1.7)' });
  gsap.to(im, { y: -8, yoyo: true, repeat: -1, duration: 1.7, delay: 1.8, ease: 'sine.inOut' });
  im.style.pointerEvents = 'auto';
  im.addEventListener('click', () => { hop(im); burst(im, 'hearts', 18); });
}

// A soft, lumpy snow splat with drips, drawn as SVG so it looks clean at any size.
function splatSVG() {
  const pts = [];
  const n = 18;
  for (let k = 0; k < n; k++) {
    const a = (Math.PI * 2 * k) / n;
    const r = 58 + (k % 2 ? 14 : -6) + Math.random() * 12;
    pts.push([100 + Math.cos(a) * r, 92 + Math.sin(a) * r * 0.9]);
  }
  let d = `M${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
  for (let k = 0; k < n; k++) {
    const p = pts[k], q = pts[(k + 1) % n];
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  }
  const drips = [[70, 140, 46], [104, 150, 64], [134, 138, 36]]
    .map(([x, y, h], k) => `<g class="drip drip-${k}"><rect x="${x - 7}" y="${y - 20}" width="14" height="${h}" rx="7"/><circle cx="${x}" cy="${y + h - 22}" r="10"/></g>`).join('');
  const chunks = [[22, 40, 9], [180, 52, 7], [30, 150, 6], [176, 140, 10], [100, 8, 6]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<svg viewBox="-10 -10 220 240" aria-hidden="true"><g class="splat-body">${drips}<path d="${d}"/>${chunks}</g>`
    + `<ellipse cx="82" cy="70" rx="26" ry="14" class="splat-shine"/><ellipse cx="118" cy="112" rx="34" ry="16" class="splat-shade"/></svg>`;
}

function playSnowballThrow(root) {
  const mochi = root.querySelector('.hero-sticker');
  root.querySelector('.splat-art')?.remove();
  root.querySelector('.snowball-art')?.remove();
  if (!mochi || reduced()) return;

  const ball = document.createElement('span');
  ball.className = 'throw-ball';
  ball.setAttribute('aria-hidden', 'true');
  const splat = document.createElement('div');
  splat.className = 'snow-splat';
  splat.innerHTML = splatSVG();
  const word = document.createElement('span');
  word.className = 'splat-word';
  word.textContent = 'DUMPEEL!';
  root.append(ball, splat, word);

  const r = mochi.getBoundingClientRect();
  const sx = r.left + r.width * 0.24, sy = r.top + r.height * 0.34;
  // hit point: just above and to the right of Mochi, so he stays visible looking smug
  const cx = Math.min(innerWidth - 120, r.right + Math.min(70, innerWidth * 0.05)), cy = Math.max(150, r.top + r.height * 0.15);
  gsap.set(ball, { left: sx, top: sy, scale: 0.6, opacity: 0 });
  gsap.set([splat, word], { left: cx, top: cy, opacity: 0, scale: 0.2 });

  const chunks = [];
  for (let k = 0; k < 14; k++) {
    const c = document.createElement('span');
    c.className = 'snow-chunk';
    root.append(c);
    chunks.push(c);
  }
  gsap.set(chunks, { left: cx, top: cy, opacity: 0 });

  const tl = gsap.timeline({ delay: 0.8 });
  tl.to(mochi, { rotation: -14, scaleY: 0.92, transformOrigin: '50% 90%', duration: 0.28, ease: 'power2.out' })
    .set(ball, { opacity: 1 })
    .to(mochi, { rotation: 8, scaleY: 1.04, duration: 0.16, ease: 'power3.out' })
    .to(ball, { left: cx, top: cy, scale: 7, rotation: 200, duration: 0.55, ease: 'power2.in' }, '<')
    .to(mochi, { rotation: 0, scaleY: 1, duration: 0.3, ease: 'back.out(2)' })
    // impact
    .set(ball, { opacity: 0 }, '-=0.3')
    .to(splat, { opacity: 1, scale: 1, duration: 0.16, ease: 'back.out(3)' }, '<')
    .to(word, { opacity: 1, scale: 1, rotation: -8, duration: 0.3, ease: 'back.out(3)' }, '<0.05')
    .to(chunks, {
      opacity: 1, duration: 0.6, ease: 'power2.out',
      x: () => (Math.random() - 0.5) * innerWidth * 0.7, y: () => (Math.random() - 0.3) * innerHeight * 0.55,
      scale: () => 0.6 + Math.random(), rotation: () => Math.random() * 360,
    }, '<')
    .to(chunks, { opacity: 0, duration: 0.4 }, '>-0.15')
    .fromTo(root.querySelector('.scene-content'), { x: -12 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.3)' }, '<-0.4')
    .to(word, { opacity: 0, y: -40, duration: 0.4, ease: 'power1.in' }, '+=0.35')
    // drips run, then the whole splat slides down the "glass" and melts away
    .to(splat.querySelectorAll('.drip'), { scaleY: 1.9, transformOrigin: '50% 0%', duration: 1.4, stagger: 0.15, ease: 'power1.in' }, '<')
    .to(splat, { y: innerHeight * 0.35, scaleY: 1.12, opacity: 0, duration: 1.9, ease: 'power1.in' }, '<0.5')
    .to(mochi, { y: -18, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out' }, '<0.2')
    .add(() => { ball.remove(); splat.remove(); word.remove(); chunks.forEach((c) => c.remove()); });
}

// Called after every scene renders.
export function sceneEnter(id, root, { go, art }) {
  addExtraCartoon(id, root, art);
  if (reduced()) return;
  const $ = (s) => root.querySelector(s);

  if (id === 'gate') {
    gsap.to($('.envelope-art'), { y: -10, rotation: -2, yoyo: true, repeat: -1, duration: 1.8, ease: 'sine.inOut' });
  }

  if (id === 'ask') {
    const mochi = $('.hero-sticker');
    const yes = $('[data-go="hub"]');
    const no = $('[data-go="nope"]');
    if (mochi) { mochi.style.pointerEvents = 'auto'; mochi.addEventListener('click', () => { hop(mochi); burst(mochi, 'hearts', 14); }); }
    yes?.addEventListener('click', () => burst(yes, 'hearts', 40), { capture: true });
    const tries = Number(no?.style.getPropertyValue('--no-count')) || 0;
    if (no && tries >= 2) {
      let dodges = 0, lastDodge = 0;
      no.addEventListener('click', (e) => { if (Date.now() - lastDodge < 800) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true });
      const dodge = (e) => {
        if (dodges >= 4) return; // after 4 escapes, let her catch it
        e.preventDefault();
        dodges++;
        lastDodge = Date.now();
        const r = no.getBoundingClientRect();
        const dx = (Math.random() > 0.5 ? 1 : -1) * (90 + Math.random() * 120);
        const dy = (Math.random() - 0.5) * 140;
        const maxX = innerWidth - r.right - 16, minX = -r.left + 16;
        gsap.to(no, { x: `+=${Math.max(minX, Math.min(maxX, dx))}`, y: `+=${dy}`, rotation: (Math.random() - 0.5) * 30, duration: 0.35, ease: 'back.out(2)' });
        const tease = $('.ask-line');
        if (tease) tease.textContent = ['nice try 😝', 'too slow!', 'nope, not today 🙈', 'okay okay… one more try'][dodges - 1];
      };
      no.addEventListener('pointerdown', dodge);
      no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(e); });
    }
  }

  if (id === 'nope') playSnowballThrow(root);

  if (id === 'hub') {
    const items = root.querySelectorAll('.hub-item');
    gsap.from(items, { scale: 0.6, rotation: (i) => [-10, 6, -6][i % 3], opacity: 0, duration: 0.7, stagger: 0.14, ease: 'back.out(1.8)', delay: 0.25, clearProps: 'transform,opacity' });
    const snow = $('.corner-left'), ginger = $('.corner-right');
    [snow, ginger].forEach((el) => { if (el) el.style.pointerEvents = 'auto'; });
    snow?.addEventListener('click', () => { hop(snow); burst(snow, 'snow', 18); });
    ginger?.addEventListener('click', () => gsap.fromTo(ginger, { rotation: 0 }, { rotation: 360, duration: 0.8, ease: 'back.inOut(1.6)' }));
    const phone = $('.hub-item[data-go="calls"] .hub-art');
    if (phone && !$('.hub-item[data-go="calls"] .opened-star')) {
      gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 1.6 }).to(phone, { rotation: 6, duration: 0.06, repeat: 9, yoyo: true, ease: 'none' }).set(phone, { rotation: 0 });
    }
  }

  if (id === 'card') {
    const letters = root.querySelectorAll('.bounce-letter');
    gsap.from(letters, { y: -60, opacity: 0, rotation: () => (Math.random() - 0.5) * 40, duration: 0.7, stagger: 0.05, ease: 'bounce.out' });
    const pip = $('.pip-art');
    pip?.addEventListener('click', () => hop(pip, -6));
  }

  if (id === 'calls') {
    const frame = $('.phone-frame');
    gsap.fromTo(frame, { rotation: -3 }, { rotation: 3, duration: 0.07, repeat: 11, yoyo: true, ease: 'none', delay: 0.4, clearProps: 'rotation' });
  }

  if (id === 'gifts') {
    root.querySelectorAll('.peek-art').forEach((p, k) => gsap.to(p, { y: -14, yoyo: true, repeat: -1, duration: 1.3 + k * 0.4, ease: 'sine.inOut', delay: k * 0.5 }));
  }

  if (id.startsWith('polaroid')) {
    const pol = $('.polaroid');
    if (pol) {
      gsap.killTweensOf(pol);
      gsap.timeline({ delay: 0.15 })
        .fromTo(pol, { y: -120, rotation: -14, scale: 1.15, opacity: 0 }, { y: 0, rotation: -2, scale: 1, opacity: 1, duration: 0.75, ease: 'power3.in' })
        .to(pol, { scale: 1.035, duration: 0.08, yoyo: true, repeat: 1 })
        .from(pol.querySelectorAll('.tape'), { scaleX: 0, opacity: 0, duration: 0.3, stagger: 0.12, ease: 'back.out(2)' });
    }
    root.querySelectorAll('.ornament').forEach((o, k) => gsap.to(o, { rotation: 9, transformOrigin: '50% 0%', yoyo: true, repeat: -1, duration: 1.4 + k * 0.3, ease: 'sine.inOut' }));
  }

  if (id === 'lane') {
    gsap.from(root.querySelectorAll('.lane-photo'), { y: -60, rotation: () => (Math.random() - 0.5) * 20, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'back.out(1.6)', delay: 0.3, clearProps: 'transform,opacity' });
  }

  if (id === 'booth') {
    const flash = document.createElement('div');
    flash.className = 'camera-flash';
    root.append(flash);
    gsap.timeline({ delay: 0.4 })
      .fromTo(flash, { opacity: 0 }, { opacity: 0.95, duration: 0.08 })
      .to(flash, { opacity: 0, duration: 0.6, onComplete: () => flash.remove() })
      .from(root.querySelectorAll('.strip-photo'), { y: -140, opacity: 0, duration: 0.9, stagger: 0.35, ease: 'power2.out' }, '-=0.3');
  }

  if (id === 'finale') {
    const couple = $('.couple-art');
    const mascots = root.querySelectorAll('.finale-mascot');
    gsap.from(couple, { x: 260, rotation: 12, opacity: 0, duration: 1, delay: 0.4, ease: 'back.out(1.4)' });
    gsap.from(mascots, { y: 140, opacity: 0, duration: 0.8, stagger: 0.2, delay: 0.9, ease: 'back.out(1.8)' });
    mascots.forEach((m, k) => gsap.to(m, { y: -12, yoyo: true, repeat: -1, duration: 0.5 + k * 0.15, delay: 2 + k * 0.3, ease: 'sine.inOut' }));
    gsap.to($('.heart'), { scale: 1.25, yoyo: true, repeat: -1, duration: 0.45, ease: 'sine.inOut' });
    floatHearts(root, 12);
    setTimeout(() => burst(null, 'snow', 70), 1800);
  }
}

// Tiny sparkles wherever she taps.
export function initTapSparkles() {
  document.addEventListener('pointerdown', (e) => {
    if (reduced()) return;
    for (let k = 0; k < 6; k++) {
      const s = document.createElement('span');
      s.className = 'tap-spark';
      s.textContent = ['✦', '❄', '♥'][k % 3];
      s.setAttribute('aria-hidden', 'true');
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      document.body.append(s);
      const a = (Math.PI * 2 * k) / 6 + Math.random() * 0.5;
      gsap.to(s, { x: Math.cos(a) * (28 + Math.random() * 22), y: Math.sin(a) * (28 + Math.random() * 22), opacity: 0, scale: 0.4, rotation: 90, duration: 0.7, ease: 'power2.out', onComplete: () => s.remove() });
    }
  }, { passive: true });
}
