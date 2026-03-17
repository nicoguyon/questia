"use client";

// Audio manager for QuestIA
// Handles background music with volume control and crossfade

class AudioManager {
  private bgMusic: HTMLAudioElement | null = null;
  private bossMusic: HTMLAudioElement | null = null;
  private victorySound: HTMLAudioElement | null = null;
  private currentTrack: "adventure" | "boss" | null = null;
  private _muted = false;
  private baseVolume = 0.3;
  private initialized = false;

  init() {
    if (this.initialized || typeof window === "undefined") return;

    this.bgMusic = new Audio("/assets/sounds/adventure.mp3");
    this.bgMusic.loop = true;
    this.bgMusic.volume = this.baseVolume;

    this.bossMusic = new Audio("/assets/sounds/boss.mp3");
    this.bossMusic.loop = true;
    this.bossMusic.volume = this.baseVolume;

    this.victorySound = new Audio("/assets/sounds/victory.mp3");
    this.victorySound.volume = 0.5;

    this.initialized = true;
  }

  get muted() {
    return this._muted;
  }

  toggleMute() {
    this._muted = !this._muted;
    if (this.bgMusic) this.bgMusic.muted = this._muted;
    if (this.bossMusic) this.bossMusic.muted = this._muted;
    if (this.victorySound) this.victorySound.muted = this._muted;
    return this._muted;
  }

  async playAdventure() {
    this.init();
    if (this.currentTrack === "adventure") return;

    // Fade out boss if playing
    if (this.bossMusic && this.currentTrack === "boss") {
      await this.fadeOut(this.bossMusic);
    }

    if (this.bgMusic) {
      this.bgMusic.currentTime = 0;
      this.bgMusic.volume = 0;
      this.bgMusic.play().catch(() => {});
      this.fadeIn(this.bgMusic, this.baseVolume);
    }
    this.currentTrack = "adventure";
  }

  async playBoss() {
    this.init();
    if (this.currentTrack === "boss") return;

    // Fade out adventure if playing
    if (this.bgMusic && this.currentTrack === "adventure") {
      await this.fadeOut(this.bgMusic);
    }

    if (this.bossMusic) {
      this.bossMusic.currentTime = 0;
      this.bossMusic.volume = 0;
      this.bossMusic.play().catch(() => {});
      this.fadeIn(this.bossMusic, this.baseVolume + 0.1);
    }
    this.currentTrack = "boss";
  }

  playVictory() {
    this.init();
    // Lower bg music
    if (this.bgMusic) this.bgMusic.volume = 0.1;
    if (this.bossMusic) this.bossMusic.volume = 0.1;

    if (this.victorySound) {
      this.victorySound.currentTime = 0;
      this.victorySound.play().catch(() => {});
      // Restore bg volume after jingle
      this.victorySound.onended = () => {
        if (this.bgMusic && this.currentTrack === "adventure") {
          this.bgMusic.volume = this.baseVolume;
        }
      };
    }
  }

  // Increase intensity (for countdown timers)
  setIntensity(level: number) {
    // level: 0 = normal, 1 = max intensity
    const clamped = Math.max(0, Math.min(1, level));
    const track = this.currentTrack === "boss" ? this.bossMusic : this.bgMusic;
    if (track && !this._muted) {
      // Increase volume and playback rate for urgency
      track.volume = this.baseVolume + clamped * 0.3;
      track.playbackRate = 1 + clamped * 0.25; // Up to 1.25x speed
    }
  }

  stopAll() {
    if (this.bgMusic) {
      this.bgMusic.pause();
      this.bgMusic.currentTime = 0;
    }
    if (this.bossMusic) {
      this.bossMusic.pause();
      this.bossMusic.currentTime = 0;
    }
    this.currentTrack = null;
  }

  private fadeIn(audio: HTMLAudioElement, targetVolume: number, duration = 500) {
    const steps = 20;
    const stepTime = duration / steps;
    const volumeStep = targetVolume / steps;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      audio.volume = Math.min(volumeStep * step, targetVolume);
      if (step >= steps) clearInterval(interval);
    }, stepTime);
  }

  private fadeOut(audio: HTMLAudioElement, duration = 300): Promise<void> {
    return new Promise((resolve) => {
      const steps = 15;
      const stepTime = duration / steps;
      const startVolume = audio.volume;
      const volumeStep = startVolume / steps;
      let step = 0;

      const interval = setInterval(() => {
        step++;
        audio.volume = Math.max(startVolume - volumeStep * step, 0);
        if (step >= steps) {
          clearInterval(interval);
          audio.pause();
          resolve();
        }
      }, stepTime);
    });
  }
}

// Singleton
export const audioManager = typeof window !== "undefined" ? new AudioManager() : null;
