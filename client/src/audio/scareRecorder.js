// Microphone Scare Recorder ("Record Your Own Scare!")
export class ScareRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.chunks = [];
    this.stream = null;
    this.stopTimeout = null;
  }

  async start(maxDurationMs = 3500, onLevel, onComplete, onError) {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Optional volume meter for live waveform bar
      let analyser = null;
      let animId = null;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const src = ctx.createMediaStreamSource(this.stream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!this.mediaRecorder || this.mediaRecorder.state !== 'recording') {
            ctx.close().catch(() => {});
            return;
          }
          analyser.getByteTimeDomainData(data);
          let max = 0;
          for (let i = 0; i < data.length; i++) {
            const v = Math.abs(data[i] - 128) / 128;
            if (v > max) max = v;
          }
          if (onLevel) onLevel(Math.min(1, max * 2.2));
          animId = requestAnimationFrame(tick);
        };
        animId = requestAnimationFrame(tick);
      } catch {
        // Ignore visualizer failure
      }

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(
        this.stream,
        mimeType ? { mimeType, audioBitsPerSecond: 32000 } : undefined
      );

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.chunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => {
        if (animId) cancelAnimationFrame(animId);
        this.cleanupStream();
        const blob = new Blob(this.chunks, { type: mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (onComplete) onComplete(reader.result);
        };
        reader.readAsDataURL(blob);
      };

      this.mediaRecorder.start();
      this.stopTimeout = setTimeout(() => {
        this.stop();
      }, maxDurationMs);
    } catch (err) {
      this.cleanupStream();
      if (onError) {
        onError(
          err?.name === 'NotAllowedError'
            ? 'Permiso de micrófono denegado. Habilítalo en tu navegador.'
            : 'No se encontró un micrófono disponible.'
        );
      }
    }
  }

  stop() {
    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }

  cleanupStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }
}
