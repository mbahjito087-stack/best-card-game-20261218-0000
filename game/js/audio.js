// Synthesised sound: every noise is an oscillator or filtered noise burst, no audio files.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.16, slideTo = null, delay = 0 } = {}) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + dur);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function noiseBurst({ dur = 0.22, gain = 0.12, freq = 900, delay = 0 } = {}) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const start = audio.currentTime + delay;
  const frames = Math.max(1, Math.floor(audio.sampleRate * dur));
  const buffer = audio.createBuffer(1, frames, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = audio.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  source.connect(filter).connect(amp).connect(audio.destination);
  source.start(start);
}

export const sfx = {
  deal() { noiseBurst({ dur: 0.12, gain: 0.05, freq: 2400 }); },
  play() { noiseBurst({ dur: 0.18, gain: 0.1, freq: 1500 }); tone(520, { type: 'triangle', dur: 0.14, slideTo: 780 }); },
  hit(big = false) {
    tone(big ? 130 : 180, { type: 'sawtooth', dur: big ? 0.34 : 0.2, gain: 0.2, slideTo: 55 });
    noiseBurst({ dur: 0.2, gain: 0.14, freq: 500 });
  },
  shield() { tone(340, { type: 'triangle', dur: 0.28, slideTo: 680 }); tone(1020, { dur: 0.2, gain: 0.06, delay: 0.05 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.3, gain: 0.11, delay: i * 0.09 })); },
  burn() { noiseBurst({ dur: 0.4, gain: 0.1, freq: 700 }); tone(220, { type: 'sawtooth', dur: 0.35, gain: 0.07, slideTo: 90 }); },
  hurt() { tone(240, { type: 'square', dur: 0.22, gain: 0.13, slideTo: 110 }); },
  denied() { tone(160, { type: 'square', dur: 0.14, gain: 0.09 }); tone(140, { type: 'square', dur: 0.16, gain: 0.09, delay: 0.12 }); },
  turn() { tone(660, { type: 'triangle', dur: 0.16 }); tone(880, { type: 'triangle', dur: 0.2, delay: 0.1 }); },
  draft() { [392, 523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.34, gain: 0.12, delay: i * 0.1 })); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.55, gain: 0.15, delay: i * 0.13 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.6, gain: 0.14, delay: i * 0.2 })); },
};
