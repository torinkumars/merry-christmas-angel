// Slow, word-by-word "living letter": special words animate and float an emoji,
// and cartoon cameos pop in beside the paper at key lines.
import { gsap } from 'gsap';
import { burst } from './motion.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Word effects: matched against each word (lowercase, punctuation stripped).
// Emoji are limited to ones that render on Windows 10, Android and iOS.
// `skipNext`: don't apply when the NEXT word matches (e.g. "stay tuned" is not "stay with you").
const WORD_FX = [
  // last year → today
  { re: /^broken$/, emoji: '💔', cls: 'fx-broken' },
  { re: /^happy$/, emoji: '😊', cls: 'fx-glow' },
  { re: /^reasons$/, emoji: '💛', cls: 'fx-glow' },
  // the past, the hurt, and her staying
  { re: /^past$/, emoji: '🌧️', cls: 'fx-soft' },
  { re: /^hurt$/, emoji: '🥺', cls: 'fx-soft' },
  { re: /^pushed$/, emoji: '🙈' },
  { re: /^ignored$/, emoji: '😶' },
  { re: /^stayed$/, emoji: '💞', cls: 'fx-marker' },
  { re: /^stay$/, emoji: '🤍', cls: 'fx-marker', skipNext: /^tuned$/ },
  // time flew, she made it good
  { re: /^passed$/, emoji: '⏳' },
  { re: /^good$/, emoji: '✨', cls: 'fx-glow' },
  { re: /^thank$/, emoji: '🙏' },
  // the angel jokes
  { re: /^angels?$/, emoji: '👼', cls: 'fx-halo' },
  { re: /^wings$/, emoji: '🕊️' },
  { re: /^swings$/, emoji: '🎢', cls: 'fx-swing' },
  { re: /^sweet$/, emoji: '🍬' },
  { re: /^vanilla$/, emoji: '🍦' },
  { re: /^halo{3,}$/, emoji: '📢', cls: 'fx-shout' },
  { re: /^noise$/, emoji: '🔊', cls: 'fx-shake' },
  { re: /^hearts$/, emoji: '💖' },
  { re: /^puris$/, emoji: '😋' },
  { re: /^chaat$/, emoji: '🥣' },
  // her
  { re: /^kutty$/, emoji: '💇‍♀️' },
  { re: /^eyes$/, emoji: '👀' },
  { re: /^bag$/, emoji: '🎒' },
  { re: /^hot$/, emoji: '🔥', cls: 'fx-hot' },
  { re: /^happily$/, emoji: '🥰' },
  // present / future
  { re: /^future$/, emoji: '🔮' },
  { re: /^present$/, emoji: '🎁', cls: 'fx-glow' },
  { re: /^unwrap$/, emoji: '🎀' },
  { re: /^kajuu$/, emoji: '🙈' },
  // thank you + goodbye
  { re: /^staying$/, emoji: '💞', cls: 'fx-marker' },
  { re: /^understanding$/, emoji: '🤗' },
  { re: /^words$/, emoji: '💬' },
  { re: /^tuned$/, emoji: '📻' },
  { re: /^christmas$/, emoji: '🎄', cls: 'fx-glow' },
  { re: /^family$/, emoji: '🏡' },
];
const findFx = (key, nextKey = '') => WORD_FX.find((f) => f.re.test(key) && !(f.skipNext && f.skipNext.test(nextKey)));

// Cartoon cameos: matched against the last few words, each plays once.
// `img` is an art name in src/assets/img; if that file doesn't exist yet,
// a round emoji badge shows instead, so the letter works before the art arrives.
const CAMEOS = [
  { phrase: /hurt you/, img: 'torin-sorry', fallback: '🥺', side: 'left' },
  { phrase: /somehow you stayed/, img: 'us-stay', fallback: '💞', side: 'right' },
  { phrase: /mood swings/, img: 'her-moodswing', fallback: '🎢', side: 'left' },
  { phrase: /halo{3,}/, img: 'her-halo', fallback: '📢', side: 'right' },
  { phrase: /with chaat/, img: 'her-chaat', fallback: '😋', side: 'left' },
  { phrase: /kutty hair/, img: 'angel-her', fallback: '👼', side: 'right', stay: true },
  { phrase: /unwrap you/, img: 'her-gift', fallback: '🎁', side: 'left' },
  { phrase: /your family/, img: 'couple-xmas', fallback: '🎄', side: 'left', stay: true },
];

const PACE = { word: 175, comma: 280, stop: 650, line: 520, para: 1050, fx: 380, cameo: 900, greet: 420 };

function buildLetter(container, greeting, body) {
  container.replaceChildren();
  const words = [];
  const paras = [greeting, ...body.split(/\n{2,}/)];
  paras.forEach((para, pi) => {
    const p = document.createElement('p');
    p.className = pi === 0 ? 'letter-greet' : 'letter-para';
    para.split('\n').forEach((line, li, lines) => {
      line.split(/\s+/).filter(Boolean).forEach((w) => {
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = w;
        p.append(s, ' ');
        words.push({ el: s, raw: w, key: norm(w), greet: pi === 0, endLine: false, endPara: false });
      });
      if (li < lines.length - 1) { p.append(document.createElement('br')); if (words.length) words.at(-1).endLine = true; }
    });
    if (words.length) words.at(-1).endPara = true;
    container.append(p);
  });
  return words;
}

