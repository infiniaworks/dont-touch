/* Cute procedural Web Audio synthesizer for Don't Touch */
(function () {
  const STORAGE_MUTE_KEY = 'dont_touch_muted_v1';

  class CuteAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        this.muted = localStorage.getItem(STORAGE_MUTE_KEY) === '1';
      } catch (_) {
        this.muted = false;
      }
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    suspend() {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
        this.ctx.resume().catch(() => {});
      }
    }

    isMuted() {
      return this.muted;
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem(STORAGE_MUTE_KEY, this.muted ? '1' : '0');
      } catch (_) {}
      if (!this.muted) {
        this.unlock();
        this.playPop();
      }
      return this.muted;
    }

    _tone({ freq, endFreq, type = 'sine', duration = 0.12, gain = 0.12, delay = 0 }) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + Math.min(0.015, duration * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playPop() {
      this.unlock();
      this._tone({ freq: 360, endFreq: 680, type: 'sine', duration: 0.09, gain: 0.11 });
    }

    playStart() {
      this.unlock();
      this._tone({ freq: 440, endFreq: 523, type: 'triangle', duration: 0.1, gain: 0.11, delay: 0 });
      this._tone({ freq: 587, endFreq: 784, type: 'sine', duration: 0.16, gain: 0.12, delay: 0.065 });
    }

    playTick() {
      // Very gentle subtle bloop for seconds milestones? kept super soft
      this._tone({ freq: 660, endFreq: 720, type: 'sine', duration: 0.045, gain: 0.025 });
    }

    playBonus() {
      this.unlock();
      // Cheerful cute xylophone chime (+5)
      this._tone({ freq: 659.25, type: 'sine', duration: 0.13, gain: 0.12, delay: 0 });
      this._tone({ freq: 783.99, type: 'sine', duration: 0.13, gain: 0.12, delay: 0.06 });
      this._tone({ freq: 1046.5, type: 'triangle', duration: 0.26, gain: 0.11, delay: 0.12 });
    }

    playPowerUp() {
      this.unlock();
      // Sparkling rising power-up arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this._tone({ freq: n, type: i >= 3 ? 'triangle' : 'sine', duration: 0.16, gain: 0.11, delay: i * 0.045 });
      });
    }

    playSmash(combo = 0) {
      this.unlock();
      const boost = Math.min(combo, 10) * 32;
      this._tone({ freq: 260 + boost, endFreq: 520 + boost, type: 'triangle', duration: 0.1, gain: 0.11 });
      this._tone({ freq: 740 + boost, endFreq: 980 + boost, type: 'sine', duration: 0.08, gain: 0.07, delay: 0.02 });
    }

    playLaser() {
      this.unlock();
      this._tone({ freq: 920, endFreq: 340, type: 'sine', duration: 0.09, gain: 0.085 });
    }

    playPetBoop() {
      this.unlock();
      this._tone({ freq: 420, endFreq: 690, type: 'sine', duration: 0.09, gain: 0.095 });
      this._tone({ freq: 690, endFreq: 560, type: 'triangle', duration: 0.07, gain: 0.055, delay: 0.05 });
    }

    playPetHappy() {
      this.unlock();
      this._tone({ freq: 587.33, type: 'sine', duration: 0.09, gain: 0.09, delay: 0 });
      this._tone({ freq: 880, type: 'sine', duration: 0.14, gain: 0.095, delay: 0.055 });
    }

    playPetGiggle() {
      this.unlock();
      this._tone({ freq: 540, endFreq: 660, type: 'sine', duration: 0.06, gain: 0.075, delay: 0 });
      this._tone({ freq: 620, endFreq: 760, type: 'sine', duration: 0.06, gain: 0.075, delay: 0.065 });
      this._tone({ freq: 700, endFreq: 860, type: 'sine', duration: 0.08, gain: 0.07, delay: 0.13 });
    }

    playPetWake() {
      this.unlock();
      this._tone({ freq: 340, endFreq: 780, type: 'triangle', duration: 0.13, gain: 0.095 });
    }

    playStageUp() {
      this.unlock();
      this._tone({ freq: 523.25, type: 'triangle', duration: 0.11, gain: 0.08, delay: 0 });
      this._tone({ freq: 659.25, type: 'triangle', duration: 0.11, gain: 0.08, delay: 0.08 });
      this._tone({ freq: 783.99, type: 'sine', duration: 0.18, gain: 0.09, delay: 0.16 });
    }

    playHit() {
      this.unlock();
      // Cute soft squishy boop-puff
      this._tone({ freq: 310, endFreq: 115, type: 'sine', duration: 0.22, gain: 0.16, delay: 0 });
      this._tone({ freq: 210, endFreq: 90, type: 'triangle', duration: 0.24, gain: 0.09, delay: 0.03 });
    }

    playNewBest() {
      this.unlock();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._tone({
          freq: n,
          type: idx === notes.length - 1 ? 'triangle' : 'sine',
          duration: idx === notes.length - 1 ? 0.35 : 0.14,
          gain: 0.1,
          delay: 0.18 + idx * 0.08,
        });
      });
    }
  }

  window.DT_Audio = new CuteAudio();
})();
