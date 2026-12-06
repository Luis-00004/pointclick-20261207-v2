// Sound, synthesized live with WebAudio: no audio files, no network, nothing to load.
// A soft click for a step taken, a chime for a pickup, a warm chord when the lamp wakes.
// Everything is guarded: in a screenshot run (or a muted browser) silence costs nothing.

export function createAudio() {
  let ctx = null;
  let unlocked = false;

  function ensure() {
    if (ctx !== null) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, at, dur, type, gain) {
    const ac = ensure();
    if (ac === null) return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, ac.currentTime + at);
      g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(ac.currentTime + at);
      osc.stop(ac.currentTime + at + dur + 0.05);
    } catch {
      // Sound is garnish; a failure never breaks the game.
    }
  }

  return {
    /** Call from a real user gesture: browsers only let sound start after one. */
    unlock() {
      if (unlocked) return;
      unlocked = true;
      const ac = ensure();
      if (ac !== null && ac.state === 'suspended') {
        ac.resume().catch(() => {});
      }
    },
    click() {
      tone(660, 0, 0.08, 'sine', 0.05);
    },
    pickup() {
      tone(523, 0, 0.12, 'sine', 0.07);
      tone(784, 0.08, 0.16, 'sine', 0.07);
    },
    pour() {
      tone(220, 0, 0.25, 'triangle', 0.05);
      tone(196, 0.12, 0.25, 'triangle', 0.05);
    },
    light() {
      tone(392, 0, 0.3, 'sine', 0.08);
      tone(523, 0.12, 0.3, 'sine', 0.08);
      tone(659, 0.24, 0.5, 'sine', 0.09);
      tone(784, 0.36, 0.7, 'sine', 0.07);
    },
  };
}