export function floatEmoji(word, emoji, side = 'top') {
  const r = word.getBoundingClientRect();
  const e = document.createElement('span');
  e.className = side === 'right' ? 'float-emoji big' : 'float-emoji';
  e.textContent = emoji;
  e.setAttribute('aria-hidden', 'true');
  e.style.left = `${side === 'right' ? Math.min(r.right + 46, innerWidth - 30) : r.left + r.width / 2}px`;
  e.style.top = `${side === 'right' ? r.top + r.height * 0.75 : r.top}px`;
  document.body.append(e);
  gsap.timeline({ onComplete: () => e.remove() })
    .fromTo(e, { scale: 0, y: 0, rotation: -20, opacity: 1 }, { scale: 1.3, y: -34, rotation: 8, duration: 0.45, ease: 'back.out(2.2)' })
    .to(e, { scale: 1, rotation: 0, duration: 0.25 })
    .to(e, { y: -78, opacity: 0, duration: 1.1, ease: 'power1.in' }, '+=0.75');
}

function showCameo(stage, cameo, art) {
  const holder = document.createElement('div');
  holder.className = `cameo cameo-${cameo.side}${cameo.stay ? ' cameo-stay' : ''}`;
  holder.setAttribute('aria-hidden', 'true');
  if (art[cameo.img]) {
    const im = document.createElement('img');
    im.src = art[cameo.img];
    im.alt = '';
    im.className = 'cameo-art';
    holder.append(im);
  } else {
    const badge = document.createElement('span');
    badge.className = 'cameo-badge';
    badge.textContent = cameo.fallback;
    holder.append(badge);
  }
  stage.append(holder);
  const dir = cameo.side === 'left' ? -1 : 1;
  const tl = gsap.timeline();
  tl.fromTo(holder, { x: 120 * dir, y: 40, rotation: 18 * dir, scale: 0.4, opacity: 0 },
    { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.8)' })
    .to(holder, { rotation: -4 * dir, yoyo: true, repeat: 3, duration: 0.35, ease: 'sine.inOut' });
  if (!cameo.stay) {
    tl.to(holder, { x: 140 * dir, rotation: 20 * dir, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: () => holder.remove() }, '+=2.6');
  } else {
    tl.to(holder, { y: -8, yoyo: true, repeat: -1, duration: 1.6, ease: 'sine.inOut' });
  }
}

// Two hand-drawn scribble shapes (pen crossing a word out), alternated.
const SCRIBBLES = [
  'M2 17 C 12 5, 20 27, 31 13 S 49 25, 60 11 S 80 26, 98 12',
  'M3 9 L 97 21 M 4 21 C 30 15, 60 19, 96 8',
];

function makeScribble(k) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 30');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'gi-scribble');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', SCRIBBLES[k % SCRIBBLES.length]);
  path.setAttribute('pathLength', '1');
  svg.append(path);
  return { svg, path };
}

// "Hi" stays; each nickname pops in, gets scribbled out and falls away; the final name glows and stays.
function playGreetingIntro(paper, c) {
  const seq = c.greetingSequence || [];
  const stage = document.createElement('div');
  stage.className = 'greet-intro';
  stage.setAttribute('aria-hidden', 'true');
  const hi = document.createElement('span');
  hi.className = 'gi-hi';
  hi.textContent = c.greetingHello || 'Hi';
  const slot = document.createElement('span');
  slot.className = 'gi-slot';
  stage.append(hi, slot);

  const words = seq.map((item, k) => {
    const w = document.createElement('span');
    w.className = 'gi-word';
    w.textContent = item.word;
    const { svg, path } = makeScribble(k);
    w.append(svg);
    slot.append(w);
    return { el: w, path, emoji: item.emoji };
  });
  const fin = document.createElement('span');
  fin.className = 'gi-final';
  fin.textContent = c.greetingFinal || 'Angel';
  slot.append(fin);
  paper.append(stage);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const tl = gsap.timeline();
  tl.fromTo(hi, { opacity: 0, scale: 0.3, rotation: -14 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.7, ease: 'back.out(2)' }, 0.3);
  words.forEach((w, k) => {
    tl.fromTo(w.el, { opacity: 0, scale: 0.4, y: 26, rotation: rnd(-14, 14) },
      { opacity: 1, scale: 1, y: 0, rotation: rnd(-5, 5), duration: 0.42, ease: 'back.out(2.2)' }, k === 0 ? '+=0.35' : '+=0.05')
      .call(() => floatEmoji(w.el, w.emoji, 'right'))
      .to(w.path, { strokeDashoffset: 0, duration: 0.38, ease: 'power1.inOut' }, '+=0.55')
      .to(w.el, { opacity: 0, y: 34, rotation: `+=${rnd(10, 22) * (k % 2 ? -1 : 1)}`, scale: 0.85, duration: 0.32, ease: 'power2.in' }, '+=0.25');
  });
  tl.fromTo(fin, { opacity: 0, scale: 0.3, y: 20 }, { opacity: 1, scale: 1.18, y: 0, duration: 0.75, ease: 'back.out(2.6)' }, '+=0.15')
    .call(() => { floatEmoji(fin, '👼', 'right'); burst(fin, 'stars', 55); fin.classList.add('lit'); })
    .to(fin, { scale: 1, duration: 0.45, ease: 'sine.out' })
    .to({}, { duration: 1.5 })
    .to(stage, { opacity: 0, y: -24, scale: 0.88, duration: 0.65, ease: 'power2.in' });
  tl.eventCallback('onUpdate', () => { if (!paper.isConnected) tl.kill(); });
  const done = new Promise((resolve) => tl.eventCallback('onComplete', () => { stage.remove(); resolve(); }));
  return { tl, stage, done };
}

