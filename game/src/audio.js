// Synthesized sound: every effect and the little sea-shanty loop is made
// with WebAudio oscillators and noise — no audio files, no network.
export function createAudio() {
  return { context: null, master: null, muted: false, musicTimer: null, noteIndex: 0 };
}

/** Build the audio context on the first user gesture; safe to call twice. */
export function ensureAudio(audio) {
  if (audio.context) {
    if (audio.context.state === 'suspended') audio.context.resume();
    return true;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    audio.context = new Ctx();
    audio.master = audio.context.createGain();
    audio.master.gain.value = audio.muted ? 0 : 0.5;
    audio.master.connect(audio.context.destination);
    return true;
  } catch {
    return false;
  }
}

/** Toggle mute; returns the new muted state. */
export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}

function tone(audio, frequency, duration, type, volume, when) {
  if (!audio.context || !audio.master) return;
  const start = audio.context.currentTime + (when || 0);
  const osc = audio.context.createOscillator();
  const gain = audio.context.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume || 0.2, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function noiseBurst(audio, duration, volume, lowpass) {
  if (!audio.context || !audio.master) return;
  const length = Math.floor(audio.context.sampleRate * duration);
  const buffer = audio.context.createBuffer(1, length, audio.context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audio.context.createBufferSource();
  source.buffer = buffer;
  const filter = audio.context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 1200;
  const gain = audio.context.createGain();
  gain.gain.value = volume || 0.15;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  source.start();
}

/** A short click blip when Nell is told to walk. */
export function playStep(audio) {
  tone(audio, 220, 0.08, 'triangle', 0.08);
}

/** A soft chime when something is picked up. */
export function playPickup(audio) {
  tone(audio, 660, 0.12, 'sine', 0.18);
  tone(audio, 990, 0.16, 'sine', 0.14, 0.08);
}

/** A low thunk when a door or drawer opens. */
export function playOpen(audio) {
  tone(audio, 140, 0.18, 'triangle', 0.22);
  noiseBurst(audio, 0.12, 0.08, 600);
}

/** A metallic clunk when the mechanism is oiled or wound. */
export function playClunk(audio) {
  tone(audio, 90, 0.2, 'square', 0.12);
  tone(audio, 180, 0.14, 'triangle', 0.14, 0.05);
}

/** A gull's cry: two descending squawks. */
export function playGull(audio) {
  tone(audio, 1400, 0.12, 'sawtooth', 0.07);
  tone(audio, 1100, 0.16, 'sawtooth', 0.07, 0.12);
}

/** The match strike and the lamp catching: a hiss, then a warm chord. */
export function playLampLit(audio) {
  noiseBurst(audio, 0.5, 0.2, 4000);
  tone(audio, 262, 0.8, 'sine', 0.16, 0.3);
  tone(audio, 330, 0.8, 'sine', 0.14, 0.3);
  tone(audio, 392, 1.0, 'sine', 0.16, 0.35);
  tone(audio, 523, 1.2, 'sine', 0.12, 0.5);
}

/** The win arpeggio: a little sea-shanty flourish. */
export function playWin(audio) {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((note, index) => tone(audio, note, 0.35, 'triangle', 0.16, index * 0.16));
}

/** A low foghorn sigh when the ship is lost. */
export function playLost(audio) {
  tone(audio, 110, 1.2, 'sawtooth', 0.1);
  tone(audio, 82, 1.4, 'sawtooth', 0.08, 0.4);
}

const SHANTY = [392, 0, 440, 523, 0, 440, 392, 330, 0, 392, 440, 0, 523, 659];
/** Start the quiet shanty loop (a note every half second). */
export function startMusic(audio) {
  if (!audio.context || audio.musicTimer) return;
  audio.musicTimer = window.setInterval(() => {
    const note = SHANTY[audio.noteIndex % SHANTY.length];
    audio.noteIndex += 1;
    if (note > 0) tone(audio, note, 0.4, 'triangle', 0.05);
  }, 480);
}

/** Stop the shanty loop. */
export function stopMusic(audio) {
  if (audio.musicTimer) {
    window.clearInterval(audio.musicTimer);
    audio.musicTimer = null;
  }
}
