// Procedural Web Audio API vehicle sound synthesizer (engine RPM, gear shift, tire screech, metallic crash)

export class VehicleAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.initialized = false;
    this.masterGain = null;
    this.oscMain = null;
    this.oscSub = null;
    this.oscGrowl = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.screechGain = null;
    this.screechFilter = null;
    this.noiseBuffer = null;
  }

  unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.42 : 0.0;
      this.masterGain.connect(this.ctx.destination);

      // Shared white noise buffer for tire screech & crashes
      const sampleRate = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // Engine harmonic stack
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 320;
      this.engineFilter.Q.value = 3.2;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.22;

      this.oscMain = this.ctx.createOscillator();
      this.oscMain.type = 'sawtooth';
      this.oscMain.frequency.value = 55;

      this.oscSub = this.ctx.createOscillator();
      this.oscSub.type = 'triangle';
      this.oscSub.frequency.value = 27.5;

      this.oscGrowl = this.ctx.createOscillator();
      this.oscGrowl.type = 'square';
      this.oscGrowl.frequency.value = 82.5;

      const growlGain = this.ctx.createGain();
      growlGain.gain.value = 0.25;

      this.oscMain.connect(this.engineFilter);
      this.oscSub.connect(this.engineFilter);
      this.oscGrowl.connect(growlGain);
      growlGain.connect(this.engineFilter);

      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);

      this.oscMain.start();
      this.oscSub.start();
      this.oscGrowl.start();

      // Continuous tire screech source
      const screechSrc = this.ctx.createBufferSource();
      screechSrc.buffer = this.noiseBuffer;
      screechSrc.loop = true;

      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = 'bandpass';
      this.screechFilter.frequency.value = 1450;
      this.screechFilter.Q.value = 9.0;

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0.0;

      screechSrc.connect(this.screechFilter);
      this.screechFilter.connect(this.screechGain);
      this.screechGain.connect(this.masterGain);
      screechSrc.start();

      this.initialized = true;
    } catch (_) {
      // Audio unavailable
    }
  }

  setEnabled(flag) {
    this.enabled = !!flag;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.42 : 0.0, this.ctx.currentTime, 0.05);
    }
  }

  updateEngine(rpm, maxRpm, throttle, slipIntensity, isWrecked, vehiclePitch = 1.0) {
    if (!this.initialized || !this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;

    if (isWrecked) {
      this.engineGain.gain.setTargetAtTime(0.0, now, 0.12);
      this.screechGain.gain.setTargetAtTime(0.0, now, 0.08);
      return;
    }

    const normRpm = Math.max(0.08, Math.min(1.1, rpm / Math.max(1000, maxRpm)));
    const baseFreq = (38 + normRpm * 175) * vehiclePitch;

    this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.04);
    this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.04);
    this.oscGrowl.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.04);

    const cutoff = 180 + normRpm * 1250 + throttle * 650;
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.05);

    const vol = 0.11 + normRpm * 0.16 + throttle * 0.14;
    this.engineGain.gain.setTargetAtTime(vol, now, 0.05);

    const clampedSlip = Math.max(0, Math.min(1, slipIntensity));
    this.screechGain.gain.setTargetAtTime(clampedSlip * 0.24, now, 0.04);
    this.screechFilter.frequency.setTargetAtTime(1150 + clampedSlip * 550, now, 0.05);
  }

  playGearShift() {
    if (!this.initialized || !this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.08);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playImpact(strength) {
    if (!this.initialized || !this.ctx || !this.enabled || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0.1, Math.min(1.0, strength));

    // Low metallic thud
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(125 + clamped * 40, now);
    thud.frequency.exponentialRampToValueAtTime(28, now + 0.22 + clamped * 0.18);
    thudGain.gain.setValueAtTime(0.45 * clamped, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25 + clamped * 0.2);
    thud.connect(thudGain);
    thudGain.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.45);

    // Sheet-metal crunch burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700 + clamped * 1400, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.35);
    filter.Q.value = 1.6;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.55 * clamped, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18 + clamped * 0.32);

    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.55);
  }
}
