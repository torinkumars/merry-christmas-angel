// Finale: every couple cartoon walks along a little snowy hill at the bottom,
// looping slowly like end credits. It never sits over the text.
import { gsap } from 'gsap';

const files = import.meta.glob('../assets/parade/*.webp', { eager: true, query: '?url', import: 'default' });
const url = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').at(-1).replace('.webp', ''), v]));

// Same order as scripts/make-parade.mjs: roughly the story of the site.
const ORDER = [
  'her-angry', 'torin-innocent', 'her-crossed', 'torin-cheeky', 'her-happy', 'torin-shy',
  'us-together', 'us-wave', 'us-calls', 'her-halo', 'her-chaat', 'us-auto', 'us-booth',
  'her-moodswing', 'torin-sorry', 'us-stay', 'angel-her', 'her-gift', 'us-unbox',
  'couple-xmas', 'her-hug', 'torin-hug', 'couple-sticker',
];

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function walker(name, k) {
  const w = document.createElement('span');
  w.className = 'parade-walker';
  w.style.setProperty('--d', `${-(k * 0.37) % 1.1}s`);
  const im = document.createElement('img');
  im.src = url[name];
  im.alt = '';
  im.draggable = false;
  im.decoding = 'async';
  w.append(im);
  return w;
}

// A tap on a cartoon: a little jump and a heart.
function cheer(w) {
  if (reduced() || w.dataset.busy) return;
  w.dataset.busy = '1';
  const im = w.firstChild;
  gsap.timeline({ onComplete: () => delete w.dataset.busy })
    .to(im, { y: -26, scale: 1.08, duration: 0.22, ease: 'power2.out' })
    .to(im, { y: 0, scale: 1, duration: 0.45, ease: 'bounce.out' });
  const h = document.createElement('span');
  h.className = 'parade-heart';
  h.textContent = '♥';
  w.append(h);
  gsap.fromTo(h, { y: 0, opacity: 1, scale: 0.6 }, { y: -70, opacity: 0, scale: 1.3, duration: 1, ease: 'power1.out', onComplete: () => h.remove() });
}

export function addParade(root) {
  const names = ORDER.filter((n) => url[n]);
  if (!names.length) return null;
  const parade = document.createElement('div');
  parade.className = 'parade';
  parade.setAttribute('aria-hidden', 'true');
  const ground = document.createElement('div');
  ground.className = 'parade-ground';
  const track = document.createElement('div');
  track.className = 'parade-track';
  // Two identical copies so the loop is seamless (the track slides by exactly half).
  for (let copy = 0; copy < 2; copy++) names.forEach((n, k) => track.append(walker(n, k)));
  track.style.setProperty('--parade-dur', `${names.length * 4.2}s`);
  track.addEventListener('pointerdown', (e) => {
    const w = e.target.closest('.parade-walker');
    if (w) cheer(w);
  });
  parade.append(ground, track);
  root.append(parade);
  if (!reduced()) gsap.fromTo(parade, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, delay: 1.3, ease: 'power3.out' });
  return parade;
}
