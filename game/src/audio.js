// Every sound is synthesised with WebAudio oscillators: no audio files are
// fetched, so the game plays with no network. Sounds start only after the first
// user gesture, as browsers require.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** One short tone: a frequency slide over `seconds`, on a square or sine wave. */
  function tone(from, to, seconds, type, gainValue, when = 0) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    const start = audio.currentTime + when;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** The turkey's gobble: three fast descending blips. */
    gobble() {
      tone(620, 300, 0.09, 'square', 0.12, 0);
      tone(560, 260, 0.09, 'square', 0.12, 0.1);
      tone(500, 220, 0.12, 'square', 0.12, 0.2);
    },
    jump() {
      tone(280, 620, 0.16, 'sine', 0.14);
    },
    slide() {
      tone(400, 140, 0.18, 'sine', 0.1);
    },
    /** A bright chirp for corn, a richer two-note chirp for a drumstick. */
    pickup(big) {
      tone(880, 1320, 0.1, 'sine', 0.14);
      if (big) tone(1174, 1760, 0.14, 'sine', 0.14, 0.09);
    },
    /** A dull thud for a hit, with a low warning buzz when the farmer closes in. */
    hit() {
      tone(180, 60, 0.28, 'sawtooth', 0.2);
    },
    spotted() {
      tone(220, 440, 0.12, 'square', 0.12);
      tone(220, 440, 0.12, 'square', 0.12, 0.14);
    },
    stageClear() {
      [523, 659, 784, 1046].forEach((note, index) => tone(note, note, 0.16, 'sine', 0.13, index * 0.11));
    },
    escaped() {
      [523, 659, 784, 1046, 1318].forEach((note, index) => tone(note, note, 0.22, 'sine', 0.14, index * 0.13));
    },
    caught() {
      [392, 370, 349, 311].forEach((note, index) => tone(note, note * 0.94, 0.3, 'sawtooth', 0.12, index * 0.22));
    },
  };
}
