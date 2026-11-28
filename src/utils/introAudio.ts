export interface IntroAudioController {
  unlock: () => Promise<boolean>;
  triggerWhoosh: (index: number) => void;
  triggerLetterLock: (index: number) => void;
  triggerFinalImpact: () => void;
  setMuted: (muted: boolean) => void;
  dispose: () => void;
}

export function createIntroAudio(): IntroAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let isMuted = false;
  let noiseBuffer: AudioBuffer | null = null;

  const ensureContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.44;
      masterGain.connect(ctx.destination);

      // Pre-generate 1s white noise buffer for air-rush whooshes
      const sampleRate = ctx.sampleRate;
      noiseBuffer = ctx.createBuffer(1, sampleRate, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  };

  const unlock = async (): Promise<boolean> => {
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    try {
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      if (audioCtx.state === 'running') {
        // Play a zero-gain 1-sample buffer to ensure iOS/Safari & Chromium audio hardware stays awake
        const silentBuf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
        const silentSrc = audioCtx.createBufferSource();
        silentSrc.buffer = silentBuf;
        silentSrc.connect(audioCtx.destination);
        silentSrc.start(0);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const triggerWhoosh = (index: number) => {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain || !noiseBuffer || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = 240 + index * 45;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 4.5, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.85);
    filter.Q.value = 2.4;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    src.start(now);
    src.stop(now + 0.9);
  };

  const triggerLetterLock = (index: number) => {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    const startPitch = 135 + index * 14;
    osc.frequency.setValueAtTime(startPitch, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.28);

    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.34);
  };

  const triggerFinalImpact = () => {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;

    // Deep sub-bass cinema slam
    const boomOsc = audioCtx.createOscillator();
    const boomGain = audioCtx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(124, now);
    boomOsc.frequency.exponentialRampToValueAtTime(30, now + 1.15);

    boomGain.gain.setValueAtTime(0.85, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

    boomOsc.connect(boomGain);
    boomGain.connect(masterGain);
    boomOsc.start(now);
    boomOsc.stop(now + 1.7);

    // Resonant metallic chord sustain
    const freqs = [110.0, 164.81, 220.0, 329.63];
    freqs.forEach((f, idx) => {
      if (!masterGain) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 1.9);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 2.05);
    });
  };

  const setMuted = (muted: boolean) => {
    isMuted = muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.44, ctx.currentTime, 0.04);
    }
  };

  const dispose = () => {
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
      masterGain = null;
      noiseBuffer = null;
    }
  };

  return {
    unlock,
    triggerWhoosh,
    triggerLetterLock,
    triggerFinalImpact,
    setMuted,
    dispose,
  };
}
