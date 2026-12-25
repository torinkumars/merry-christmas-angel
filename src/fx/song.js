// Song lyrics on a photo page: one line at a time, synced to an optional mp3.
import { gsap } from 'gsap';
import { burst } from './motion.js';
import { floatEmoji } from './letter.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

// Per-word touches, matched on the lowercase word without punctuation.
const WORD_CLASS = [
  [/^heart$/, 'lw-heart'],
  [/^hide$/, 'lw-hide'],
  [/^secrets$/, 'lw-secret'],
  [/^yours$/, 'lw-yours'],
  [/^eyes$/, 'lw-eyes'],
  [/^touch$/, 'lw-soft'],
  [/^darling$/, 'lw-darling'],
  [/^m{2,}/, 'lw-hum'],
  [/^fool$/, 'lw-wobble'],
  [/^love$/, 'lw-love'],
];

async function findAudio(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    const type = r.headers.get('content-type') || '';
    return r.ok && /audio|mpeg|octet-stream/.test(type);
  } catch { return false; }
}

export function addSongLyrics({ root, content, song, base }) {
  const s = song;
  if (!s?.lines?.length) return;

  const stage = mk('aside', 'lyric-stage');
  stage.setAttribute('aria-label', `Lyrics from ${s.title}`);
  const now = mk('button', 'lyric-now');
  now.type = 'button';
  const icon = mk('span', 'lyric-icon', '♫');
  const label = mk('span', 'lyric-label', s.title);
  now.append(icon, label);
  now.disabled = true;
  const list = mk('div', 'lyric-lines');
  const lines = s.lines.map((ln, k) => {
    const row = mk('p', `lyric-line lyric-${k}`);
    const chorusFrom = s.chorusFrom ?? s.lines.length - 3;
    if (k >= chorusFrom) row.classList.add('lyric-chorus');
    ln.text.split(/\s+/).forEach((w) => {
      const span = mk('span', 'lw', w);
      const key = w.toLowerCase().replace(/[^\p{L}]/gu, '');
      const hit = WORD_CLASS.find(([re]) => re.test(key));
      if (hit) span.classList.add(hit[1]);
      row.append(span, ' ');
    });
    list.append(row);
    return { ...ln, row, shown: false };
  });
  stage.append(now, list);
  content.append(stage);

  let audio = null, started = false;
  const timers = [];
  const last = lines.length - 1;

  const reveal = (k) => {
    const ln = lines[k];
    if (!ln || ln.shown || !stage.isConnected) return;
    ln.shown = true;
    lines.forEach((o) => o.row.classList.toggle('current', o === ln));
    ln.row.classList.add('in');
    const words = ln.row.querySelectorAll('.lw');
    if (reduced()) { words.forEach((w) => { w.style.opacity = 1; }); return; }
    gsap.fromTo(words, { opacity: 0, y: 14, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, stagger: 0.12, ease: 'power3.out' });
    const cf = s.chorusFrom ?? last - 2;
    const scale = k >= cf ? 1 + (k - cf + 1) * 0.1 : 1;
    gsap.fromTo(ln.row, { scale: scale * 0.92 }, { scale, duration: 0.7, ease: 'back.out(2)', transformOrigin: '0% 50%' });
    setTimeout(() => { if (stage.isConnected) floatEmoji(words[words.length - 1], ln.emoji, 'right'); }, words.length * 120 + 200);
    if (k === last) {
      setTimeout(() => {
        if (!stage.isConnected) return;
        burst(ln.row, 'hearts', 60);
        stage.classList.add('done');
      }, words.length * 120 + 500);
    }
  };

  const fadeOut = () => {
    if (!audio) return;
    gsap.to(audio, { volume: 0, duration: 0.8, onComplete: () => audio.pause() });
  };

  const beginWithTimers = () => {
    if (started) return;
    started = true;
    lines.forEach((ln, k) => timers.push(setTimeout(() => reveal(k), 900 + (ln.at ?? k * 3.2) * 1000)));
  };

  const beginWithAudio = () => {
    if (started) return;
    started = true;
    const tick = () => {
      if (!stage.isConnected) { fadeOut(); audio.removeEventListener('timeupdate', tick); return; }
      const t = audio.currentTime - (s.start || 0);
      lines.forEach((ln, k) => { if (!ln.shown && t >= (ln.at ?? k * 3.2)) reveal(k); });
    };
    audio.addEventListener('timeupdate', tick);
    // stop the song if she leaves the page while it is paused, too
    const watch = setInterval(() => { if (!stage.isConnected) { clearInterval(watch); fadeOut(); } }, 500);
  };

  const setPlaying = (on) => {
    now.classList.toggle('playing', on);
    icon.textContent = on ? '❚❚' : '▶';
    now.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${s.title}`);
  };

  (async () => {
    const url = `${base}${s.file}`;
    if (!s.file || !(await findAudio(url))) { beginWithTimers(); return; }
    if (!stage.isConnected) return;
    audio = new Audio(url);
    audio.preload = 'auto';
    audio.volume = 0.9;
    let ducking = false;
    const duck = (on) => { if (on === ducking) return; ducking = on; dispatchEvent(new Event(on ? 'bgm:duck' : 'bgm:restore')); };
    audio.addEventListener('play', () => duck(true));
    audio.addEventListener('pause', () => duck(false));
    audio.addEventListener('ended', () => duck(false));
    now.disabled = false;
    audio.addEventListener('play', () => { setPlaying(true); label.textContent = s.title; now.classList.remove('needs-tap'); });
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('ended', () => setPlaying(false));
    now.addEventListener('click', () => {
      if (audio.paused) { audio.volume = 0.9; audio.play().then(beginWithAudio).catch(() => {}); }
      else audio.pause();
    });
    const startPlay = () => {
      try { audio.currentTime = s.start || 0; } catch { /* metadata not ready */ }
      audio.play().then(beginWithAudio).catch(() => {
        // the browser blocked autoplay: ask for a tap, and start the lyrics anyway after a moment
        setPlaying(false);
        label.textContent = `tap to play ${s.title}`;
        now.classList.add('needs-tap');
        timers.push(setTimeout(() => { if (!started) beginWithTimers(); }, 4000));
      });
    };
    if (audio.readyState >= 1) startPlay();
    else audio.addEventListener('loadedmetadata', startPlay, { once: true });
  })();
}
