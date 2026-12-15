const layer = document.getElementById('site-background');
const toggle = document.getElementById('background-toggle');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 700px), (pointer: coarse)');
const storageKey = 'drugx-background-disabled';
let paused = false, unsupported = false, effect, libraries, run = 0;
try { paused = localStorage.getItem(storageKey) === '1'; } catch {}

function updateToggle() {
  toggle.hidden = reduce.matches || unsupported || (!effect && !paused);
  toggle.textContent = document.documentElement.lang === 'ja'
    ? (paused ? '背景のアニメーションを再開' : '背景のアニメーションを停止')
    : (paused ? '开启背景动画' : '暂停背景动画');
}

function stop() {
  ++run;
  const renderer = effect?.renderer;
  try { effect?.destroy(); } catch {}
  renderer?.dispose();
  effect = undefined;
  layer.replaceChildren();
  updateToggle();
}

function script(path) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = new URL(path, import.meta.url).href;
    el.onload = resolve;
    el.onerror = reject;
    document.head.append(el);
  });
}

async function start() {
  if (paused || unsupported || reduce.matches || effect || document.hidden) return;
  const ticket = ++run;
  try {
    libraries ??= script('./vendor/three.r134.min.js').then(() => script('./vendor/vanta.net.0.5.24.min.js'));
    await libraries;
    if (ticket !== run || paused || reduce.matches || document.hidden) return;
    const small = mobile.matches;
    effect = window.VANTA.NET({
      el: layer, THREE: window.THREE, mouseControls: !small, touchControls: small,
      gyroControls: false, minHeight: 200, minWidth: 200,
      scale: Math.max(1, devicePixelRatio / 1.35), scaleMobile: Math.max(1.4, devicePixelRatio),
      color: 0x6e95c7, backgroundColor: 0xf0f4f9, backgroundAlpha: 0,
      points: small ? 6 : 9, maxDistance: small ? 18 : 21, spacing: small ? 22 : 19
    });
    const canvas = layer.querySelector('canvas');
    if (!effect?.renderer || !canvas) throw new Error('Animated background unavailable');
    canvas.addEventListener('webglcontextlost', () => { unsupported = true; stop(); }, { once:true });
    updateToggle();
  } catch {
    if (ticket === run) { unsupported = true; stop(); }
  }
}

toggle.addEventListener('click', () => {
  paused = !paused;
  try { localStorage.setItem(storageKey, paused ? '1' : '0'); } catch {}
  if (paused) stop(); else start();
  if (!unsupported && !reduce.matches) toggle.hidden = false;
});
reduce.addEventListener('change', () => { if (reduce.matches) stop(); else start(); });
addEventListener('pagehide', stop);
addEventListener('pageshow', e => { if (e.persisted) start(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
updateToggle();
function deferStart() {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(start, { timeout: 1200 });
  else requestAnimationFrame(start);
}
if (document.readyState === 'complete') deferStart();
else addEventListener('load', deferStart, { once: true });
