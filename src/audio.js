/* Cute procedural Web Audio synthesizer for Don't Touch */
(function () {
  const STORAGE_MUTE_KEY = 'dont_touch_muted_v1';

  class CuteAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicTimer = null;
      this.musicPlaying = false;
      this.musicStep = 0;
      this.musicLevel = 0;
      this.musicConfig = this._buildLevelMusic(0);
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
      this._clearMusicTimer();
      this.stopSpeech();
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicPlaying && !this.muted && !this.musicTimer) {
        this._scheduleNextBeat();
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
        if (this.musicPlaying && !this.musicTimer) {
          this._scheduleNextBeat();
        }
      } else {
        this._clearMusicTimer();
      }
      return this.muted;
    }

    // ---- Unique Procedural Cozy Music per Level (0..999) ----

    _buildLevelMusic(level) {
      const lv = Math.max(0, Math.min(999, Math.floor(level || 0)));
      let seed = (lv * 2654435761 + 1013904223) >>> 0;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const scales = [
        [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25],
        [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99],
        [246.94, 293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25],
        [349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 783.99, 880.00],
        [220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 493.88, 587.33],
        [329.63, 369.99, 415.30, 493.88, 554.37, 659.25, 739.99, 830.61],
      ];
      const leadTypes = ['sine', 'triangle', 'sine', 'triangle'];
      const scale = scales[Math.floor(rand() * scales.length)];
      const leadWave = leadTypes[Math.floor(rand() * leadTypes.length)];
      const bpm = 96 + Math.floor(rand() * 30) + Math.min(18, Math.floor(lv / 80));
      const stepMs = Math.round((60000 / bpm) / 2);
      const melody = [];
      const bass = [];
      for (let i = 0; i < 8; i++) {
        melody.push(i % 2 === 0 || rand() < 0.62 ? Math.floor(rand() * scale.length) : -1);
        bass.push(i === 0 || i === 4 ? (rand() < 0.5 ? 0 : 2) : -1);
      }
      const transpose = 0.92 + rand() * 0.16;
      return { level: lv, scale, leadWave, stepMs, melody, bass, transpose };
    }

    _clearMusicTimer() {
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }

    startMusic(level = 0) {
      this.musicLevel = level;
      this.musicConfig = this._buildLevelMusic(level);
      this.musicStep = 0;
      this.musicPlaying = true;
      this._clearMusicTimer();
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        this._scheduleNextBeat();
      }
    }

    setMusicLevel(level) {
      const lv = Math.max(0, Math.min(999, Math.floor(level || 0)));
      if (lv === this.musicLevel) return;
      this.musicLevel = lv;
      this.musicConfig = this._buildLevelMusic(lv);
    }

    stopMusic() {
      this.musicPlaying = false;
      this._clearMusicTimer();
      this.stopSpeech();
    }

    _scheduleNextBeat() {
      this._clearMusicTimer();
      if (!this.musicPlaying || this.muted) return;
      const cfg = this.musicConfig;
      const step = this.musicStep % cfg.melody.length;
      if (this.ctx && this.ctx.state === 'running') {
        const noteIdx = cfg.melody[step];
        if (noteIdx >= 0) {
          this._tone({
            freq: cfg.scale[noteIdx] * cfg.transpose,
            type: cfg.leadWave,
            duration: (cfg.stepMs / 1000) * 1.4,
            gain: 0.032,
          });
        }
        const bassIdx = cfg.bass[step];
        if (bassIdx >= 0) {
          this._tone({
            freq: cfg.scale[bassIdx] * cfg.transpose * 0.5,
            type: 'sine',
            duration: (cfg.stepMs / 1000) * 2.6,
            gain: 0.028,
          });
        }
        if (step === 6 && this.musicStep % 16 === 14) {
          this._tone({
            freq: cfg.scale[cfg.scale.length - 1] * cfg.transpose * 2,
            type: 'sine',
            duration: 0.22,
            gain: 0.015,
          });
        }
      }
      this.musicStep += 1;
      this.musicTimer = setTimeout(() => this._scheduleNextBeat(), cfg.stepMs);
    }

    playStoryChime() {
      this.unlock();
      [392.0, 493.88, 587.33, 783.99].forEach((n, i) => {
        this._tone({ freq: n, type: 'sine', duration: 0.22, gain: 0.08, delay: i * 0.09 });
      });
    }

    playEndingFanfare() {
      this.unlock();
      [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5].forEach((n, i) => {
        this._tone({ freq: n, type: i >= 5 ? 'triangle' : 'sine', duration: i === 6 ? 0.65 : 0.2, gain: 0.11, delay: i * 0.11 });
      });
    }

    playCheckpoint() {
      this.unlock();
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this._tone({ freq: n, type: 'triangle', duration: 0.16, gain: 0.095, delay: i * 0.055 });
      });
    }

    playVoiceFile(src, onEnd) {
      this.stopSpeech();
      if (this.muted || !src) return false;
      try {
        const el = new Audio(src);
        el.preload = 'auto';
        el.volume = 0.86;
        this.voiceEl = el;
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          if (this.voiceEl === el) this.voiceEl = null;
          if (typeof onEnd === 'function') onEnd();
        };
        el.addEventListener('ended', done);
        el.addEventListener('error', done);
        const promise = el.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => done());
        }
        return true;
      } catch (_) {
        return false;
      }
    }

    stopSpeech() {
      try {
        if (this.voiceEl) {
          this.voiceEl.pause();
          this.voiceEl.currentTime = 0;
          this.voiceEl = null;
        }
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (_) {}
    }

    speakText(text, langCode, onEnd) {
      this.stopSpeech();
      if (this.muted || !text || !('speechSynthesis' in window)) return false;
      try {
        const utter = new SpeechSynthesisUtterance(String(text));
        utter.lang = langCode || 'en-US';
        utter.rate = 0.94;
        utter.pitch = 1.06;
        utter.volume = 0.88;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const base = String(langCode || 'en-US').toLowerCase().split('-')[0];
        const match =
          voices.find((v) => v.lang && v.lang.toLowerCase() === String(langCode).toLowerCase() && /female|ava|aria|samantha|natural|neural|google/i.test(v.name)) ||
          voices.find((v) => v.lang && v.lang.toLowerCase() === String(langCode).toLowerCase()) ||
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(base));
        if (match) utter.voice = match;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          if (typeof onEnd === 'function') onEnd();
        };
        utter.onend = finish;
        utter.onerror = finish;
        window.speechSynthesis.speak(utter);
        return true;
      } catch (_) {
        return false;
      }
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
