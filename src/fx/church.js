// "Today, at church": a gentle apology page right before the finale.
// Lines appear one by one; the empty picture frame "develops" the video-call screenshots,
// then her photo and his photo slide into one frame together. Soft background music loops quietly.
import { gsap } from 'gsap';
import { burst } from './motion.js';
import { floatEmoji } from './letter.js';
import { bgmEnabled, toggleBgm } from './bgm.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

async function hasAudio(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok && /audio|mpeg|octet-stream/.test(r.headers.get('content-type') || '');
  } catch { return false; }
}

const cartoon = (art, name, emoji, cls) => {
  if (art[name]) { const im = mk('img', cls); im.src = art[name]; im.alt = ''; return im; }
  return mk('span', `${cls} story-badge`, emoji);
};

export function renderChurch({ root, content, c, art, base, photoUrl }) {
  const ch = c.church;
  if (!ch) return;

  // decor: warm bokeh + two candles
  root.append(mk('div', 'church-bokeh'));
  ['left', 'right'].forEach((side) => {
    const cd = mk('div', `church-candle church-candle-${side}`);
    cd.append(mk('span', 'church-wax'), mk('span', 'church-flame'));
    root.append(cd);
  });

  const pill = mk('button', 'lyric-now church-now');
  pill.type = 'button';
  const picon = mk('span', 'lyric-icon', '♫');
  const plabel = mk('span', 'lyric-label', ch.song?.title || 'music');
  pill.append(picon, plabel);
  pill.disabled = true;

  const line = mk('p', 'church-line');
  line.setAttribute('aria-live', 'polite');
  const stage = mk('div', 'church-stage');

  // the picture frame (empty at first)
  const frame = mk('figure', 'church-frame');
  const photo = mk('div', 'church-photo');
  const empty = mk('span', 'church-empty', 'our picture');
  photo.append(empty);
  const slides = (ch.slides || []).map((id) => {
    const im = mk('img', 'church-slide');
    im.src = photoUrl(id);
    im.alt = 'Angelina on a video call this morning';
    photo.append(im);
    return im;
  });
  frame.append(photo);

  // the two photos merged into one frame
  const pair = mk('figure', 'church-pair');
  const [herId, himId] = ch.together || [];
  const half = (id, side, alt) => { const h = mk('div', `church-half church-half-${side}`); const im = mk('img'); im.src = photoUrl(id); im.alt = alt; h.append(im); return h; };
  const herHalf = half(herId, 'left', 'Angelina at church today');
  const himHalf = half(himId, 'right', 'Torin today');
  const heart = mk('span', 'church-heart', '💛');
  const tapeL = mk('span', 'church-tape church-tape-l'), tapeR = mk('span', 'church-tape church-tape-r');
  pair.append(herHalf, himHalf, heart, tapeL, tapeR);

  // cartoons: him walking ahead, her following with her request
  const walkers = mk('div', 'church-walkers');
  const him = mk('div', 'church-walker church-walker-him');
  him.append(cartoon(art, 'torin-innocent', '😇', 'church-walker-art'));
  const her = mk('div', 'church-walker church-walker-her');
  const ask = mk('div', 'bubble bubble-her mood-love church-ask', ch.askBubble || 'one pic pls 📸');
  her.append(ask, cartoon(art, 'her-happy', '🥰', 'church-walker-art'));
  walkers.append(her, him);
  const sorry = mk('div', 'church-sorry');
  sorry.append(cartoon(art, 'torin-sorry', '🥺', 'church-sorry-art'));

  stage.append(frame, pair, walkers, sorry);
  const next = mk('button', 'pill red church-next', 'last one, promise →');
  next.type = 'button';
  next.dataset.go = 'finale';
  next.hidden = true;
  content.append(pill, line, stage, next);

  // the site-wide Love Story gets a little louder on this page; the pill toggles it
  dispatchEvent(new Event('bgm:boost'));
  const setPill = () => { const on = bgmEnabled(); pill.classList.toggle('playing', on); picon.textContent = on ? '❚❚' : '▶'; };
  pill.disabled = false;
  setPill();
  pill.addEventListener('click', () => {
    toggleBgm();
    setPill();
    document.querySelectorAll('.sound-button').forEach((b) => { b.textContent = bgmEnabled() ? '♫ music on' : '♫ music off'; });
  });
  let tl = null;
  const watch = setInterval(() => {
    if (stage.isConnected) return;
    clearInterval(watch);
    tl?.kill();
    dispatchEvent(new Event('bgm:normal'));
  }, 400);

  const lines = ch.lines || [];
  const finalState = () => {
    line.textContent = lines.at(-1)?.text || '';
    line.classList.add('big');
    frame.style.display = 'none';
    gsap.set(pair, { opacity: 1, display: 'flex' });
    requestAnimationFrame(() => { heart.style.left = `${herHalf.offsetLeft + herHalf.offsetWidth}px`; });
    walkers.style.display = 'none';
    sorry.style.display = 'none';
    next.hidden = false;
  };
  if (reduced()) { finalState(); return; }

  gsap.set(frame, { opacity: 0, y: -60, rotation: -6 });
  gsap.set(slides, { opacity: 0 });
  gsap.set(pair, { opacity: 0, display: 'none' });
  gsap.set([herHalf], { xPercent: -120, opacity: 0 });
  gsap.set([himHalf], { xPercent: 120, opacity: 0 });
  gsap.set(heart, { scale: 0 });
  gsap.set([tapeL, tapeR], { scaleX: 0 });
  gsap.set([him, her], { opacity: 0 });
  gsap.set(sorry, { opacity: 0, scale: 0.4, y: 30 });

  const showLine = (l) => {
    const t = gsap.timeline();
    t.to(line, { opacity: 0, y: -8, duration: 0.35, ease: 'power1.in' })
      .add(() => { line.textContent = l.text; line.classList.toggle('big', !!l.big); })
      .fromTo(line, { opacity: 0, y: 10, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'power3.out' });
    return t;
  };

  tl = gsap.timeline({ delay: 0.3 });
  lines.forEach((l) => tl.add(showLine(l), Math.max(0, l.at - 0.35)));
  const L = (k) => lines[k]?.at ?? 0;

  // 2: the empty frame drops in
  tl.to(frame, { opacity: 1, y: 0, rotation: -2, duration: 0.9, ease: 'back.out(1.6)' }, L(1) + 0.2)
    .fromTo(empty, { opacity: 0 }, { opacity: 1, duration: 0.6 }, L(1) + 0.8);

  // 3: he walks across, she follows right behind asking for the picture
  const walkDur = 5;
  tl.set([him, her], { opacity: 1 }, L(2))
    .fromTo(him, { left: '-12%' }, { left: '112%', duration: walkDur, ease: 'none' }, L(2))
    .fromTo(her, { left: '-34%' }, { left: '92%', duration: walkDur, ease: 'none' }, L(2))
    .to([him.firstChild, her.lastChild], { y: -14, duration: 0.18, yoyo: true, repeat: Math.floor(walkDur / 0.36), ease: 'power1.out' }, L(2))
    .fromTo(ask, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, L(2) + 0.6)
    .to(ask, { x: 4, duration: 0.08, yoyo: true, repeat: 5 }, L(2) + 2.2)
    .set([him, her], { opacity: 0 }, L(2) + walkDur);

  // 4: the frame stays empty, a little heartbreak
  tl.add(() => floatEmoji(frame, '💔', 'top'), L(3) + 0.6)
    .to(frame, { filter: 'grayscale(.7) brightness(.85)', duration: 0.8 }, L(3) + 0.4);

  // 5: sorry, with flowers
  tl.to(sorry, { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(2)' }, L(4) + 0.2)
    .add(() => burst(sorry, 'hearts', 16), L(4) + 0.8)
    .to(sorry, { rotation: -4, duration: 0.4, yoyo: true, repeat: 5, ease: 'sine.inOut' }, L(4) + 1)
    .to(sorry, { opacity: 0, x: 60, duration: 0.5, ease: 'power2.in' }, L(5) - 0.2);

  // 6: the frame develops her video-call screenshots, one after another
  tl.to(frame, { filter: 'grayscale(0) brightness(1)', duration: 0.6 }, L(5))
    .to(empty, { opacity: 0, duration: 0.4 }, L(5));
  const s0 = ch.slidesAt ?? L(5) + 0.9, every = ch.slideEvery ?? 2.5;
  slides.forEach((im, k) => {
    const t = s0 + k * every;
    tl.fromTo(im, { opacity: 0, scale: 1.08, filter: 'blur(14px) brightness(.25) sepia(.7)' },
      { opacity: 1, scale: 1, filter: 'blur(0px) brightness(1) sepia(0)', duration: 1.4, ease: 'power2.out' }, t)
      .add(() => burst(frame, 'stars', 10), t + 1.1);
    if (k > 0) tl.to(slides[k - 1], { opacity: 0, duration: 0.6 }, t + 0.4);
  });

  // 7: her photo and his photo slide into one frame, a heart in the middle
  const tAt = ch.togetherAt ?? L(6) - 0.8;
  tl.to(frame, { opacity: 0, scale: 0.85, duration: 0.5, ease: 'power2.in' }, tAt)
    .set(frame, { display: 'none' }, tAt + 0.5)
    .set(pair, { display: 'flex', opacity: 1 }, tAt + 0.5)
    .to(herHalf, { xPercent: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, tAt + 0.5)
    .to(himHalf, { xPercent: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, tAt + 0.5)
    .add(() => { heart.style.left = `${herHalf.offsetLeft + herHalf.offsetWidth}px`; }, tAt + 0.55)
    .to(heart, { scale: 1, duration: 0.6, ease: 'back.out(3)' }, tAt + 1.3)
    .add(() => burst(heart, 'hearts', 40), tAt + 1.4)
    .to([tapeL, tapeR], { scaleX: 1, duration: 0.35, stagger: 0.15, ease: 'back.out(2)' }, tAt + 1.6)
    .to(heart, { scale: 1.2, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }, tAt + 2.2);

  // 8: Merry Christmas, then the way to the finale
  tl.add(() => { burst(line, 'snow', 70); burst(line, 'stars', 40); }, L(7) + 0.4)
    .add(() => { next.hidden = false; gsap.from(next, { y: 20, opacity: 0, duration: 0.5, ease: 'back.out(2)' }); }, ch.buttonAt ?? L(7) + 3);

}
