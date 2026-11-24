// Web Audio API Synthesizer for 8-bit Retro RPG Sound Effects & Looping BGM

// Standard 12-TET Note Frequency Map (Hz)
const NOTE_FREQS: Record<string, number> = {
  // Octave 2
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  // Octave 3
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  // Octave 4
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  // Octave 5
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  // Octave 6
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  F6: 1396.91,
  G6: 1567.98,
};

const BGM_TEMPO = 116; // BPM
const TOTAL_BGM_STEPS = 256; // 16 bars * 16 steps (sixteenth-note resolution)

// Authentic Pokemon / Zelda town theme: Lead Square Channel (Pulse 1)
const LEAD_PATTERN: string[] = [
  // Bar 1 (C Major - Bright, welcoming entrance)
  "C5",
  "~",
  "E5",
  "~",
  "G5",
  "~",
  "C6",
  "~",
  "~",
  "~",
  "B5",
  "~",
  "A5",
  "~",
  "G5",
  "~",
  // Bar 2 (C / Em - Melodic cadence)
  "G5",
  "~",
  "E5",
  "~",
  "D5",
  "~",
  "C5",
  "~",
  "D5",
  "~",
  "E5",
  "~",
  "D5",
  "~",
  "~",
  "~",
  // Bar 3 (F Major - Warm pastoral sweep)
  "F5",
  "~",
  "A5",
  "~",
  "C6",
  "~",
  "~",
  "~",
  "B5",
  "~",
  "A5",
  "~",
  "G5",
  "~",
  "F5",
  "~",
  // Bar 4 (G Major - Dominant pause)
  "E5",
  "~",
  "F5",
  "~",
  "G5",
  "~",
  "~",
  "~",
  "D5",
  "~",
  "~",
  "~",
  "",
  "",
  "",
  "",
  // Bar 5 (C Major - Jubilant flourish variation)
  "C5",
  "~",
  "E5",
  "~",
  "G5",
  "~",
  "C6",
  "~",
  "~",
  "~",
  "B5",
  "~",
  "C6",
  "~",
  "D6",
  "~",
  // Bar 6 (Am - Rising high crest)
  "E6",
  "~",
  "~",
  "~",
  "D6",
  "~",
  "C6",
  "~",
  "B5",
  "~",
  "A5",
  "~",
  "G5",
  "~",
  "~",
  "~",
  // Bar 7 (F -> G - Playful sixteenth step-up)
  "A5",
  "~",
  "B5",
  "~",
  "C6",
  "~",
  "D6",
  "~",
  "B5",
  "~",
  "G5",
  "~",
  "A5",
  "~",
  "B5",
  "~",
  // Bar 8 (C Cadence - Half-measure rest before B-section)
  "C6",
  "~",
  "~",
  "~",
  "~",
  "~",
  "~",
  "~",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  // Bar 9 (Section B - A-minor nostalgic warmth)
  "E5",
  "~",
  "A5",
  "~",
  "C6",
  "~",
  "~",
  "~",
  "B5",
  "~",
  "A5",
  "~",
  "B5",
  "~",
  "C6",
  "~",
  // Bar 10 (F Major - Lyrical bell tones)
  "A5",
  "~",
  "~",
  "~",
  "F5",
  "~",
  "~",
  "~",
  "C6",
  "~",
  "~",
  "~",
  "A5",
  "~",
  "~",
  "~",
  // Bar 11 (Dm - Pensive walking phrase)
  "D5",
  "~",
  "F5",
  "~",
  "A5",
  "~",
  "D6",
  "~",
  "~",
  "~",
  "C6",
  "~",
  "B5",
  "~",
  "A5",
  "~",
  // Bar 12 (G Major - Dynamic ascending build-up)
  "B5",
  "~",
  "G5",
  "~",
  "D5",
  "~",
  "G5",
  "~",
  "B5",
  "~",
  "D6",
  "~",
  "G6",
  "~",
  "~",
  "~",
  // Bar 13 (C -> Em - High triumphant resolution)
  "E6",
  "~",
  "~",
  "~",
  "D6",
  "~",
  "C6",
  "~",
  "G5",
  "~",
  "~",
  "~",
  "C6",
  "~",
  "~",
  "~",
  // Bar 14 (F Major - Rapid joyful scaler run)
  "F5",
  "~",
  "A5",
  "~",
  "C6",
  "~",
  "D6",
  "~",
  "E6",
  "~",
  "D6",
  "~",
  "C6",
  "~",
  "A5",
  "~",
  // Bar 15 (G7 - Climactic turnaround)
  "G5",
  "~",
  "B5",
  "~",
  "D6",
  "~",
  "F6",
  "~",
  "E6",
  "~",
  "D6",
  "~",
  "B5",
  "~",
  "G5",
  "~",
  // Bar 16 (C Final Chord - Catchy loop turnaround flourish)
  "C6",
  "~",
  "~",
  "~",
  "~",
  "~",
  "~",
  "~",
  "C6",
  "~",
  "D6",
  "~",
  "E6",
  "~",
  "G5",
  "~",
];

