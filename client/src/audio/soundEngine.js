// Procedural Web Audio SFX Engine + 5 Voice Tones DSP + Meme/Screamer Presets
const MEME_PRESETS = ['fnaf', 'vine_boom', 'fail_horn', 'alarm', 'duck_boing', 'banshee'];

export const SCARE_PRESET_OPTIONS = [
  { id: 'random', label: '🎲 Meme / Screamer Random' },
  { id: 'fnaf', label: '😱 Screamer Terror' },
  { id: 'vine_boom', label: '💥 Vine Boom' },
  { id: 'fail_horn', label: '🎺 Trompeta Fail' },
  { id: 'alarm', label: '🚨 Alarma Caos' },
  { id: 'duck_boing', label: '🦆 Pato Boing' },
  { id: 'banshee', label: '💀 Grito Fantasma' }
];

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
      gain.gain.setValueAtTime(0.13 * vol, t);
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

  playImpactThud() {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    gain.gain.setValueAtTime(0.42 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  // Built-in Meme & Screamer Synthesizer!
  playPresetScare(preset = 'random', pitch = 'normal') {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const chosen =
      preset === 'random' || !MEME_PRESETS.includes(preset)
        ? MEME_PRESETS[Math.floor(Math.random() * MEME_PRESETS.length)]
        : preset;

    const pitchMult =
      pitch === 'demon'
        ? 0.68
        : pitch === 'chipmunk'
          ? 1.48
          : pitch === 'ghost'
            ? 0.85
            : 1.0;

    if (chosen === 'vine_boom') {
      // Iconic ultra-deep cinematic Vine Boom!
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(115 * pitchMult, now);
      sub.frequency.exponentialRampToValueAtTime(26, now + 0.85);
      subGain.gain.setValueAtTime(0.95 * vol, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 1.2);

      // Punch transient
      const punch = ctx.createOscillator();
      const pGain = ctx.createGain();
      punch.type = 'triangle';
      punch.frequency.setValueAtTime(220, now);
      punch.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      pGain.gain.setValueAtTime(0.55 * vol, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      punch.connect(pGain);
      pGain.connect(ctx.destination);
      punch.start(now);
      punch.stop(now + 0.18);
      return;
    }

    if (chosen === 'fail_horn') {
      // Sad Trombone Meme (Wah-wah-wah-waaaah)
      const seq = [
        { f: 311.13, t: 0, d: 0.25 },
        { f: 293.66, t: 0.27, d: 0.25 },
        { f: 277.18, t: 0.54, d: 0.25 },
        { f: 261.63, t: 0.81, d: 0.72, slideTo: 233.08 }
      ];
      seq.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, now + n.t);
        osc.frequency.setValueAtTime(n.f * pitchMult, now + n.t);
        if (n.slideTo) {
          osc.frequency.linearRampToValueAtTime(n.slideTo * pitchMult, now + n.t + n.d);
        }
        gain.gain.setValueAtTime(0.22 * vol, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.03);
      });
      return;
    }

    if (chosen === 'alarm') {
      // Chaotic emergency klaxon siren!
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        const t = now + i * 0.22;
        osc.frequency.setValueAtTime(640 * pitchMult, t);
        osc.frequency.linearRampToValueAtTime(980 * pitchMult, t + 0.11);
        osc.frequency.linearRampToValueAtTime(620 * pitchMult, t + 0.2);
        gain.gain.setValueAtTime(0.18 * vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.22);
      }
      return;
    }

    if (chosen === 'duck_boing') {
      // Rubber duck quack + giant cartoon BOING!
      const quack = ctx.createOscillator();
      const qGain = ctx.createGain();
      quack.type = 'sawtooth';
      quack.frequency.setValueAtTime(620 * pitchMult, now);
      quack.frequency.exponentialRampToValueAtTime(340 * pitchMult, now + 0.18);
      qGain.gain.setValueAtTime(0.25 * vol, now);
      qGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      quack.connect(qGain);
      qGain.connect(ctx.destination);
      quack.start(now);
      quack.stop(now + 0.22);

      const boing = ctx.createOscillator();
      const bGain = ctx.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(180 * pitchMult, now + 0.18);
      boing.frequency.exponentialRampToValueAtTime(680 * pitchMult, now + 0.45);
      boing.frequency.exponentialRampToValueAtTime(240 * pitchMult, now + 0.72);
      boing.frequency.exponentialRampToValueAtTime(520 * pitchMult, now + 0.92);
      bGain.gain.setValueAtTime(0.32 * vol, now + 0.18);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      boing.connect(bGain);
      bGain.connect(ctx.destination);
      boing.start(now + 0.18);
      boing.stop(now + 1.02);
      return;
    }

    if (chosen === 'banshee') {
      // Eerie Ghost Banshee Shriek with delay echo
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.18;
      const fb = ctx.createGain();
      fb.gain.value = 0.45;
      delay.connect(fb);
      fb.connect(delay);

      const master = ctx.createGain();
      master.gain.value = 0.24 * vol;
      delay.connect(master);
      master.connect(ctx.destination);

      [420, 635, 1180].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.65 * pitchMult, now + 0.35);
        osc.frequency.exponentialRampToValueAtTime(f * 0.7 * pitchMult, now + 0.95);
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(g);
        g.connect(master);
        g.connect(delay);
        osc.start(now);
        osc.stop(now + 1.0);
      });
      return;
    }

    // Default 'fnaf': intense dissonant horror screamer + metallic noise burst!
    [220, 237, 466, 632, 945, 1320].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(f * pitchMult * 0.58, now + 0.75);

      gain.gain.setValueAtTime(0.15 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.82);
    });

    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.38 * vol, now);
    noise.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  // Plays either a custom recorded voice (with 5 Web Audio DSP tones!) OR a Meme/Screamer preset
  async playScare({ audioData, preset = 'random', pitch = 'normal' }) {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;

    if (!audioData || (preset && preset !== 'custom')) {
      this.playPresetScare(preset || 'random', pitch);
      return;
    }

    this.playImpactThud();

    // For 'robot' and 'ghost' tones, run through real Web Audio DSP nodes!
    if (pitch === 'robot' || pitch === 'ghost') {
      try {
        const ctx = this.ensureContext();
        const res = await fetch(audioData);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf);

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        const outGain = ctx.createGain();
        outGain.gain.value = Math.min(1.25, vol * 1.15);
        outGain.connect(ctx.destination);

        if (pitch === 'robot') {
          // Metallic Ring-Modulator Robot Voice!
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
          // Blend slight dry signal so words remain funny & intelligible
          const dry = ctx.createGain();
          dry.gain.value = 0.35;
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
          // Spooky Haunted Echo Ghost Voice!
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
        // Fallback to standard HTML Audio below if decode fails
      }
    }

    // Standard fast playback for normal / demon / chipmunk
    try {
      const audio = new Audio(audioData);
      audio.volume = Math.min(1, vol);
      if ('preservesPitch' in audio) audio.preservesPitch = false;
      if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = false;
      if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = false;

      if (pitch === 'demon') audio.playbackRate = 0.7;
      else if (pitch === 'chipmunk') audio.playbackRate = 1.46;
      else if (pitch === 'ghost') audio.playbackRate = 0.84;
      else audio.playbackRate = 1.0;

      audio.play().catch(() => this.playPresetScare('fnaf', pitch));
    } catch {
      this.playPresetScare('fnaf', pitch);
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
