// All sounds are synthesized live with WebAudio: no audio files, no
// network, nothing to load. Every effect is a short oscillator or
// noise burst shaped by an envelope. Silent until the first key press
// or click creates the audio context (browsers require a gesture).

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  /** Create the context on first user gesture; safe to call any time. */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(frequency, duration, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume || 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  noiseBurst(duration, volume, lowpass) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = this.context.createGain();
    gain.gain.value = volume || 0.4;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  /** The turkey's own voice: a burst of fast descending gobbles. */
  gobble() {
    if (!this.context || this.muted) return;
    const notes = [620, 540, 470, 410, 360, 300];
    notes.forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, 0.09, 'square', 0.28, frequency * 0.8), index * 70);
    });
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.35, 620);
  }

  dash() {
    this.noiseBurst(0.18, 0.3, 2400);
    this.tone(500, 0.14, 'triangle', 0.2, 900);
  }

  pickup() {
    this.tone(880, 0.09, 'triangle', 0.4);
    window.setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.4), 70);
  }

  pie() {
    [660, 880, 1100, 1320].forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, 0.14, 'triangle', 0.4), index * 80);
    });
  }

  hurt() {
    this.tone(320, 0.25, 'sawtooth', 0.45, 90);
    this.noiseBurst(0.2, 0.35, 900);
  }

  /** Two-note alarm when the farmer spots the turkey. */
  alarm() {
    this.tone(740, 0.14, 'square', 0.3);
    window.setTimeout(() => this.tone(740, 0.14, 'square', 0.3), 180);
  }

  caught() {
    [520, 420, 320, 210].forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, 0.22, 'sawtooth', 0.35), index * 160);
    });
  }

  escaped() {
    [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, 0.22, 'triangle', 0.4), index * 130);
    });
  }

  click() {
    this.tone(700, 0.06, 'triangle', 0.3);
  }

  stage() {
    this.tone(392, 0.12, 'triangle', 0.35);
    window.setTimeout(() => this.tone(523, 0.18, 'triangle', 0.35), 120);
  }
}
