class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem("skyIslandMuted") === "true";
    this.musicTimer = null;
    this.musicStep = 0;
    this.currentLevel = 1;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem("skyIslandMuted", String(this.muted));
    if (this.muted) {
      this.stopMusic();
    } else {
      this.startMusic(this.currentLevel);
    }
    return this.muted;
  }

  _playTone(freq, duration, type = "sine", volume = 0.08, slideTo = null) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this._playTone(280, 0.14, "triangle", 0.09, 540);
  }

  playLand() {
    this._playTone(150, 0.08, "sine", 0.06, 90);
  }

  playOrb() {
    this._playTone(587, 0.1, "sine", 0.08, 880);
    setTimeout(() => this._playTone(880, 0.12, "sine", 0.07, 1174), 55);
  }

  playWin() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this._playTone(n, 0.18, "triangle", 0.09), i * 95);
    });
  }

  playGameOver() {
    const notes = [330, 277, 220];
    notes.forEach((n, i) => {
      setTimeout(() => this._playTone(n, 0.22, "sawtooth", 0.05), i * 110);
    });
  }

  startMusic(levelNumber = 1) {
    this.currentLevel = levelNumber;
    this.stopMusic();
    if (this.muted) return;

    const melodies = {
      1: [262, 330, 392, 523, 392, 330, 294, 392],
      2: [294, 349, 440, 523, 440, 349, 330, 440],
      3: [247, 294, 370, 494, 370, 330, 294, 370]
    };
    const notes = melodies[levelNumber] || melodies[1];
    this.musicStep = 0;

    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const freq = notes[this.musicStep % notes.length];
      this._playTone(freq, 0.26, "sine", 0.028);
      this.musicStep += 1;
    }, 380);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.AudioManager = AudioManager;
