/* Cute procedural Web Audio synthesizer for Don't Touch */
(function () {
  const STORAGE_MUTE_KEY = 'dont_touch_muted_v1';
  const STORAGE_MUSIC_TRACK_KEY = 'dont_touch_music_track_v1';

  const MUSIC_TRACKS = [
    { id: 'auto', name: 'Auto (by World)', icon: '✨' },
    { id: 'pastel', name: 'Pastel Lullaby', icon: '🌸', scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33], leadWave: 'sine', stepMs: 280, melody: [0, 2, 4, 5, 4, 2, 3, -1], bass: [0, -1, -1, -1, 3, -1, -1, -1], transpose: 1.0 },
    { id: 'cloud', name: 'Cloud Breeze', icon: '☁️', scale: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25], leadWave: 'sine', stepMs: 260, melody: [0, -1, 2, 4, 6, 4, 2, 1], bass: [0, -1, -1, -1, 2, -1, -1, -1], transpose: 1.02 },
    { id: 'sakura', name: 'Sakura Chimes', icon: '🎐', scale: [329.63, 369.99, 392.0, 493.88, 523.25, 659.25, 739.99], leadWave: 'triangle', stepMs: 295, melody: [0, 3, 4, -1, 5, 4, 3, 1], bass: [0, -1, -1, -1, 4, -1, -1, -1], transpose: 1.0 },
    { id: 'starlight', name: 'Starlight Synth', icon: '⭐', scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25], leadWave: 'triangle', stepMs: 230, melody: [0, 4, 3, 5, 6, 4, 2, 4], bass: [0, -1, 2, -1, 4, -1, 3, -1], transpose: 1.05 },
    { id: 'coral', name: 'Coral Bounce', icon: '🌊', scale: [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99], leadWave: 'sine', stepMs: 215, melody: [0, 2, 3, 5, 3, 4, 2, -1], bass: [0, -1, 3, -1, 2, -1, 4, -1], transpose: 0.96 },
    { id: 'off', name: 'Music Off', icon: '🔇' },
  ];

  class CuteAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicTimer = null;
      this.musicPlaying = false;
      this.musicStep = 0;
      this.musicLevel = 0;
      this.musicTrack = 'auto';
      this.voiceEl = null;
      this.voiceHandlers = null;
      try {
        const savedTrack = localStorage.getItem(STORAGE_MUSIC_TRACK_KEY);
        if (savedTrack && MUSIC_TRACKS.some((t) => t.id === savedTrack)) {
          this.musicTrack = savedTrack;
        }
      } catch (_) {}
      this.musicConfig = this._resolveMusicConfig(0);
      try {
        this.muted = localStorage.getItem(STORAGE_MUTE_KEY) === '1';
      } catch (_) {
        this.muted = false;
      }
    }

    getMusicTracks() {
      return MUSIC_TRACKS.map((t) => ({ id: t.id, name: t.name, icon: t.icon }));
    }

    getMusicTrack() {
      return this.musicTrack || 'auto';
    }

    setMusicTrack(trackId, preview = false) {
      const valid = MUSIC_TRACKS.some((t) => t.id === trackId) ? trackId : 'auto';
      this.musicTrack = valid;
      try { localStorage.setItem(STORAGE_MUSIC_TRACK_KEY, valid); } catch (_) {}
      if (valid === 'off') {
        this._clearMusicTimer();
        if (preview) this.musicPlaying = false;
        return valid;
      }
      this.musicConfig = this._resolveMusicConfig(this.musicLevel);
      if (preview) {
        this.unlock();
        this.musicStep = 0;
        this.musicPlaying = true;
        this._clearMusicTimer();
        if (!this.muted) this._scheduleNextBeat();
      }
      return valid;
    }

    _resolveMusicConfig(level) {
      const preset = MUSIC_TRACKS.find((t) => t.id === this.musicTrack && t.scale);
      if (preset) {
        return {
          level: 0,
          scale: preset.scale,
          leadWave: preset.leadWave,
          stepMs: preset.stepMs,
          melody: preset.melody,
          bass: preset.bass,
          transpose: preset.transpose,
        };
      }
      return this._buildLevelMusic(level);
    }

    _ensureVoiceEl() {
      if (!this.voiceEl && typeof Audio !== 'undefined') {
        const el = new Audio();
        el.preload = 'auto';
        el.volume = 0.9;
        el.playsInline = true;
        this.voiceEl = el;
      }
      return this.voiceEl;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      this._ensureVoiceEl();
      try {
        if ('speechSynthesis' in window && window.speechSynthesis.getVoices) {
          window.speechSynthesis.getVoices();
        }
      } catch (_) {}
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          if (this.musicPlaying && !this.muted && !this.musicTimer && this.musicTrack !== 'off') {
            this._scheduleNextBeat();
          }
        }).catch(() => {});
      } else if (this.ctx && this.ctx.state === 'running' && this.musicPlaying && !this.muted && !this.musicTimer && this.musicTrack !== 'off') {
        this._scheduleNextBeat();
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
      this.musicConfig = this._resolveMusicConfig(level);
      this.musicStep = 0;
      if (this.musicTrack === 'off') {
        this.musicPlaying = false;
        this._clearMusicTimer();
        return;
      }
      this.musicPlaying = true;
      this._clearMusicTimer();
      if (!this.muted && this.ctx) {
        if (this.ctx.state === 'running') {
          this._scheduleNextBeat();
        } else if (this.ctx.state === 'suspended') {
          this.ctx.resume().then(() => {
            if (this.musicPlaying && !this.muted && !this.musicTimer && this.musicTrack !== 'off') {
              this._scheduleNextBeat();
            }
          }).catch(() => {});
        }
      }
    }

    setMusicLevel(level) {
      const lv = Math.max(0, Math.min(999, Math.floor(level || 0)));
      if (lv === this.musicLevel) return;
      this.musicLevel = lv;
      if (this.musicTrack === 'auto') {
        this.musicConfig = this._buildLevelMusic(lv);
      }
    }

    stopMusic() {
      this.musicPlaying = false;
      this._clearMusicTimer();
      this.stopSpeech();
    }

    _scheduleNextBeat() {
      this._clearMusicTimer();
      if (!this.musicPlaying || this.muted || this.musicTrack === 'off') return;
      const cfg = this.musicConfig;
      const step = this.musicStep % cfg.melody.length;
      if (this.ctx && this.ctx.state === 'running') {
        // Gently duck cozy background music while the storyteller voiceover is speaking
        const voiceActive = Boolean((this.voiceEl && !this.voiceEl.paused && !this.voiceEl.ended) || ('speechSynthesis' in window && window.speechSynthesis.speaking));
        const duck = voiceActive ? 0.48 : 1.0;
        const noteIdx = cfg.melody[step];
        if (noteIdx >= 0) {
          this._tone({
            freq: cfg.scale[noteIdx] * cfg.transpose,
            type: cfg.leadWave,
            duration: (cfg.stepMs / 1000) * 1.4,
            gain: 0.044 * duck,
          });
        }
        const bassIdx = cfg.bass[step];
        if (bassIdx >= 0) {
          this._tone({
            freq: cfg.scale[bassIdx] * cfg.transpose * 0.5,
            type: 'sine',
            duration: (cfg.stepMs / 1000) * 2.6,
            gain: 0.036 * duck,
          });
        }
        if (step === 6 && this.musicStep % 16 === 14) {
          this._tone({
            freq: cfg.scale[cfg.scale.length - 1] * cfg.transpose * 2,
            type: 'sine',
            duration: 0.22,
            gain: 0.02 * duck,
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

    playVoiceFile(src, onEnd, fallbackText, fallbackLang) {
      this.stopSpeech();
      if (this.muted || !src) return false;
      try {
        const el = this._ensureVoiceEl();
        if (!el) {
          return fallbackText ? this.speakText(fallbackText, fallbackLang || 'en-US', onEnd) : false;
        }
        let finished = false;
        const clearHandlers = () => {
          if (this.voiceHandlers) {
            el.removeEventListener('ended', this.voiceHandlers.onEnded);
            el.removeEventListener('error', this.voiceHandlers.onError);
            this.voiceHandlers = null;
          }
        };
        const tryFallback = () => {
          if (finished) return;
          finished = true;
          clearHandlers();
          if (fallbackText && !this.muted && this.speakText(fallbackText, fallbackLang || 'en-US', onEnd)) {
            return;
          }
          if (typeof onEnd === 'function') onEnd();
        };
        const onEnded = () => {
          if (finished) return;
          finished = true;
          clearHandlers();
          if (typeof onEnd === 'function') onEnd();
        };
        const onError = () => tryFallback();
        this.voiceHandlers = { onEnded, onError };
        el.addEventListener('ended', onEnded);
        el.addEventListener('error', onError);
        el.src = src;
        el.currentTime = 0;
        el.volume = 0.9;
        const promise = el.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => tryFallback());
        }
        return true;
      } catch (_) {
        return fallbackText ? this.speakText(fallbackText, fallbackLang || 'en-US', onEnd) : false;
      }
    }

    stopSpeech() {
      try {
        if (this.voiceEl) {
          if (this.voiceHandlers) {
            this.voiceEl.removeEventListener('ended', this.voiceHandlers.onEnded);
            this.voiceEl.removeEventListener('error', this.voiceHandlers.onError);
            this.voiceHandlers = null;
          }
          this.voiceEl.pause();
          try { this.voiceEl.currentTime = 0; } catch (_) {}
        }
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (_) {}
    }

    _pickBestVoice(langCode) {
      if (!('speechSynthesis' in window) || !window.speechSynthesis.getVoices) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;
      const targetFull = String(langCode || 'en-US').toLowerCase();
      const targetBase = targetFull.split('-')[0];

      // Curated warm, natural, soft storyteller female voice names per language
      const PREFERRED = {
        en: /ava|aria|jenny|emma|samantha|sonia|natasha|allison|claire|karen|moira|tessa/i,
        id: /gadis|damayanti|id-id-x-idc|id-id-x-ide|google bahasa indonesia/i,
        ms: /yasmin|amira|ms-my-x-|google bahasa melayu/i,
        es: /dalia|paulina|sabina|monica|paloma|elena|camila|salome|google español/i,
        pt: /francisca|luciana|camila|maria|raquel|google português/i,
        ja: /nanami|haruka|kyoko|o-ren|ayumi|sayaka|google 日本語/i,
        ko: /sunhi|yuna|heami|ji-?min|google 한국의/i,
        zh: /xiaoxiao|xiaoyi|ting-?ting|huihui|mei-?jia|google 普通话/i,
        th: /premwadee|kanya|niwat|google ภาษาไทย/i,
        vi: /hoaimy|linh|vi-vn-x-|google tiếng việt/i,
        fr: /denise|amelie|audrey|hortense|celine|julie|google français/i,
        de: /katja|amala|anna|hedda|vicki|petra|google deutsch/i,
      };
      const prefRe = PREFERRED[targetBase] || /female|soft|natural|neural/i;
      const badRe = /espeak|festival|novelty|bad news|good news|bells|boing|bubbles|cellos|deranged|fred|albert|ralph|zarvox|whisper|trinoids|organ|hysterical|jester|superstar|wobble|bahh/i;
      const maleDesktopRe = /\b(david|mark|george|richard|paul|james|stefan|pablo|daniel|arthur|thomas|henrik|reed|rocko|eddy|grandpa)\b/i;

      let best = null;
      let bestScore = -999;
      for (let i = 0; i < voices.length; i++) {
        const v = voices[i];
        const vl = String(v.lang || '').toLowerCase();
        const vn = String(v.name || '');
        if (!vl) continue;

        let score = 0;
        if (vl === targetFull) score += 60;
        else if (vl.replace('_', '-') === targetFull) score += 58;
        else if (vl.startsWith(targetBase + '-') || vl === targetBase) score += 40;
        else continue; // Strict language match so it never reads foreign words in the wrong language!

        if (badRe.test(vn)) score -= 120;
        if (maleDesktopRe.test(vn)) score -= 22;
        if (prefRe.test(vn)) score += 45;
        if (/natural|neural|online|wavenet|multilingual/i.test(vn)) score += 35;
        if (/enhanced|premium|siri/i.test(vn)) score += 28;
        if (/google/i.test(vn)) score += 22;
        if (/female|woman|girl|soft|warm/i.test(vn)) score += 18;
        if (v.localService === false) score += 8; // Cloud neural voices sound much softer & more natural!

        if (score > bestScore) {
          bestScore = score;
          best = v;
        }
      }
      return best;
    }

    speakText(text, langCode, onEnd) {
      this.stopSpeech();
      if (this.muted || !text || !('speechSynthesis' in window)) return false;
      const cleanText = String(text).replace(/\s+/g, ' ').trim();
      if (!cleanText) return false;

      const base = String(langCode || 'en-US').toLowerCase().split('-')[0];
      const doSpeak = () => {
        if (this.muted) return;
        try {
          const utter = new SpeechSynthesisUtterance(cleanText);
          utter.lang = langCode || 'en-US';
          // Cozy, gentle, soft storytelling cadence (slightly calmer for tonal/syllabic languages)
          utter.rate = (base === 'ja' || base === 'zh' || base === 'th') ? 0.86 : 0.91;
          utter.pitch = 1.04;
          utter.volume = 0.92;
          const match = this._pickBestVoice(langCode);
          if (match) {
            utter.voice = match;
            utter.lang = match.lang || langCode;
          }
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            if (typeof onEnd === 'function') onEnd();
          };
          utter.onend = finish;
          utter.onerror = finish;
          window.speechSynthesis.speak(utter);
        } catch (_) {
          if (typeof onEnd === 'function') onEnd();
        }
      };

      // Chrome/Android WebView often populates getVoices() asynchronously on first call
      const voicesNow = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      if (!voicesNow || !voicesNow.length) {
        let started = false;
        const kick = () => {
          if (started) return;
          started = true;
          doSpeak();
        };
        try { window.speechSynthesis.addEventListener('voiceschanged', kick, { once: true }); } catch (_) {}
        setTimeout(kick, 320);
      } else {
        doSpeak();
      }
      return true;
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
