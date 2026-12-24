/* Lightweight Web Audio retro cursed SFX synthesizer */
(function () {
  class CursedAudio {
    constructor() {
      this.ctx = null;
      this.enabled = false;
    }

    ensure() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (this.enabled) {
        this.ensure();
        this.tone(420, 0.05, "square", 0.06);
      }
    }

    tone(freq, dur, type = "square", gain = 0.05, endFreq = null) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    noise(dur, gain = 0.05, filterFreq = 1200) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;

      const size = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.4;

      const amp = ctx.createGain();
      const now = ctx.currentTime;
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(amp);
      amp.connect(ctx.destination);
      src.start(now);
    }

    click() {
      this.tone(680, 0.035, "square", 0.035, 320);
    }

    attach() {
      this.tone(330, 0.06, "square", 0.04, 520);
      setTimeout(() => this.tone(660, 0.08, "triangle", 0.045, 880), 55);
    }

    remove() {
      this.tone(420, 0.08, "sawtooth", 0.04, 150);
    }

    dodge() {
      this.tone(540, 0.06, "square", 0.045, 920);
      setTimeout(() => this.tone(720, 0.06, "square", 0.035, 290), 50);
    }

    glitch() {
      this.noise(0.09, 0.055, 1900);
      this.tone(180 + Math.random() * 400, 0.07, "sawtooth", 0.035, 60);
    }

    tick(phase) {
      if (phase >= 3) {
        this.tone(920, 0.045, "square", 0.04, 700);
      } else if (phase === 2) {
        this.tone(520, 0.03, "square", 0.024);
      } else {
        this.tone(310, 0.02, "triangle", 0.015);
      }
    }

    error() {
      this.tone(160, 0.14, "sawtooth", 0.06, 120);
      setTimeout(() => this.tone(125, 0.18, "sawtooth", 0.06, 85), 90);
    }

    stamp() {
      this.noise(0.16, 0.11, 420);
      this.tone(110, 0.22, "sawtooth", 0.09, 38);
    }

    slap() {
      this.noise(0.14, 0.2, 2400);
      this.tone(240, 0.12, "square", 0.12, 45);
      setTimeout(() => this.noise(0.08, 0.12, 900), 45);
    }
  }

  window.CursedAudio = CursedAudio;
})();
