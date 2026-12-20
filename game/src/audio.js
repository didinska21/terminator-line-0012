// Tiny WebAudio: electric motor hum that rises with throttle, dawn chime on rings,
// soft thud for crates. Starts on first key or click; M mutes.
export function makeAudio() {
  let ctx = null, motor = null, motorGain = null, muted = false;
  function ensure() {
    if (ctx || muted) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      motor = ctx.createOscillator(); motor.type = 'sawtooth'; motor.frequency.value = 72;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
      motorGain = ctx.createGain(); motorGain.gain.value = 0.0;
      motor.connect(filter).connect(motorGain).connect(ctx.destination);
      motor.start();
    } catch { ctx = null; }
  }
  function tone(freq, dur, type = 'sine', gain = 0.12) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    unlock: ensure,
    setMotor(throttle, charging) {
      if (!ctx || !motor) return;
      motor.frequency.value = 64 + throttle * 88;
      motorGain.gain.value = muted ? 0 : 0.015 + throttle * 0.035;
      if (charging && Math.random() < 0.004) tone(1320, 0.18, 'sine', 0.03);
    },
    ring() { tone(880, 0.22); setTimeout(() => tone(1318, 0.3), 90); },
    crate() { tone(196, 0.25, 'triangle', 0.16); },
    feat() { [660, 880, 1100].forEach((f, i) => setTimeout(() => tone(f, 0.24), i * 80)); },
    crash() { tone(72, 0.7, 'sawtooth', 0.2); },
    toggleMute() { muted = !muted; if (motorGain) motorGain.gain.value = 0; return muted; },
  };
}
