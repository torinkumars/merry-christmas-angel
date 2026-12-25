// Gift 3: a tiny animated comic synced to a song.
// Two cartoons start far apart, trade speech bubbles on the beat, walk closer,
// merge into one couple cartoon, then burst into the real photo.
import { gsap } from 'gsap';
import { burst } from './motion.js';
import { floatEmoji } from './letter.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

// where each actor stands (center, % of stage width) for step 0, 1, 2
const POS = {
  wide: { her: [17, 30, 40], him: [83, 70, 60] },
  narrow: { her: [23, 27, 31], him: [77, 73, 69] },
};

function figure(art, name, emoji, cls) {
  if (art[name]) {
    const im = mk('img', cls);
    im.src = art[name];
    im.alt = '';
    return im;
  }
  const badge = mk('span', `${cls} story-badge`, emoji);
  return badge;
}

async function hasAudio(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok && /audio|mpeg|octet-stream/.test(r.headers.get('content-type') || '');
  } catch { return false; }
}

export function renderStory({ root, content, c, art, base, photoUrl }) {
  const st = c.story;
  if (!st) return;
  const narrow = innerWidth < 760;
  const pos = narrow ? POS.narrow : POS.wide;

  content.append(mk('p', 'hand story-title', st.title));
  const stage = mk('div', 'story-stage');
  const floor = mk('div', 'story-floor');
  const flash = mk('div', 'story-flash');

  const actor = (who) => {
    const a = mk('div', `actor actor-${who}`);
    const bubble = mk('div', `bubble bubble-${who}`);
    const text = mk('span', 'bubble-text');
    bubble.append(text);
    const body = mk('div', 'actor-body');
    a.append(bubble, body);
    a.style.left = `${pos[who][0]}%`;
    return { el: a, bubble, text, body, who };
  };
  const her = actor('her'), him = actor('him');
  const together = mk('div', 'story-together');
  together.append(figure(art, st.together, st.togetherEmoji || '💑', 'together-art'));
  const pol = mk('figure', 'story-photo');
  const pimg = mk('img', 'story-photo-img');
  pimg.src = photoUrl(st.photo);
  pimg.alt = 'Torin and Angelina';
  pol.append(pimg, mk('figcaption', 'story-caption', st.caption || ''));
  const playBtn = mk('button', 'pill red story-play', '▶ Play our story');
  playBtn.type = 'button';
  playBtn.hidden = true;
  const pill = mk('button', 'lyric-now story-now');
  pill.type = 'button';
  const picon = mk('span', 'lyric-icon', '♫');
  pill.append(picon, mk('span', 'lyric-label', st.song?.title || 'our song'));
  pill.disabled = true;
  stage.append(floor, her.el, him.el, together, pol, flash, playBtn);
  content.append(pill, stage);

  const replay = mk('button', 'pill story-replay', '↺ Play again');
  replay.type = 'button';
  replay.dataset.go = 'story';
  const backBtn = mk('button', 'pill red story-back', 'Back to gifts 🎁');
  backBtn.type = 'button';
  backBtn.dataset.go = 'gifts';
  const endRow = mk('div', 'button-row story-end');
  endRow.append(replay, backBtn);
  endRow.hidden = true;
  content.append(endRow);

  // preload every cartoon state so swaps are instant
  st.beats.forEach((b) => { if (art[b.img]) { const i = new Image(); i.src = art[b.img]; } });
  const firstOf = (who) => st.beats.find((b) => b.who === who);
  her.body.append(figure(art, firstOf('her').img, firstOf('her').emoji, 'actor-art'));
  him.body.append(figure(art, firstOf('him').img, firstOf('him').emoji, 'actor-art'));

  const finalState = () => {
    [her.el, him.el, together].forEach((n) => { n.style.display = 'none'; });
    gsap.set(pol, { xPercent: -50, yPercent: -50, opacity: 1, scale: 1, rotation: -2, display: 'block' });
    endRow.hidden = false;
  };
  if (reduced()) { finalState(); return; }

  // centre with xPercent/yPercent (GSAP resets the CSS translate property on elements it animates)
  gsap.set([her.el, him.el, together], { xPercent: -50 });
  gsap.set(pol, { xPercent: -50, yPercent: -50 });
  gsap.set(playBtn, { xPercent: -50, yPercent: -50 });
  gsap.set([her.el, him.el], { opacity: 0, y: 40 });
  gsap.set([her.bubble, him.bubble], { opacity: 0, scale: 0.3 });
  gsap.set(together, { opacity: 0, scale: 0.3 });
  gsap.set(pol, { opacity: 0, scale: 0.3, display: 'none' });

  const say = (a, b) => {
    a.text.textContent = b.text;
    a.bubble.className = `bubble bubble-${a.who} mood-${b.mood || 'plain'}`;
    const next = figure(art, b.img, b.emoji, 'actor-art');
    const old = a.body.firstChild;
    const t = gsap.timeline();
    t.to(old, { scaleY: 0.85, scaleX: 1.08, duration: 0.08, transformOrigin: '50% 100%' })
      .add(() => { a.body.replaceChildren(next); })
      .fromTo(next, { scaleY: 1.12, scaleX: 0.92 }, { scaleY: 1, scaleX: 1, duration: 0.4, ease: 'back.out(3)', transformOrigin: '50% 100%' })
      .fromTo(a.bubble, { opacity: 0, scale: 0.3, rotation: a.who === 'her' ? -8 : 8 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.4)' }, 0.05)
      .add(() => floatEmoji(a.bubble, b.emoji, 'right'), 0.3);
    if (b.mood === 'angry') t.to(a.bubble, { x: 5, duration: 0.05, yoyo: true, repeat: 7 }, 0.5);
    if (b.mood === 'love') t.add(() => burst(a.bubble, 'hearts', 18), 0.4);
    return t;
  };
  const hush = (a) => gsap.to(a.bubble, { opacity: 0, scale: 0.6, duration: 0.2 });
  const walk = (a, step) => {
    const t = gsap.timeline();
    t.to(a.el, { left: `${pos[a.who][step]}%`, duration: 0.9, ease: 'power1.inOut' })
      .to(a.body, { y: -16, duration: 0.15, yoyo: true, repeat: 5, ease: 'power1.out' }, 0);
    return t;
  };

  // ---- the master timeline (seconds after song.start) ----
  const tl = gsap.timeline({ paused: true });
  tl.to([her.el, him.el], { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.1 }, 0);
  let step = 0;
  st.beats.forEach((b) => {
    const a = b.who === 'her' ? her : him;
    if (b.step !== step) {
      // both walk closer; bubbles ride along and stay until that person speaks again
      const s = b.step;
      tl.add(walk(her, s), b.at - 0.55);
      tl.add(walk(him, s), b.at - 0.55);
      step = s;
    }
    tl.add(() => say(a, b), b.at);
  });
  // build-up before the collision: both hop and little hearts pop between them on each beat
  (st.buildBeats || []).forEach((t, k) => {
    tl.add(() => {
      [her.body, him.body].forEach((bd) => gsap.fromTo(bd, { y: 0 }, { y: -18 - k * 6, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }));
      const r1 = her.el.getBoundingClientRect(), r2 = him.el.getBoundingClientRect();
      const mid = mk('span', 'story-mid');
      mid.style.left = `${(r1.right + r2.left) / 2}px`;
      mid.style.top = `${r1.top + r1.height * 0.45}px`;
      document.body.append(mid);
      burst(mid, 'hearts', 10 + k * 8);
      setTimeout(() => mid.remove(), 100);
    }, t);
  });
  const mergeAt = st.mergeAt ?? 12, revealAt = st.revealAt ?? 16;
  tl.add(() => { hush(her); hush(him); }, mergeAt - 0.3)
    .to(her.el, { left: '45%', duration: 0.6, ease: 'power2.in' }, mergeAt - 0.6)
    .to(him.el, { left: '55%', duration: 0.6, ease: 'power2.in' }, mergeAt - 0.6)
    .to([her.el, him.el], { scale: 0.6, opacity: 0, duration: 0.25 }, mergeAt - 0.05)
    .fromTo(flash, { opacity: 0 }, { opacity: 0.9, duration: 0.08, yoyo: true, repeat: 1 }, mergeAt)
    .to(together, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2.2)' }, mergeAt + 0.05)
    .add(() => burst(together, 'hearts', 40), mergeAt + 0.2)
    .to(together, { y: -10, yoyo: true, repeat: 5, duration: 0.45, ease: 'sine.inOut' }, mergeAt + 0.8)
    // the burst into the real photo
    .to(together, { rotation: 6, duration: 0.06, yoyo: true, repeat: 9, ease: 'none' }, revealAt - 0.7)
    .to(together, { scale: 1.5, opacity: 0, duration: 0.3, ease: 'power2.in' }, revealAt - 0.1)
    .fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 0.1, yoyo: true, repeat: 1 }, revealAt)
    .add(() => { burst(pol, 'stars', 90); burst(pol, 'hearts', 50); }, revealAt + 0.05)
    .set(pol, { display: 'block' }, revealAt)
    .fromTo(pol, { opacity: 0, scale: 0.3, rotation: -14 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.8, ease: 'back.out(1.6)' }, revealAt + 0.05)
    .from(pol.querySelector('.story-caption'), { opacity: 0, y: 12, duration: 0.6 }, revealAt + 0.9)
    .add(() => { endRow.hidden = false; gsap.from(endRow, { y: 20, opacity: 0, duration: 0.5, ease: 'back.out(2)' }); }, revealAt + 1.8);

  // ---- drive the timeline from the song ----
  let audio = null;
  const startTimers = () => tl.play(0);
  const setPlaying = (on) => { pill.classList.toggle('playing', on); picon.textContent = on ? '❚❚' : '▶'; };
  (async () => {
    const url = `${base}${st.song?.file || ''}`;
    if (!st.song?.file || !(await hasAudio(url))) { startTimers(); return; }
    if (!stage.isConnected) return;
    audio = new Audio(url);
    audio.preload = 'auto';
    audio.volume = 0.9;
    let ducking = false;
    const duck = (on) => { if (on === ducking) return; ducking = on; dispatchEvent(new Event(on ? 'bgm:duck' : 'bgm:restore')); };
    audio.addEventListener('play', () => duck(true));
    audio.addEventListener('pause', () => duck(false));
    audio.addEventListener('ended', () => duck(false));
    const t0 = st.song.start || 0;
    const sync = () => {
      if (!stage.isConnected) return;
      const t = audio.currentTime - t0;
      if (Math.abs(tl.time() - t) > 0.2) tl.time(Math.max(0, t));
    };
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('play', () => { setPlaying(true); tl.play(); });
    audio.addEventListener('pause', () => { setPlaying(false); tl.pause(); });
    audio.addEventListener('ended', () => { setPlaying(false); tl.play(); });
    pill.disabled = false;
    pill.addEventListener('click', () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); });
    const go = () => {
      try { audio.currentTime = t0; } catch { /* not ready */ }
      audio.play().then(() => { tl.time(0); }).catch(() => {
        playBtn.hidden = false;
        gsap.fromTo(playBtn, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
      });
    };
    playBtn.addEventListener('click', () => {
      playBtn.hidden = true;
      try { audio.currentTime = t0; } catch { /* not ready */ }
      audio.play().catch(() => startTimers());
    });
    if (audio.readyState >= 1) go(); else audio.addEventListener('loadedmetadata', go, { once: true });
  })();
  // leaving the page stops the story and fades the song out
  const watch = setInterval(() => {
    if (stage.isConnected) return;
    clearInterval(watch);
    tl.kill();
    if (audio) gsap.to(audio, { volume: 0, duration: 0.8, onComplete: () => audio.pause() });
  }, 400);
}
