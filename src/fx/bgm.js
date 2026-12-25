// Site-wide background music: Indila's Love Story, quiet, looping, across every page.
// Pages with their own song send 'bgm:duck' / 'bgm:restore'; the church page sends 'bgm:boost' / 'bgm:normal'.
import { gsap } from 'gsap';

const BASE_VOLUME = 0.12;
const BOOST_VOLUME = 0.26;
let audio = null, started = false, ducked = 0, boosted = false;
let enabled = true;
try { enabled = localStorage.getItem('bgm-off') !== '1'; } catch { /* storage blocked: default on */ }

const target = () => (!enabled || ducked > 0 ? 0 : boosted ? BOOST_VOLUME : BASE_VOLUME);

function apply(duration = 1.2) {
  if (!audio || !started) return;
  const v = target();
  if (v > 0 && audio.paused) audio.play().catch(() => {});
  gsap.to(audio, {
    volume: v, duration, overwrite: true, ease: 'sine.inOut',
    onComplete: () => { if (target() === 0 && !audio.paused) audio.pause(); },
  });
}

export function initBgm(url) {
  audio = new Audio(url);
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = 0;
  addEventListener('bgm:duck', () => { ducked++; apply(0.6); });
  addEventListener('bgm:restore', () => { ducked = Math.max(0, ducked - 1); apply(1.8); });
  addEventListener('bgm:boost', () => { boosted = true; apply(1.5); });
  addEventListener('bgm:normal', () => { boosted = false; apply(1.5); });
  // if she reloads in the middle of the site, start on her first tap
  addEventListener('pointerdown', () => startBgm(), { once: true, capture: true });
}

// must be called from a tap (browsers only allow sound after one)
export function startBgm() {
  if (!audio || started) return;
  started = true;
  if (!enabled) return;
  audio.volume = 0;
  audio.play().then(() => apply(2.5)).catch(() => { started = false; });
}

export function toggleBgm() {
  enabled = !enabled;
  try { localStorage.setItem('bgm-off', enabled ? '0' : '1'); } catch { /* ignore */ }
  if (enabled && !started) startBgm(); else apply(0.6);
  return enabled;
}

export const bgmEnabled = () => enabled;
export const duckBgm = () => dispatchEvent(new Event('bgm:duck'));
export const restoreBgm = () => dispatchEvent(new Event('bgm:restore'));
