// Soft garden sounds, synthesised with Web Audio on the spot (no sound files): a trickle for the
// can, a pluck for sowing, a bright pop for picking, coins for a sale, a low chime for nightfall.
// The audio starts on the first click or key, as browsers require; M mutes.

export function createSound() {
  let ac = null;
  let out = null;
  let muted = false;

  const start = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = 0.3;
      out.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume();
  };

  const note = (freq, len, type = 'triangle', vol = 0.2, at = 0, bend = 1) => {
    if (!ac || muted) return;
    const t = ac.currentTime + at;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (bend !== 1) o.frequency.exponentialRampToValueAtTime(freq * bend, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  };

  const hiss = (len, vol, freq) => {
    if (!ac || muted) return;
    const n = Math.floor(ac.sampleRate * len);
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = ac.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(out);
    src.start();
  };

  return {
    start,
    toggle() {
      muted = !muted;
      return muted;
    },
    play(events) {
      for (const e of events) {
        if (e.type === 'water') hiss(0.35, 0.5, 2400);
        else if (e.type === 'refill') hiss(0.6, 0.4, 900);
        else if (e.type === 'plant') note(330, 0.12, 'sine', 0.25, 0, 0.6);
        else if (e.type === 'harvest') {
          note(660, 0.1, 'triangle', 0.25);
          note(990, 0.16, 'triangle', 0.2, 0.06);
        } else if (e.type === 'compost' || e.type === 'clear') hiss(0.2, 0.4, 500);
        else if (e.type === 'sell') [1320, 1580, 1980].forEach((f, i) => note(f, 0.12, 'square', 0.05, i * 0.05));
        else if (e.type === 'buy') note(880, 0.08, 'square', 0.05);
        else if (e.type === 'sleep') [392, 330, 262].forEach((f, i) => note(f, 0.5, 'sine', 0.15, i * 0.18));
        else if (e.type === 'end') [262, 330, 392, 523].forEach((f, i) => note(f, 0.4, 'triangle', 0.18, i * 0.15));
      }
    },
  };
}
