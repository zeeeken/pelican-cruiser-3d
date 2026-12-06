/**
 * Zero-dependency Procedural Web Audio Synthesizer:
 * Ocean surf ambience, brass bicycle bell, pelican honk, wing whoosh,
 * turbo wind rush, and sparkling fish-catch chime.
 */
export function createSoundEngine() {
  let ctx = null;
  let enabled = false;
  let masterGain = null;
  let oceanGain = null;
  let oceanFilter = null;

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);

    // Continuous ocean surf noise buffer
    const bufSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    oceanFilter = ctx.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.value = 340;

    oceanGain = ctx.createGain();
    oceanGain.gain.value = 0.16;

    // Slow LFO for rolling waves
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.16;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(oceanFilter.frequency);
    lfo.start();

    noiseSrc.connect(oceanFilter);
    oceanFilter.connect(oceanGain);
    oceanGain.connect(masterGain);
    noiseSrc.start();
  }

  function setEnabled(flag) {
    enabled = flag;
    if (flag) {
      init();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(flag ? 0.65 : 0.0, ctx.currentTime, 0.08);
    }
  }

  function playBell() {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    // Double "bring-bring!" metallic bell strike
    for (const offset of [0, 0.13]) {
      for (const [freq, amp] of [
        [1760, 0.24],
        [3520, 0.11],
        [5280, 0.06],
      ]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.exponentialRampToValueAtTime(amp, now + offset + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.72);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.75);
      }
    }
  }

  function playHonk() {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(285, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(155, now + 0.45);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.value = 3.2;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  function playCatchChime(isGold) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const notes = isGold ? [587.3, 784.0, 987.8, 1174.7] : [523.3, 659.3, 784.0];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  function playWhoosh(highPitch = false) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(highPitch ? 240 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(highPitch ? 640 : 320, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  return {
    get enabled() {
      return enabled;
    },
    toggle() {
      setEnabled(!enabled);
      return enabled;
    },
    setEnabled,
    playBell,
    playHonk,
    playCatchChime,
    playWhoosh,
  };
}
