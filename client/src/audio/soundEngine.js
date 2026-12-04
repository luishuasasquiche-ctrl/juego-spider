// Procedural Web Audio SFX Engine + 5 Voice Tones DSP + Loud AI Screamer + Meme Jumpscares
const JUMPSCARE_PRESETS = [
  'fnaf_scream',
  'troll_laugh',
  'prank_moan',
  'vine_boom_x3',
  'red_alert',
  'ai_scream'
];

export const SCARE_PRESET_OPTIONS = [
  { id: 'random', label: '🎲 Jumpscare Random' },
  { id: 'fnaf_scream', label: '🐻 FNAF Grito Brutal' },
  { id: 'troll_laugh', label: '😈 Meme Troll (JAJAJA)' },
  { id: 'prank_moan', label: '😂 Broma Trolleo (¡AAAH!)' },
  { id: 'vine_boom_x3', label: '💀 Vine Boom x3' },
  { id: 'red_alert', label: '🚨 Alerta + Screamer' },
  { id: 'ai_scream', label: '🕷️ Grito IA Extremo' }
];

export const VOICE_TONE_OPTIONS = [
  { id: 'normal', label: 'Normal' },
  { id: 'demon', label: '👹 Demonio' },
  { id: 'chipmunk', label: '🐿️ Ardilla' },
  { id: 'robot', label: '🤖 Robot' },
  { id: 'ghost', label: '👻 Fantasma' }
];

