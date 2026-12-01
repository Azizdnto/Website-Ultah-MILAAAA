// Penguat volume untuk elemen <audio> memakai Web Audio GainNode.
// Memungkinkan volume > 1 (misal 1.5 = 150%, 1.8 = 180%, 2 = 200%) tanpa error.
const sources = new WeakMap();
const targets = new WeakMap();
const pendingEls = new Set();
let sharedCtx = null;
let waitingUnlock = false;

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) sharedCtx = new Ctx();
  }
  return sharedCtx;
}

function applyBoost(el, gainValue) {
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") return;
  let entry = sources.get(el);
  if (!entry) {
    const source = ctx.createMediaElementSource(el);
    const gain = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 12;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    source.connect(gain);
    gain.connect(limiter);
    limiter.connect(ctx.destination);
    entry = { source, gain };
    sources.set(el, entry);
  }
  entry.gain.gain.value = gainValue;
}

function ensureCtxUnlocked(el) {
  const ctx = getCtx();
  if (!ctx || ctx.state === "running") return;
  pendingEls.add(el);
  if (waitingUnlock) return;
  waitingUnlock = true;
  const events = ["pointerdown", "click", "touchend", "keydown"];

  const cleanup = () => {
    waitingUnlock = false;
    for (const ev of events) {
      window.removeEventListener(ev, onUnlock);
    }
  };

  function onUnlock() {
    ctx.resume()
      .then(() => {
        if (ctx.state !== "running") return;
        for (const item of pendingEls) {
          const target = targets.get(item);
          if (target && target > 1) applyBoost(item, target);
        }
        pendingEls.clear();
        cleanup();
      })
      .catch(() => {});
  }

  for (const ev of events) {
    window.addEventListener(ev, onUnlock, { passive: true });
  }
}

export function setAudioVolume(el, volume = 1) {
  if (!el) return;
  const safe = Math.max(0, Number(volume) || 0);
  targets.set(el, safe);

  if (safe <= 1) {
    el.volume = safe;
    const entry = sources.get(el);
    if (entry) entry.gain.gain.value = 1;
    return;
  }

  el.volume = 1;
  try {
    const ctx = getCtx();
    if (!ctx) return;

    if (ctx.state === "running") {
      applyBoost(el, safe);
      return;
    }

    ensureCtxUnlocked(el);
    ctx.resume()
      .then(() => {
        if (ctx.state === "running") {
          applyBoost(el, targets.get(el) ?? safe);
        }
      })
      .catch(() => {});
  } catch {
    el.volume = 1;
  }
}
