// audio.js — tiny WebAudio sounds made in code, no files: a two-oscillator
// engine hum that follows the player's speed, and short beeps for gates,
// laps and the finish. Starts on the first key press, as browsers require.

export function createAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = ctx.createOscillator();
      engineGain = ctx.createGain();
      engineOsc.type = 'sawtooth';
      engineGain.gain.value = 0.0;
      engineOsc.connect(engineGain).connect(ctx.destination);
      engineOsc.start();
    } catch { ctx = null; }
    return !!ctx;
  }
  function beep(freq, seconds, type) {
    if (!ensure()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }
  return {
    unlock() { ensure(); },
    engine(speedRatio) {
      if (!ctx || !engineOsc) return;
      engineOsc.frequency.value = 55 + speedRatio * 165;
      engineGain.gain.value = 0.015 + speedRatio * 0.02;
    },
    gate() { beep(880, 0.09, 'square'); },
    lap() { beep(660, 0.1, 'square'); setTimeout(() => beep(990, 0.14, 'square'), 90); },
    finish() { beep(523, 0.12, 'square'); setTimeout(() => beep(659, 0.12, 'square'), 110); setTimeout(() => beep(784, 0.2, 'square'), 220); },
  };
}
