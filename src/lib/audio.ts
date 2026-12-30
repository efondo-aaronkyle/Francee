"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { resolveAssetSrc } from "@/lib/utils";

export interface SoundEngineConfig {
  readonly src?: string;
  readonly youtubeId?: string;
  readonly youtubeStartSeconds?: number;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  unMute: () => void;
  mute: () => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      height: string;
      width: string;
      videoId: string;
      playerVars: Record<string, number | string>;
      events: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace | null> | null = null;

function loadYouTubeApi(): Promise<YTNamespace | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const prevReady = window.onYouTubeIframeAPIReady;

    const timeout = window.setTimeout(() => resolve(window.YT ?? null), 8000);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      prevReady?.();
      resolve(window.YT ?? null);
    };

    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        resolve(null);
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

/**
 * OOP-encapsulated tri-mode audio engine:
 * 1. Local MP3 file (`src`) if provided.
 * 2. Official YouTube IFrame Player API (`youtubeId` + `youtubeStartSeconds`) with smooth volume fade-in & seamless loop.
 * 3. Graceful fallback to a synthesized dreamy Dmaj9 twilight ambient pad via Web Audio API.
 */
export class AmbientSoundEngine {
  private readonly src: string;
  private readonly youtubeId: string;
  private readonly youtubeStartSeconds: number;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private ytHost: HTMLDivElement | null = null;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytPendingPlay = false;
  private ytFailed = false;
  private isPlaying = false;
  private fadeTimer: number | undefined;
  private disposed = false;

  constructor(config: SoundEngineConfig) {
    this.src = config.src ?? "";
    this.youtubeId = config.youtubeId ?? "";
    this.youtubeStartSeconds = config.youtubeStartSeconds ?? 0;
  }

  public preload(): void {
    if (!this.src && this.youtubeId) {
      void this.ensureYouTubePlayer();
    }
  }