// Walking Bassline: Triangle Wave Channel
const BASS_PATTERN: string[] = [
  // Bar 1 (C)
  "C3",
  "~",
  "C3",
  "~",
  "G3",
  "~",
  "G3",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  "G3",
  "~",
  "B3",
  "~",
  // Bar 2 (C)
  "C3",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  "E3",
  "~",
  "G3",
  "~",
  "F3",
  "~",
  "E3",
  "~",
  "D3",
  "~",
  // Bar 3 (F)
  "F3",
  "~",
  "F3",
  "~",
  "C3",
  "~",
  "C3",
  "~",
  "F3",
  "~",
  "G3",
  "~",
  "A3",
  "~",
  "C4",
  "~",
  // Bar 4 (G)
  "G3",
  "~",
  "G3",
  "~",
  "D3",
  "~",
  "D3",
  "~",
  "G2",
  "~",
  "B2",
  "~",
  "D3",
  "~",
  "F3",
  "~",
  // Bar 5 (C)
  "C3",
  "~",
  "C3",
  "~",
  "G3",
  "~",
  "G3",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  "G3",
  "~",
  "C4",
  "~",
  // Bar 6 (Am)
  "A2",
  "~",
  "A2",
  "~",
  "E3",
  "~",
  "E3",
  "~",
  "A2",
  "~",
  "B2",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  // Bar 7 (F -> G)
  "F3",
  "~",
  "A3",
  "~",
  "C4",
  "~",
  "A3",
  "~",
  "G3",
  "~",
  "B3",
  "~",
  "D4",
  "~",
  "G3",
  "~",
  // Bar 8 (C)
  "C3",
  "~",
  "G2",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  "G3",
  "~",
  "~",
  "~",
  "G2",
  "~",
  "~",
  "~",
  // Bar 9 (Am)
  "A2",
  "~",
  "E3",
  "~",
  "A2",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  "A3",
  "~",
  "G3",
  "~",
  "E3",
  "~",
  // Bar 10 (F)
  "F3",
  "~",
  "C3",
  "~",
  "F3",
  "~",
  "A3",
  "~",
  "C4",
  "~",
  "A3",
  "~",
  "F3",
  "~",
  "C3",
  "~",
  // Bar 11 (Dm)
  "D3",
  "~",
  "A2",
  "~",
  "D3",
  "~",
  "F3",
  "~",
  "A3",
  "~",
  "F3",
  "~",
  "D3",
  "~",
  "C3",
  "~",
  // Bar 12 (G)
  "B2",
  "~",
  "D3",
  "~",
  "G3",
  "~",
  "B3",
  "~",
  "G3",
  "~",
  "D3",
  "~",
  "B2",
  "~",
  "G2",
  "~",
  // Bar 13 (C)
  "C3",
  "~",
  "G3",
  "~",
  "E3",
  "~",
  "G3",
  "~",
  "C4",
  "~",
  "G3",
  "~",
  "E3",
  "~",
  "C3",
  "~",
  // Bar 14 (F)
  "F3",
  "~",
  "C3",
  "~",
  "F3",
  "~",
  "A3",
  "~",
  "F3",
  "~",
  "G3",
  "~",
  "A3",
  "~",
  "B3",
  "~",
  // Bar 15 (G)
  "G3",
  "~",
  "D3",
  "~",
  "G3",
  "~",
  "B3",
  "~",
  "D4",
  "~",
  "B3",
  "~",
  "G3",
  "~",
  "F3",
  "~",
  // Bar 16 (C)
  "C3",
  "~",
  "G2",
  "~",
  "C3",
  "~",
  "E3",
  "~",
  "C3",
  "~",
  "~",
  "~",
  "~",
  "~",
  "~",
  "~",
];

