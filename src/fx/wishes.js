// "Christmas wishes" parcel: 1) make a wish  2) decorate our tree  3) Christmas coupons
import { gsap } from 'gsap';
import { burst } from './motion.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

/* ---------- 1) Make a wish ---------- */

// Listens to the mic and calls onBlow when it hears a sustained puff of air.
async function listenForBlow(root, onBlow) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new AudioContext();
  const an = ctx.createAnalyser();
  an.fftSize = 512;
  ctx.createMediaStreamSource(stream).connect(an);
  const data = new Uint8Array(an.fftSize);
  let loud = 0, stopped = false;
  const stop = () => { if (stopped) return; stopped = true; stream.getTracks().forEach((t) => t.stop()); ctx.close().catch(() => {}); };
  const tick = () => {
    if (stopped) return;
    if (!root.isConnected) { stop(); return; }
    an.getByteTimeDomainData(data);
    let sum = 0;
    for (const v of data) { const d = (v - 128) / 128; sum += d * d; }
    const rms = Math.sqrt(sum / data.length);
    loud = rms > 0.12 ? loud + 1 : Math.max(0, loud - 1);
    if (loud > 6) { stop(); onBlow(); return; }
    requestAnimationFrame(tick);
  };
  tick();
  return stop;
}

function smoke(at) {
  const r = at.getBoundingClientRect();
  for (let k = 0; k < 6; k++) {
    const s = mk('span', 'smoke-puff');
    s.style.left = `${r.left + r.width / 2}px`;
    s.style.top = `${r.top + r.height * 0.3}px`;
    document.body.append(s);
    gsap.fromTo(s, { scale: 0.3, opacity: 0.7, x: 0, y: 0 }, {
      scale: 1.8 + Math.random(), opacity: 0, x: (Math.random() - 0.5) * 40, y: -90 - Math.random() * 60,
      duration: 1.6 + Math.random() * 0.6, delay: k * 0.08, ease: 'power1.out', onComplete: () => s.remove(),
    });
  }
}