  private clearFadeTimer(): void {
    if (this.fadeTimer !== undefined) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = undefined;
    }
  }

  private fadeYouTubeVolume(targetVol: number): void {
    this.clearFadeTimer();
    const player = this.ytPlayer;
    if (!player) return;

    let vol = 4;
    player.unMute();
    player.setVolume(vol);

    const step = () => {
      if (this.disposed || !this.ytPlayer) return;
      vol = Math.min(targetVol, vol + 4);
      this.ytPlayer.setVolume(vol);
      if (vol < targetVol) {
        this.fadeTimer = window.setTimeout(step, 95);
      }
    };
    step();
  }

  private async ensureYouTubePlayer(): Promise<boolean> {
    if (this.ytFailed || !this.youtubeId || this.disposed) return false;
    if (this.ytPlayer) return true;

    const YT = await loadYouTubeApi();
    if (!YT?.Player || this.disposed) {
      this.ytFailed = true;
      return false;
    }

    if (!this.ytHost) {
      const host = document.createElement("div");
      host.setAttribute("aria-hidden", "true");
      host.style.position = "fixed";
      host.style.left = "-9999px";
      host.style.bottom = "0";
      host.style.width = "1px";
      host.style.height = "1px";
      host.style.opacity = "0";
      host.style.pointerEvents = "none";
      const target = document.createElement("div");
      host.appendChild(target);
      document.body.appendChild(host);
      this.ytHost = host;

      this.ytPlayer = new YT.Player(target, {
        height: "1",
        width: "1",
        videoId: this.youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: this.youtubeStartSeconds,
          origin: window.location.origin,
        },
        events: {
          onReady: ({ target: player }) => {
            this.ytReady = true;
            player.setVolume(0);
            if (this.ytPendingPlay && !this.disposed) {
              this.ytPendingPlay = false;
              player.seekTo(this.youtubeStartSeconds, true);
              player.playVideo();
              this.fadeYouTubeVolume(48);
            }
          },
          onStateChange: ({ data, target: player }) => {
            if (data === YT.PlayerState.PLAYING) {
              this.isPlaying = true;
            }
            if (data === YT.PlayerState.ENDED && !this.disposed) {
              player.seekTo(this.youtubeStartSeconds, true);
              player.playVideo();
            }
          },
          onError: () => {
            this.ytFailed = true;
            if (this.ytPendingPlay) {
              this.ytPendingPlay = false;
              void this.startSynth();
            }
          },
        },
      });
    }

    return true;
  }

  private initSynth(): boolean {
    if (this.ctx) return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 820;
    filter.Q.value = 0.45;
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    const freqs = [73.42, 146.83, 220.0, 329.63, 369.99];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (idx - 2) * 3.8;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.045;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.045 + idx * 0.021;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.025;

      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);
      osc.connect(voiceGain);
      voiceGain.connect(filter);

      osc.start();
      lfo.start();
    });

    this.ctx = ctx;
    this.masterGain = masterGain;
    return true;
  }

  private async startSynth(): Promise<boolean> {
    if (!this.initSynth() || !this.ctx || !this.masterGain) return false;
    try {
      await this.ctx.resume();
    } catch {
      return false;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.22, now + 2.4);
    return true;
  }

  public get playing(): boolean {
    return this.isPlaying;
  }

  public async start(): Promise<boolean> {
    this.clearFadeTimer();

    // 1. Optional local MP3
    if (this.src) {
      if (!this.audioEl) {
        const el = new Audio(resolveAssetSrc(this.src));
        el.loop = true;
        el.volume = 0;
        this.audioEl = el;
      }

      try {
        await this.audioEl.play();
        this.isPlaying = true;
        const el = this.audioEl;
        let vol = el.volume;
        const fadeStep = () => {
          vol = Math.min(0.45, vol + 0.03);
          el.volume = vol;
          if (vol < 0.45) {
            this.fadeTimer = window.setTimeout(fadeStep, 90);
          }
        };
        fadeStep();
        return true;
      } catch {
        // Fall through to YouTube or synth pad
      }
    }

    // 2. Official YouTube IFrame player
    if (this.youtubeId && !this.ytFailed) {
      if (this.ytPlayer && this.ytReady) {
        try {
          this.ytPlayer.playVideo();
          this.fadeYouTubeVolume(48);
          return true;
        } catch {
          // Fall through to synth
        }
      } else {
        this.ytPendingPlay = true;
        const ok = await this.ensureYouTubePlayer();
        if (ok) return true;
      }
    }

    // 3. Fallback ambient twilight synth pad
    return this.startSynth();
  }

  public stop(): void {
    this.clearFadeTimer();
    this.ytPendingPlay = false;
    this.isPlaying = false;
    this.audioEl?.pause();

    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // ignore if player already tearing down
      }
    }

    if (this.ctx && this.masterGain) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.8);
      this.fadeTimer = window.setTimeout(() => {
        void ctx.suspend();
      }, 900);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.clearFadeTimer();
    this.ytPendingPlay = false;
    this.isPlaying = false;
    this.audioEl?.pause();
    this.audioEl = null;

    if (this.ytPlayer) {
      try {
        this.ytPlayer.destroy();
      } catch {
        // ignore
      }
      this.ytPlayer = null;
      this.ytReady = false;
    }

    if (this.ytHost) {
      this.ytHost.remove();
      this.ytHost = null;
    }

    void this.ctx?.close();
    this.ctx = null;
    this.masterGain = null;
  }
}

/** Thin React hook adapter over AmbientSoundEngine (defaults to sound ON with first-gesture autoplay unlock). */
export function useAmbientSound(config: SoundEngineConfig) {
  const { src, youtubeId, youtubeStartSeconds } = config;
  const [on, setOn] = useState(true);
  const wantsOnRef = useRef(true);
  const engineRef = useRef<AmbientSoundEngine | null>(null);

  useEffect(() => {
    const engine = new AmbientSoundEngine({
      src,
      youtubeId,
      youtubeStartSeconds,
    });
    engineRef.current = engine;

    if (wantsOnRef.current) {
      void engine.start();
    } else {
      engine.preload();
    }

    const unlockOnGesture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".sound")) return;
      if (!wantsOnRef.current || engine.playing) return;
      void engine.start();
    };

    window.addEventListener("pointerdown", unlockOnGesture, { passive: true });
    window.addEventListener("keydown", unlockOnGesture, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
      engine.dispose();
      engineRef.current = null;
    };
  }, [src, youtubeId, youtubeStartSeconds]);

  const turnOn = useCallback(async () => {
    wantsOnRef.current = true;
    setOn(true);
    await engineRef.current?.start();
  }, []);

  const ensureStarted = useCallback(async () => {
    if (!wantsOnRef.current) return;
    if (!engineRef.current?.playing) {
      await engineRef.current?.start();
    }
  }, []);

  const turnOff = useCallback(() => {
    wantsOnRef.current = false;
    engineRef.current?.stop();
    setOn(false);
  }, []);

  const toggle = useCallback(() => {
    if (on) {
      turnOff();
    } else {
      void turnOn();
    }
  }, [on, turnOff, turnOn]);

  return { on, toggle, turnOn, ensureStarted };
}