// 8-bit Noise Channel: k = kick, s = snare, h = hi-hat
const PERC_PATTERN: string[] = [
  // Bar 1
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 2
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 3
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 4 (snare fill)
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "h",
  "s",
  "s",
  // Bar 5
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 6
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 7
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 8 (halfway turnaround fill)
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "h",
  "s",
  "h",
  "s",
  "s",
  "s",
  "",
  // Bar 9
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 10
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 11
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 12 (build fill)
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "h",
  "s",
  "h",
  "s",
  "s",
  // Bar 13
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 14
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 15
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  // Bar 16 (grand loop turnaround roll)
  "k",
  "",
  "h",
  "",
  "s",
  "",
  "h",
  "",
  "k",
  "h",
  "s",
  "h",
  "s",
  "s",
  "s",
  "s",
];

class ArcadeSoundSystem {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private isBgmPlaying: boolean = false;
  private currentStep: number = 0;
  private nextNoteTime: number = 0;
  private noiseBuffer: AudioBuffer | null = null;
  private hasAutoplayListener: boolean = false;
  public enabled: boolean = false;

  constructor() {
    // Start muted by default to respect browser autoplay policies and user preference
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("arcade-sound-enabled");
        this.enabled = saved === "1";
      } catch {
        this.enabled = false;
      }
    }
  }

  private initContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && !this.bgmGain) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.45, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private registerAutoplayResume() {
    if (this.hasAutoplayListener || typeof window === "undefined") return;
    this.hasAutoplayListener = true;

    const resumeOnInteraction = () => {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx
          .resume()
          .then(() => {
            if (this.enabled && !this.isBgmPlaying) {
              this.startBgm();
            }
          })
          .catch(() => {});
      }
      cleanup();
    };

    const cleanup = () => {
      this.hasAutoplayListener = false;
      window.removeEventListener("pointerdown", resumeOnInteraction);
      window.removeEventListener("keydown", resumeOnInteraction);
      window.removeEventListener("touchstart", resumeOnInteraction);
    };

    window.addEventListener("pointerdown", resumeOnInteraction, { once: true });
    window.addEventListener("keydown", resumeOnInteraction, { once: true });
    window.addEventListener("touchstart", resumeOnInteraction, { once: true });
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    try {
      localStorage.setItem("arcade-sound-enabled", val ? "1" : "0");
    } catch {
      // storage unavailable
    }
    if (val) {
      const ctx = this.initContext();
      if (ctx && ctx.state === "suspended") {
        ctx
          .resume()
          .then(() => {
            this.startBgm();
          })
          .catch(() => {});
      } else {
        this.startBgm();
      }
      this.playSelect();
    } else {
      this.stopBgm();
    }
  }

  // Pre-allocated noise buffer for 8-bit drum bursts
  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuffer) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.4); // 400ms white noise
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.noiseBuffer;
  }

  private playLeadNote(ctx: AudioContext, freq: number, time: number, dur: number) {
    if (!this.bgmGain) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, time);

      const attack = 0.005;
      const decayTime = 0.04;
      const peakGain = 0.032;
      const sustainGain = 0.022;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + attack);
      gain.gain.linearRampToValueAtTime(sustainGain, time + attack + decayTime);
      gain.gain.setValueAtTime(sustainGain, Math.max(time + attack + decayTime, time + dur - 0.02));
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(time);
      osc.stop(time + dur);
    } catch {
      // AudioContext policy
    }
  }

  private playBassNote(ctx: AudioContext, freq: number, time: number, dur: number) {
    if (!this.bgmGain) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);

      const attack = 0.006;
      const peakGain = 0.048;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(time);
      osc.stop(time + dur);
    } catch {
      // AudioContext policy
    }
  }

  private playKick(ctx: AudioContext, time: number) {
    if (!this.bgmGain) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(120, time);
      osc.frequency.exponentialRampToValueAtTime(38, time + 0.07);

      gain.gain.setValueAtTime(0.06, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);

      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.07);
    } catch {
      // ignore
    }
  }

  private playSnare(ctx: AudioContext, time: number) {
    if (!this.bgmGain) return;
    try {
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100, time);
      filter.Q.setValueAtTime(1.2, time);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.035, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      noise.start(time);
      noise.stop(time + 0.08);
    } catch {
      // ignore
    }
  }

  private playHat(ctx: AudioContext, time: number) {
    if (!this.bgmGain) return;
    try {
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6500, time);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.016, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      noise.start(time);
      noise.stop(time + 0.03);
    } catch {
      // ignore
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.bgmGain) return;
    const stepDuration = 60 / (BGM_TEMPO * 4);

    // 1. Lead Melody (Square wave)
    const leadNote = LEAD_PATTERN[step];
    if (leadNote && leadNote !== "~") {
      const freq = NOTE_FREQS[leadNote];
      if (freq) {
        let durSteps = 1;
        for (let i = 1; i < 16; i++) {
          const idx = (step + i) % TOTAL_BGM_STEPS;
          if (LEAD_PATTERN[idx] === "~") {
            durSteps++;
          } else {
            break;
          }
        }
        const dur = Math.max(0.05, durSteps * stepDuration * 0.92);
        this.playLeadNote(this.ctx, freq, time, dur);
      }
    }

    // 2. Walking Bassline (Triangle wave)
    const bassNote = BASS_PATTERN[step];
    if (bassNote && bassNote !== "~") {
      const freq = NOTE_FREQS[bassNote];
      if (freq) {
        let durSteps = 1;
        for (let i = 1; i < 16; i++) {
          const idx = (step + i) % TOTAL_BGM_STEPS;
          if (BASS_PATTERN[idx] === "~") {
            durSteps++;
          } else {
            break;
          }
        }
        const dur = Math.max(0.04, durSteps * stepDuration * 0.95);
        this.playBassNote(this.ctx, freq, time, dur);
      }
    }

    // 3. Percussion Channel (Noise / Sub bursts)
    const perc = PERC_PATTERN[step];
    if (perc === "k") {
      this.playKick(this.ctx, time);
    } else if (perc === "s") {
      this.playSnare(this.ctx, time);
    } else if (perc === "h") {
      this.playHat(this.ctx, time);
    }
  }

  private advanceStep() {
    const stepDuration = 60 / (BGM_TEMPO * 4);
    this.nextNoteTime += stepDuration;
    this.currentStep = (this.currentStep + 1) % TOTAL_BGM_STEPS;
  }

  private bgmScheduler() {
    if (!this.ctx || !this.isBgmPlaying || !this.enabled) return;

    // Tab-switch catch-up protection: if timer fell behind, resync immediately
    if (this.nextNoteTime < this.ctx.currentTime - 0.2) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

    const scheduleAheadTime = 0.15;
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.advanceStep();
    }
  }

  /**
   * Starts authentic 8-bit retro RPG background music loop
   */
  public startBgm() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      this.registerAutoplayResume();
      return;
    }

    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;

    if (this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      this.bgmGain.gain.setValueAtTime(0, ctx.currentTime);
      this.bgmGain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.1);
    }

    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;

    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
    }
    this.bgmTimer = window.setInterval(() => {
      this.bgmScheduler();
    }, 35);
  }

  /**
   * Stops background music cleanly with click-free fade
   */
  public stopBgm() {
    this.isBgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmGain && this.ctx) {
      try {
        this.bgmGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, this.ctx.currentTime);
        this.bgmGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.04);
      } catch {
        // ignore
      }
    }
  }

  public playSelect() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.04); // A5

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      // ignore audio errors
    }
  }

  /**
   * Retro arcade coin insert chime (B5 -> E6)
   */
  public playCoin() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // ignore audio errors
    }
  }

  public playInteract() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // ignore
    }
  }

  public playClose() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(659.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(329.63, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {
      // ignore
    }
  }

  public playTeleport() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;

        const start = ctx.currentTime + i * 0.04;
        const dur = 0.08;

        gain.gain.setValueAtTime(0.04, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + dur);
      });
    } catch {
      // ignore
    }
  }

  public playStep() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // ignore
    }
  }

  /**
   * Tactile microswitch arcade joystick snap click sound effect
   */
  public playJoystickSnap() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch {
      // ignore
    }
  }

  /**
   * Classic Pokemon wall bump / obstacle thud sound effect
   */
  public playBump() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.06);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.06);
      this.triggerHaptic(12);
    } catch {
      // ignore
    }
  }

  /**
   * Authentic 8-bit battle start fanfare (Pokemon / Zelda encounter stinger)
   * Rapid square wave chirp flashes followed by an energetic ascending fanfare!
   */
  public playBattleStart(force: boolean = false) {
    if (!this.enabled && !force) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Dual battle encounter chirp flashes (classic Pokemon battle trigger buzz)
      const flashTimes = [0, 0.08, 0.16];
      flashTimes.forEach((t) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(880, now + t);
        osc.frequency.exponentialRampToValueAtTime(220, now + t + 0.05);

        gain.gain.setValueAtTime(0.05, now + t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t);
        osc.stop(now + t + 0.05);
      });

      // 2. Ascending 8-bit fanfare arpeggio (C5 -> E5 -> G5 -> B5 -> C6)
      const arpeggio = [523.25, 659.25, 783.99, 987.77, 1046.5];
      const startOffset = 0.22;
      arpeggio.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + startOffset + idx * 0.045);

        const noteStart = now + startOffset + idx * 0.045;
        const dur = idx === arpeggio.length - 1 ? 0.35 : 0.07;
        gain.gain.setValueAtTime(0.06, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(noteStart);
        osc.stop(noteStart + dur);
      });

      // 3. Punchy bass tonic undertone
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = "triangle";
      bass.frequency.setValueAtTime(261.63, now + startOffset); // C4
      bass.frequency.setValueAtTime(523.25, now + startOffset + 0.18); // C5
      bassGain.gain.setValueAtTime(0.07, now + startOffset);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + 0.4);
      bass.connect(bassGain);
      bassGain.connect(ctx.destination);
      bass.start(now + startOffset);
      bass.stop(now + startOffset + 0.4);
    } catch {
      // AudioContext policy or unsupported
    }
  }

  /**
   * Retro exit / warp chiptune stinger when returning to modern web
   */
  public playTransitionOut(force: boolean = false) {
    if (!this.enabled && !force) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [880, 659.25, 523.25, 329.63];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.05);

        const start = now + i * 0.05;
        const dur = 0.12;
        gain.gain.setValueAtTime(0.05, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur);
      });
    } catch {
      // ignore
    }
  }

  /**
   * Subtle retro typewriter text blip
   */
  public playTypewriter() {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(750 + Math.random() * 80, ctx.currentTime);

      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + 0.025);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.025);
    } catch {
      // ignore
    }
  }

  /**
   * Tactile vibration helper (e.g. for mobile D-pad and buttons)
   */
  public triggerHaptic(ms: number = 15) {
    if (typeof window !== "undefined" && "navigator" in window && navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  }
}

export const arcadeAudio = new ArcadeSoundSystem();
