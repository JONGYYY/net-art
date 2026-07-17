/**
 * Tiny Web Audio helpers used by the "audio CAPTCHA" parody.
 * No files needed — we synthesize a heartbeat / breath in the browser.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function thump(at: number, freq: number, gainPeak: number) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.frequency.value = freq;
  osc.type = "sine";
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(gainPeak, at + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + 0.3);
}

/** two thumps: lub-dub */
export function playHeartbeat(beats = 3) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + 0.05;
  for (let i = 0; i < beats; i++) {
    const base = t0 + i * 0.9;
    thump(base, 62, 0.5);
    thump(base + 0.22, 48, 0.35);
  }
}

/** soft filtered noise "breath" */
export function playBreath() {
  const c = getCtx();
  if (!c) return;
  const dur = 2.2;
  const buffer = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 500;
  const gain = c.createGain();
  const t0 = c.currentTime + 0.05;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(0.25, t0 + 0.8);
  gain.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur);
}