// Helper: Distortion waveshaper curve for loud punchy screamers
function makeDistortionCurve(amount = 60) {
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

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

  // Quiet fake-relief click before delayed spider ambush!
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
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.32);
    gain.gain.setValueAtTime(Math.min(1, 0.5 * boost) * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  // JUMPSCARE & MEME SYNTHESIZER (FNAF, Troll, Prank Vocal, Vine Boom x3, Red Alert, Extreme AI Scream!)
  playPresetScare(preset = 'random', pitch = 'normal') {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const chosen =
      preset === 'random' || !JUMPSCARE_PRESETS.includes(preset)
        ? JUMPSCARE_PRESETS[Math.floor(Math.random() * JUMPSCARE_PRESETS.length)]
        : preset;

    const pitchMult =
      pitch === 'demon'
        ? 0.72
        : pitch === 'chipmunk'
          ? 1.45
          : pitch === 'ghost'
            ? 0.86
            : 1.0;

    // 1. ULTRA-LOUD AI SCREAM (Piercing distorted horror banshee + sub slam!)
    if (chosen === 'ai_scream') {
      this.playImpactThud(1.35);
      const shaper = ctx.createWaveShaper();
      shaper.curve = makeDistortionCurve(95);
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.85 * vol, now);
      master.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      shaper.connect(master);
      master.connect(ctx.destination);

      // Formant shriek oscillators with wild FM vibrato!
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 34;
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfo.start(now);
      lfo.stop(now + 1.25);

      [520, 890, 1280, 1860, 2450].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(f * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.32 * pitchMult, now + 0.16);
        osc.frequency.exponentialRampToValueAtTime(f * 0.62 * pitchMult, now + 1.15);
        lfoGain.connect(osc.frequency);
        g.gain.setValueAtTime(0.26, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc.connect(g);
        g.connect(shaper);
        osc.start(now);
        osc.stop(now + 1.22);
      });

      // Loud filtered scream noise layer
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.9, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.4));
      const n = ctx.createBufferSource();
      n.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, now);
      bp.Q.value = 1.5;
      const ng = ctx.createGain();
      ng.gain.value = 0.55;
      n.connect(bp);
      bp.connect(ng);
      ng.connect(shaper);
      n.start(now);
      return;
    }

    // 2. FNAF SCREAMER (Classic metallic animatronic screech + roar!)
    if (chosen === 'fnaf_scream') {
      this.playImpactThud(1.25);
      const shaper = ctx.createWaveShaper();
      shaper.curve = makeDistortionCurve(85);
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.75 * vol, now);
      master.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
      shaper.connect(master);
      master.connect(ctx.destination);

      [195, 211, 415, 740, 1110, 1690].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx < 2 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(f * pitchMult, now);
        osc.frequency.linearRampToValueAtTime(f * 1.18 * pitchMult, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(f * 0.55 * pitchMult, now + 0.95);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        osc.connect(g);
        g.connect(shaper);
        osc.start(now);
        osc.stop(now + 1.02);
      });

      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.65, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.22));
      const n = ctx.createBufferSource();
      n.buffer = buf;
      const ng = ctx.createGain();
      ng.gain.value = 0.52;
      n.connect(ng);
      ng.connect(shaper);
      n.start(now);
      return;
    }

    // 3. MEME TROLL LAUGH ("HE-HE-HE-HAAA!" chaotic staccato troll burst + slam)
    if (chosen === 'troll_laugh') {
      this.playImpactThud(1.0);
      const syllables = [
        { t: 0.0, f: 420, d: 0.11 },
        { t: 0.14, f: 480, d: 0.11 },
        { t: 0.28, f: 540, d: 0.11 },
        { t: 0.42, f: 620, d: 0.14 },
        { t: 0.58, f: 390, d: 0.42 }
      ];
      syllables.forEach((s) => {
        const osc = ctx.createOscillator();
        const formant1 = ctx.createBiquadFilter();
        const formant2 = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(s.f * pitchMult, now + s.t);
        osc.frequency.exponentialRampToValueAtTime(s.f * 0.82 * pitchMult, now + s.t + s.d);

        formant1.type = 'bandpass';
        formant1.frequency.value = 820;
        formant1.Q.value = 3.2;
        formant2.type = 'bandpass';
        formant2.frequency.value = 1850;
        formant2.Q.value = 3.5;

        g.gain.setValueAtTime(0.55 * vol, now + s.t);
        g.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.d);

        osc.connect(formant1);
        osc.connect(formant2);
        formant1.connect(g);
        formant2.connect(g);
        g.connect(ctx.destination);
        osc.start(now + s.t);
        osc.stop(now + s.t + s.d + 0.02);
      });
      return;
    }

    // 4. BROMA TROLLEO ("¡AAAHH~ OOHH!" over-the-top cartoon prank vocal burst)
    if (chosen === 'prank_moan') {
      this.playImpactThud(0.8);
      const waves = [
        { start: 0.0, dur: 0.48, fStart: 420, fPeak: 660, fEnd: 330, f1: 820, f2: 1250 },
        { start: 0.52, dur: 0.58, fStart: 500, fPeak: 760, fEnd: 290, f1: 720, f2: 1120 }
      ];
      waves.forEach((w) => {
        const osc = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(w.fStart * pitchMult, now + w.start);
        osc.frequency.linearRampToValueAtTime(w.fPeak * pitchMult, now + w.start + w.dur * 0.35);
        osc.frequency.exponentialRampToValueAtTime(w.fEnd * pitchMult, now + w.start + w.dur);

        vib.frequency.value = 6.5;
        vibG.gain.value = 22;
        vib.connect(vibG);
        vibG.connect(osc.frequency);

        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = w.f1;
        bp1.Q.value = 4.2;

        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = w.f2;
        bp2.Q.value = 5.0;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.01, now + w.start);
        g.gain.linearRampToValueAtTime(0.85 * vol, now + w.start + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + w.start + w.dur);

        osc.connect(bp1);
        osc.connect(bp2);
        bp1.connect(g);
        bp2.connect(g);
        g.connect(ctx.destination);

        vib.start(now + w.start);
        vib.stop(now + w.start + w.dur + 0.02);
        osc.start(now + w.start);
        osc.stop(now + w.start + w.dur + 0.02);
      });
      return;
    }

    // 5. VINE BOOM x3 (Triple rapid bass-boosted jumpscare!)
    if (chosen === 'vine_boom_x3') {
      [0, 0.28, 0.56].forEach((offset, idx) => {
        const t = now + offset;
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime((125 - idx * 8) * pitchMult, t);
        sub.frequency.exponentialRampToValueAtTime(24, t + 0.55);
        subGain.gain.setValueAtTime(0.95 * vol, t);
        subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        sub.connect(subGain);
        subGain.connect(ctx.destination);
        sub.start(t);
        sub.stop(t + 0.68);
      });
      return;
    }

    // 6. RED ALERT + SCREAMER (Loud airhorn/klaxon into screech!)
    this.playImpactThud(1.1);
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.24;
      osc.frequency.setValueAtTime(740 * pitchMult, t);
      osc.frequency.linearRampToValueAtTime(1180 * pitchMult, t + 0.12);
      osc.frequency.linearRampToValueAtTime(660 * pitchMult, t + 0.22);
      g.gain.setValueAtTime(0.32 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    }
  }

  // Plays either a custom recorded voice (5 DSP tones!) OR a Jumpscare Meme preset
  async playScare({ audioData, preset = 'random', pitch = 'normal', isAISpider = false }) {
    const vol = this.effectiveVolume();
    if (vol <= 0) return;

    if (isAISpider) {
      this.playPresetScare('ai_scream', 'normal');
      return;
    }

    if (!audioData || (preset && preset !== 'custom')) {
      this.playPresetScare(preset || 'random', pitch);
      return;
    }

    this.playImpactThud(1.15);

    if (pitch === 'robot' || pitch === 'ghost') {
      try {
        const ctx = this.ensureContext();
        const res = await fetch(audioData);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf);

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        const outGain = ctx.createGain();
        outGain.gain.value = Math.min(1.3, vol * 1.2);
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
        // Fallback below
      }
    }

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

      audio.play().catch(() => this.playPresetScare('fnaf_scream', pitch));
    } catch {
      this.playPresetScare('fnaf_scream', pitch);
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
