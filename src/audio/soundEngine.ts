import { Track } from '../types/music';

// Note frequencies in Hz
const NOTE_FREQS: Record<string, number> = {
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
};

export class AudioPreviewEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isPlaying: boolean = false;
  private currentTrack: Track | null = null;
  private playbackTimer: number | null = null;
  private currentTime: number = 0;
  private duration: number = 30; // 30 second preview
  private loopInterval: number | null = null;
  private volume: number = 0.7;

  private onTimeUpdateListeners: Set<(currentTime: number, duration: number) => void> = new Set();
  private onEndListeners: Set<() => void> = new Set();

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getVisualizerData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(32);
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  public playTrack(track: Track, startTime: number = 0) {
    this.initContext();
    this.stop();

    this.currentTrack = track;
    this.currentTime = startTime;
    this.isPlaying = true;

    // Start synthesizing procedural loop
    this.startSynthesis(track);

    // Start progress tracking timer
    const intervalMs = 250;
    this.playbackTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.currentTime += intervalMs / 1000;

      this.onTimeUpdateListeners.forEach((fn) => fn(this.currentTime, this.duration));

      if (this.currentTime >= this.duration) {
        this.stop();
        this.onEndListeners.forEach((fn) => fn());
      }
    }, intervalMs);
  }

  public pause() {
    this.isPlaying = false;
    this.clearSynthesis();
  }

  public resume() {
    if (this.currentTrack && !this.isPlaying) {
      this.initContext();
      this.isPlaying = true;
      this.startSynthesis(this.currentTrack);
    }
  }

  public stop() {
    this.isPlaying = false;
    this.clearSynthesis();
    this.currentTime = 0;
    this.onTimeUpdateListeners.forEach((fn) => fn(0, this.duration));
  }

  public seek(seconds: number) {
    this.currentTime = Math.max(0, Math.min(this.duration, seconds));
    this.onTimeUpdateListeners.forEach((fn) => fn(this.currentTime, this.duration));
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public onTimeUpdate(fn: (currentTime: number, duration: number) => void) {
    this.onTimeUpdateListeners.add(fn);
    return () => this.onTimeUpdateListeners.delete(fn);
  }

  public onEnd(fn: () => void) {
    this.onEndListeners.add(fn);
    return () => this.onEndListeners.delete(fn);
  }

  private clearSynthesis() {
    if (this.loopInterval !== null) {
      window.clearInterval(this.loopInterval);
      this.loopInterval = null;
    }
    if (this.playbackTimer !== null) {
      window.clearInterval(this.playbackTimer);
      this.playbackTimer = null;
    }
  }

  private startSynthesis(track: Track) {
    if (!this.ctx || !this.masterGain) return;

    const bpm = track.features.tempo || 120;
    const beatIntervalMs = (60 / bpm) * 1000;
    const isHighEnergy = track.features.energy > 0.65;
    const isAcoustic = track.features.acousticness > 0.55;
    const isAmbient = track.moods.includes('ambient') || track.features.energy < 0.35;

    // Progression notes based on musical key or fallback
    let chordRoots = ['C3', 'G2', 'A2', 'F2'];
    let melodyNotes = ['C4', 'E4', 'G4', 'B4', 'C5', 'G4', 'E4', 'D4'];

    if (track.features.key.includes('Minor')) {
      chordRoots = ['A2', 'F2', 'C3', 'G2'];
      melodyNotes = ['A3', 'C4', 'E4', 'G4', 'A4', 'E4', 'C4', 'B3'];
    } else if (track.features.key.includes('D')) {
      chordRoots = ['D2', 'G2', 'B2', 'A2'];
      melodyNotes = ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'E4', 'D4'];
    }

    let step = 0;
    const playStep = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;

      const chordIndex = Math.floor(step / 4) % chordRoots.length;
      const rootNote = chordRoots[chordIndex];
      const melodyNote = melodyNotes[step % melodyNotes.length];

      // Bass / Pad Note
      if (step % 2 === 0) {
        this.triggerBass(NOTE_FREQS[rootNote] || 110, isHighEnergy ? 'sawtooth' : 'triangle', 0.8);
      }

      // Melodic Pluck
      const waveType: OscillatorType = isAcoustic ? 'triangle' : isHighEnergy ? 'sawtooth' : isAmbient ? 'sine' : 'sine';
      this.triggerPluck(NOTE_FREQS[melodyNote] || 440, waveType, 0.4);

      // Percussion
      if (isHighEnergy && (step % 4 === 0 || step % 4 === 2)) {
        this.triggerKick();
      }

      step++;
    };

    playStep();
    this.loopInterval = window.setInterval(playStep, beatIntervalMs / (isHighEnergy ? 2 : 1));
  }

  private triggerBass(freq: number, type: OscillatorType, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  private triggerPluck(freq: number, type: OscillatorType, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  private triggerKick() {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.45, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }
}

export const soundEngine = new AudioPreviewEngine();