export function renderWish({ root, content, makeSticker, c, sound }) {
  const sub = mk('p', 'hand wish-sub', 'Close your eyes, make a wish… and blow out the candle 🕯️');
  const pipWrap = mk('div', 'pip-wrap');
  pipWrap.append(makeSticker('pip-cake', 'pip-art'));
  const flame = mk('button', 'flame');
  flame.type = 'button';
  flame.setAttribute('aria-label', 'Blow out the candle');
  pipWrap.append(flame);

  const bottom = mk('div', 'wish-bottom');
  const controls = mk('div', 'wish-controls');
  const tapHint = mk('p', 'wish-hint', 'tap the flame');
  const micBtn = mk('button', 'pill wish-mic', '🎤 or blow into your mic');
  micBtn.type = 'button';
  controls.append(tapHint);
  if (navigator.mediaDevices?.getUserMedia && window.isSecureContext) controls.append(micBtn);

  const stars = mk('div', 'wish-stars');
  stars.hidden = true;
  const note = mk('p', 'wish-note');
  note.hidden = true;
  const next = mk('button', 'pill red wish-next', 'Next: let’s decorate our tree 🎄');
  next.type = 'button';
  next.dataset.go = 'tree';
  next.hidden = true;
  bottom.append(controls, stars, note, next);
  content.append(sub, pipWrap, bottom);

  let blown = false, stopMic = null;
  const wishes = c.cardWishes || [];
  const seen = new Set();

  const blow = () => {
    if (blown) return;
    blown = true;
    stopMic?.();
    flame.classList.add('out');
    flame.disabled = true;
    smoke(flame);
    sound?.(260, 0.2);
    sub.textContent = 'Your wish is on its way ✨';
    gsap.fromTo(sub, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
    burst(pipWrap, 'stars', 60);
    gsap.to(controls, { opacity: 0, y: 10, duration: 0.3, onComplete: () => { controls.hidden = true; showStars(); } });
  };

  const showStars = () => {
    stars.hidden = false;
    note.hidden = false;
    note.textContent = 'These stars are my wishes for you. Tap them ⭐';
    const from = pipWrap.getBoundingClientRect();
    wishes.forEach((w, k) => {
      const s = mk('button', 'wish-star');
      s.type = 'button';
      s.setAttribute('aria-label', `Wish ${k + 1}`);
      s.append(mk('span', 'wish-star-shape'));
      stars.append(s);
      s.addEventListener('click', () => {
        seen.add(k);
        s.classList.add('seen');
        stars.querySelectorAll('.wish-star').forEach((o) => o.classList.toggle('active', o === s));
        note.textContent = w;
        gsap.fromTo(note, { y: 10, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)' });
        gsap.fromTo(s, { scale: 1.5, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' });
        burst(s, 'stars', 16);
        if (seen.size === wishes.length && next.hidden) {
          next.hidden = false;
          gsap.from(next, { y: 20, opacity: 0, duration: 0.5, delay: 0.6, ease: 'back.out(2)' });
        }
      });
    });
    if (reduced()) return;
    stars.querySelectorAll('.wish-star').forEach((s, k) => {
      const r = s.getBoundingClientRect();
      gsap.from(s, {
        x: from.left + from.width / 2 - (r.left + r.width / 2), y: from.top + from.height * 0.4 - (r.top + r.height / 2),
        scale: 0.2, rotation: -180, opacity: 0, duration: 0.9, delay: 0.1 + k * 0.12, ease: 'back.out(1.4)',
      });
    });
  };

  flame.addEventListener('click', blow);
  micBtn.addEventListener('click', async () => {
    micBtn.disabled = true;
    micBtn.textContent = 'listening… blow now! 🌬️';
    try { stopMic = await listenForBlow(root, blow); }
    catch { micBtn.textContent = 'mic not available, just tap the flame'; }
  });
}

/* ---------- 2) Decorate our tree ---------- */

const TREE_SVG = `<svg class="tree-svg" viewBox="0 0 300 380" aria-hidden="true">
  <defs>
    <linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#2a6146"/><stop offset=".55" stop-color="#3f8a63"/><stop offset="1" stop-color="#2a6146"/></linearGradient>
    <radialGradient id="sg"><stop offset="0" stop-color="#fff6c4"/><stop offset=".6" stop-color="#f5c542"/><stop offset="1" stop-color="#d99a1e"/></radialGradient>
  </defs>
  <rect x="138" y="300" width="24" height="34" rx="4" fill="#7a4b2a"/>
  <path d="M104 330 h92 l-9 42 h-74 z" fill="#c8372b"/><rect x="100" y="326" width="100" height="12" rx="5" fill="#e9b949"/>
  <path d="M150 168 C 120 210, 82 262, 46 300 Q 150 322 254 300 C 218 262, 180 210, 150 168 Z" fill="url(#tg)"/>
  <path d="M150 108 C 126 146, 98 186, 70 222 Q 150 242 230 222 C 202 186, 174 146, 150 108 Z" fill="url(#tg)"/>
  <path d="M150 52 C 134 82, 116 112, 96 140 Q 150 156 204 140 C 184 112, 166 82, 150 52 Z" fill="url(#tg)"/>
  <path d="M60 296 Q 150 314 240 296 M84 220 Q 150 236 216 220 M106 139 Q 150 151 194 139" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>
  <path class="tree-garland" d="M104 128 Q 150 150 188 120 M84 200 Q 150 232 210 192 M64 278 Q 150 314 236 270" stroke="#e9b949" stroke-width="2.5" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>
  <g class="tree-bulbs">${[[118, 136], [150, 143], [176, 130], [98, 208], [130, 222], [168, 222], [200, 200], [80, 284], [118, 300], [160, 303], [204, 292], [228, 274]]
    .map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="4.5" class="bulb b${k % 3}"/>`).join('')}</g>
  <path class="tree-star" d="M150 14 l9.4 19 21 3 -15.2 14.8 3.6 20.9 -18.8-9.9 -18.8 9.9 3.6-20.9 -15.2-14.8 21-3 z"/>
</svg>`;

// ornament slots on the tree, as % of the tree box
const SLOTS = [[50, 27], [37, 45], [63, 47], [28, 66], [52, 62], [72, 69], [41, 76]];

export function renderTree({ root, content, makeSticker, art, c }) {
  content.append(mk('p', 'hand tree-sub', 'Hang the ornaments on our tree. Each one is a memory 🤍'));
  const stage = mk('div', 'tree-stage');
  const wrap = mk('div', 'tree-wrap');
  wrap.innerHTML = TREE_SVG;
  stage.append(wrap);
  const couple = art['couple-xmas'] ? makeSticker('couple-xmas', 'tree-couple') : null;
  if (couple) { couple.hidden = true; stage.append(couple); }
  const note = mk('p', 'tree-note', 'tap an ornament 👇');
  const tray = mk('div', 'ornament-tray');
  const notes = c.treeNotes || [];
  const next = mk('button', 'pill red tree-next', 'One more gift… 🎟️');
  next.type = 'button';
  next.dataset.go = 'coupons';
  next.hidden = true;
  content.append(stage, note, tray, next);

  let placed = 0;
  notes.forEach((text, k) => {
    const b = mk('button', 'ornament-pick');
    b.type = 'button';
    b.setAttribute('aria-label', `Hang ornament ${k + 1}`);
    b.append(makeSticker(`ornament-${(k % 3) + 1}`, 'ornament-img'));
    tray.append(b);
    b.addEventListener('click', () => {
      if (b.disabled) return;
      b.disabled = true;
      const slot = SLOTS[placed % SLOTS.length];
      placed++;
      const orn = makeSticker(`ornament-${(k % 3) + 1}`, 'tree-ornament');
      orn.style.left = `${slot[0]}%`;
      orn.style.top = `${slot[1]}%`;
      wrap.append(orn);
      const a = b.getBoundingClientRect(), t = orn.getBoundingClientRect();
      gsap.to(b, { scale: 0, opacity: 0, duration: 0.25 });
      if (!reduced()) {
        gsap.from(orn, { x: a.left + a.width / 2 - (t.left + t.width / 2), y: a.top + a.height / 2 - (t.top + t.height / 2), scale: 1.4, rotation: -40, duration: 0.8, ease: 'power2.inOut' });
        gsap.to(orn, { rotation: 8, transformOrigin: '50% 0%', yoyo: true, repeat: -1, duration: 1.3 + Math.random() * 0.6, ease: 'sine.inOut', delay: 0.8 });
      }
      note.textContent = text;
      gsap.fromTo(note, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)' });
      if (placed === notes.length) finishTree();
    });
  });

  const finishTree = () => {
    setTimeout(() => {
      wrap.classList.add('lit');
      const star = wrap.querySelector('.tree-star');
      gsap.fromTo(star, { scale: 0.6, transformOrigin: '50% 50%' }, { scale: 1.25, duration: 0.5, ease: 'back.out(3)', yoyo: true, repeat: 1 });
      burst(star, 'stars', 70);
      note.textContent = 'Merry Christmas, Angel 🎄';
      gsap.fromTo(note, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' });
      tray.hidden = true;
      if (couple) {
        couple.hidden = false;
        if (!reduced()) gsap.from(couple, { x: 120, opacity: 0, rotation: 10, duration: 0.9, ease: 'back.out(1.6)' });
      }
      next.hidden = false;
      if (!reduced()) gsap.from(next, { y: 20, opacity: 0, duration: 0.5, delay: 0.9, ease: 'back.out(2)' });
    }, 900);
  };
}

/* ---------- 3) Christmas coupons ---------- */

export function renderCoupons({ content, c }) {
  content.append(mk('p', 'hand coupon-sub', 'Tap one to claim it. Screenshot it and redeem it any time. No expiry 😌'));
  const book = mk('div', 'coupon-book');
  (c.coupons || []).forEach((cp, k) => {
    const t = mk('button', `coupon coupon-${k % 4}`);
    t.type = 'button';
    const stub = mk('span', 'coupon-stub', cp.emoji);
    const body = mk('span', 'coupon-body');
    body.append(mk('span', 'coupon-title', cp.title), mk('span', 'coupon-note', cp.note), mk('span', 'coupon-fine', `valid forever, signed ${c.senderName}`));
    const stamp = mk('span', 'coupon-stamp', 'CLAIMED 💌');
    const inner = mk('span', 'coupon-inner');
    inner.append(stub, body);
    t.append(inner, stamp);
    book.append(t);
    t.addEventListener('click', () => {
      if (t.classList.contains('claimed')) return;
      t.classList.add('claimed');
      if (reduced()) return;
      gsap.timeline()
        .to(t, { rotation: -3, x: 6, duration: 0.08, yoyo: true, repeat: 3 })
        .fromTo(stamp, { scale: 3, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -12, duration: 0.35, ease: 'back.out(2.5)' }, '-=0.1')
        .add(() => burst(t, 'hearts', 22), '<');
    });
  });
  const back = mk('button', 'pill red coupon-done', 'Back to your parcel 🎁');
  back.type = 'button';
  back.dataset.go = 'hub';
  content.append(book, back);
  if (!reduced()) gsap.from(book.children, { y: 40, opacity: 0, rotation: () => (Math.random() - 0.5) * 10, duration: 0.6, stagger: 0.09, delay: 0.3, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
}
