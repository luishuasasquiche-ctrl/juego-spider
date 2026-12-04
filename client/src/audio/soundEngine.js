// Audio Engine: Real MP3s from /sonido-default + Mic Voice Recording + 5 Voice Tone DSP Effects
export const VOICE_TONE_OPTIONS = [
  { id: 'normal', label: 'Normal' },
  { id: 'demon', label: '👹 Demonio' },
  { id: 'chipmunk', label: '🐿️ Ardilla' },
  { id: 'robot', label: '🤖 Robot' },
  { id: 'ghost', label: '👻 Fantasma' }
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    const raw = localStorage.getItem('sr_volume');
    const saved = raw !== null && raw !== '' ? Number(raw) : NaN;
    this.volume = Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.8;
    this.currentScareAudio = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = Boolean(m);
  }

  setVolume(v) {
    const clamped = Math.max(0, Math.min(1, Number(v)));
    this.volume = clamped;
    localStorage.setItem('sr_volume', String(clamped));
    if (clamped > 0 && this.muted) this.muted = false;
  }

  getVolume() {
    return this.volume;
  }

  effectiveVolume() {
    return this.muted ? 0 : this.volume;
  }

  // Hollow plastic Solo cup clack on wooden table
  playCupDrop(pitchOffset = 0) {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 260 + pitchOffset * 18 + Math.random() * 35;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);

    gain.gain.setValueAtTime(0.22 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playHover() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.04);
    gain.gain.setValueAtTime(0.06 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playHideSpider() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(320 + i * 90, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
      gain.gain.setValueAtTime(0.09 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.045);
    }
  }

  playLiftSuspense() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.72);

    gain.gain.setValueAtTime(0.03 * vol, now);
    gain.gain.linearRampToValueAtTime(0.22 * vol, now + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  playFakeRelief() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.25);
    gain.gain.setValueAtTime(0.09 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playSafeCup() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  playPowerup() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  playBadCard() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [293.66, 277.18, 246.94, 185.0];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.095;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.15 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  playShieldBlock() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);
    gain.gain.setValueAtTime(0.28 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  playImpactThud(boost = 1.0) {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.3);
    gain.gain.setValueAtTime(Math.min(1, 0.45 * boost) * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  // Plays ANY real audio source (mic DataURL OR /sonido-default/*.mp3) with 5 voice tones!
  async playAudioSource(srcUrl, pitch = 'normal', boost = 1.0) {
    const vol = this.effectiveVolume();
    if (vol <= 0 || !srcUrl) return;

    if (this.currentScareAudio) {
      try {
        this.currentScareAudio.pause();
        this.currentScareAudio.currentTime = 0;
      } catch {}
    }

    // Robot & Ghost DSP effects via Web Audio API
    if (pitch === 'robot' || pitch === 'ghost') {
      try {
        const ctx = this.ensureContext();
        const res = await fetch(srcUrl);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf);

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        const outGain = ctx.createGain();
        outGain.gain.value = Math.min(1.4, vol * boost);
        outGain.connect(ctx.destination);

        if (pitch === 'robot') {
          src.playbackRate.value = 1.02;
          const ringGain = ctx.createGain();
          ringGain.gain.value = 0.0;

          const carrier = ctx.createOscillator();
          carrier.type = 'square';
          carrier.frequency.value = 62;
          const carrierDepth = ctx.createGain();
          carrierDepth.gain.value = 0.85;
          carrier.connect(carrierDepth);
          carrierDepth.connect(ringGain.gain);

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1350;
          bp.Q.value = 1.2;

          src.connect(ringGain);
          ringGain.connect(bp);
          bp.connect(outGain);
          const dry = ctx.createGain();
          dry.gain.value = 0.38;
          src.connect(dry);
          dry.connect(outGain);

          carrier.start();
          src.start();
          src.onended = () => {
            try {
              carrier.stop();
            } catch {}
          };
          return;
        }

        if (pitch === 'ghost') {
          src.playbackRate.value = 0.84;
          const delay = ctx.createDelay(1.0);
          delay.delayTime.value = 0.21;
          const fb = ctx.createGain();
          fb.gain.value = 0.48;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 2100;

          delay.connect(lp);
          lp.connect(fb);
          fb.connect(delay);

          src.connect(outGain);
          src.connect(delay);
          delay.connect(outGain);
          src.start();
          return;
        }
      } catch {
        // Fallback to HTML Audio below
      }
    }

    try {
      const audio = new Audio(srcUrl);
      this.currentScareAudio = audio;
      audio.volume = Math.min(1, vol * boost);
      if ('preservesPitch' in audio) audio.preservesPitch = false;
      if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = false;
      if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = false;

      if (pitch === 'demon') audio.playbackRate = 0.7;
      else if (pitch === 'chipmunk') audio.playbackRate = 1.46;
      else if (pitch === 'ghost') audio.playbackRate = 0.84;
      else audio.playbackRate = 1.0;

      await audio.play();
    } catch {
      this.playImpactThud(1.2);
    }
  }

  // Main Scare trigger: plays custom mic recording OR real MP3 from sonido-default!
  async playScare({ audioData, scareUrl, pitch = 'normal', isAISpider = false }) {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;

    this.playImpactThud(isAISpider ? 1.3 : 1.0);
    const source = audioData || scareUrl;
    if (source) {
      await this.playAudioSource(source, isAISpider ? 'normal' : pitch, isAISpider ? 1.25 : 1.05);
    }
  }

  playVictory() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.5, 0.64];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + times[i];
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}

export const soundEngine = new SoundEngine();