export function startLetter({ root, text, paper, art, c, onDone }) {
  const words = buildLetter(text, c.letterGreeting, c.letter);
  const sig = document.createElement('p');
  sig.className = 'letter-sign';
  sig.textContent = `— ${c.senderName} 💌`;
  text.append(sig);

  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'pill letter-skip';
  skip.textContent = 'Show the whole letter';
  root.querySelector('.scene-content').append(skip);

  let i = 0, done = false, timer = 0, userScrollAt = 0;
  const recent = [];
  const played = new Set();
  text.addEventListener('wheel', () => { userScrollAt = Date.now(); }, { passive: true });
  text.addEventListener('touchmove', () => { userScrollAt = Date.now(); }, { passive: true });

  let intro = null;
  const finish = (instant) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    if (intro) { intro.tl.kill(); intro.stage.remove(); }
    words.forEach((w, k) => { const fx = findFx(w.key, words[k + 1]?.key); if (fx?.cls) w.el.classList.add(fx.cls); });
    words.forEach((w) => w.el.classList.add('in'));
    for (const cam of CAMEOS) if (cam.stay && !played.has(cam)) { played.add(cam); showCameo(root, cam, art); }
    gsap.to(skip, { opacity: 0, y: 10, duration: 0.3, onComplete: () => skip.remove() });
    gsap.fromTo(sig, { opacity: 0, y: 12, rotation: -4 }, { opacity: 1, y: 0, rotation: -2, duration: 0.9, delay: instant ? 0 : 0.6, ease: 'back.out(1.6)' });
    onDone?.();
  };
  skip.onclick = () => finish(true);

  if (reduced()) { finish(true); return; }

  const follow = (el) => {
    if (Date.now() - userScrollAt < 3500) return;
    const box = text;
    const bottom = el.offsetTop + el.offsetHeight;
    if (bottom > box.scrollTop + box.clientHeight * 0.72) {
      gsap.to(box, { scrollTop: Math.max(0, el.offsetTop - box.clientHeight * 0.42), duration: 0.9, ease: 'power2.inOut', overwrite: true });
    }
  };

  const step = () => {
    if (!text.isConnected || done) return;
    if (i >= words.length) { finish(false); return; }
    const w = words[i++];
    w.el.classList.add('in');
    let wait = w.greet ? PACE.greet : PACE.word;

    const fx = findFx(w.key, words[i]?.key);
    if (fx) {
      if (fx.cls) w.el.classList.add(fx.cls);
      floatEmoji(w.el, fx.emoji);
      wait += PACE.fx;
    } else if (/\p{Extended_Pictographic}/u.test(w.raw)) {
      w.el.classList.add('fx-pop');
    }

    recent.push(w.key);
    if (recent.length > 5) recent.shift();
    const windowText = recent.join(' ');
    const cam = CAMEOS.find((cm) => !played.has(cm) && cm.phrase.test(windowText));
    if (cam && !w.greet) { played.add(cam); showCameo(root, cam, art); wait += PACE.cameo; }

    if (/[,;:]$/.test(w.raw)) wait += PACE.comma;
    if (/[.!?…)]$/.test(w.raw) || /…/.test(w.raw)) wait += PACE.stop;
    if (w.endLine) wait += PACE.line;
    if (w.endPara) wait += w.greet ? PACE.para + 500 : PACE.para;

    follow(w.el);
    timer = setTimeout(step, wait);
  };
  // Greeting intro first, then the greeting line settles in and the body starts.
  const revealGreeting = () => {
    words.filter((w) => w.greet).forEach((w, k) => {
      const fx = findFx(w.key);
      if (fx?.cls) w.el.classList.add(fx.cls);
      setTimeout(() => w.el.classList.add('in'), k * 160);
    });
    while (i < words.length && words[i].greet) i++;
    timer = setTimeout(step, 1300);
  };
  if (c.greetingSequence?.length) {
    intro = playGreetingIntro(paper, c);
    intro.done.then(() => { if (!done && text.isConnected) revealGreeting(); });
  } else {
    timer = setTimeout(step, 700);
  }
}
