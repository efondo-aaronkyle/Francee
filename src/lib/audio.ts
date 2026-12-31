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
  isMuted?: () => boolean;
  getPlayerState?: () => number;
  getIframe?: () => HTMLIFrameElement;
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
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace | null> | null = null;

function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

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
 * OOP-encapsulated iOS-safe tri-mode audio engine:
 * 1. Local MP3 (`src`) with synchronous `playsInline` playback inside user gestures.
 * 2. Official YouTube IFrame Player API (`youtubeId`) using an in-viewport 200×200
 *    near-transparent container (`opacity: 0.001`), `playsinline: 1`, muted warm-start,
 *    and synchronous `unMute()` + `playVideo()` on `click`/`touchend` for iOS Safari & Chrome.
 * 3. Graceful fallback to a synthesized dreamy Dmaj9 twilight ambient pad via Web Audio API.
 */
export class AmbientSoundEngine {
  private readonly src: string;
  private readonly youtubeId: string;
  private readonly youtubeStartSeconds: number;
  private readonly onPlaybackChange?: (audible: boolean) => void;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private ytHost: HTMLDivElement | null = null;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytPendingPlay = false;
  private ytFailed = false;
  private audible = false;
  private wantsSound = true;
  private fadeTimer: number | undefined;
  private verifyTimer: number | undefined;
  private disposed = false;

  constructor(
    config: SoundEngineConfig,
    onPlaybackChange?: (audible: boolean) => void
  ) {
    this.src = config.src ?? "";
    this.youtubeId = config.youtubeId ?? "";
    this.youtubeStartSeconds = config.youtubeStartSeconds ?? 0;
    this.onPlaybackChange = onPlaybackChange;
  }

  public get isAudible(): boolean {
    return this.audible;
  }

  private setAudible(next: boolean): void {
    if (this.audible === next) return;
    this.audible = next;
    this.onPlaybackChange?.(next);
  }

  private clearTimers(): void {
    if (this.fadeTimer !== undefined) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = undefined;
    }
    if (this.verifyTimer !== undefined) {
      window.clearTimeout(this.verifyTimer);
      this.verifyTimer = undefined;
    }
  }

  public preload(): void {
    if (this.src) {
      this.ensureAudioElement();
      return;
    }
    if (this.youtubeId) {
      void this.ensureYouTubePlayer();
    }
  }

  private ensureAudioElement(): HTMLAudioElement {
    if (!this.audioEl) {
      const el = new Audio(resolveAssetSrc(this.src));
      el.loop = true;
      el.preload = "auto";
      el.setAttribute("playsinline", "");
      el.setAttribute("webkit-playsinline", "");
      this.audioEl = el;
    }
    return this.audioEl;
  }

  private fadeDesktopYouTubeVolume(targetVol: number): void {
    this.clearTimers();
    const player = this.ytPlayer;
    if (!player) return;

    // iOS ignores setVolume() and can stall at 0 — always set 100 immediately on iOS.
    if (isIOSDevice()) {
      player.unMute();
      player.setVolume(100);
      return;
    }

    let vol = 10;
    player.unMute();
    player.setVolume(vol);

    const step = () => {
      if (this.disposed || !this.ytPlayer || !this.wantsSound) return;
      vol = Math.min(targetVol, vol + 5);
      this.ytPlayer.setVolume(vol);
      if (vol < targetVol) {
        this.fadeTimer = window.setTimeout(step, 85);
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
      // iOS WebKit suspends 1x1 / opacity:0 / off-screen iframes.
      // Keep a 200x200 in-viewport container at minimal opacity behind the page.
      const host = document.createElement("div");
      host.setAttribute("aria-hidden", "true");
      host.style.position = "fixed";
      host.style.left = "0";
      host.style.bottom = "0";
      host.style.width = "200px";
      host.style.height = "200px";
      host.style.opacity = "0.001";
      host.style.pointerEvents = "none";
      host.style.zIndex = "-1";
      host.style.overflow = "hidden";

      const target = document.createElement("div");
      host.appendChild(target);
      document.body.appendChild(host);
      this.ytHost = host;

      const ios = isIOSDevice();

      this.ytPlayer = new YT.Player(target, {
        height: "200",
        width: "200",
        videoId: this.youtubeId,
        playerVars: {
          autoplay: 1,
          mute: ios ? 1 : 0,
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
            try {
              const iframe = player.getIframe?.();
              if (iframe) {
                iframe.setAttribute("allow", "autoplay; encrypted-media");
                iframe.setAttribute("playsinline", "1");
              }
            } catch {
              // ignore cross-origin attribute errors
            }

            if (this.disposed) return;

            if (ios) {
              // Warm-start muted on iOS so the pipeline is decoded and ready for synchronous unMute() on first tap.
              // Do NOT set audible = true here because async onReady is not an iOS user gesture.
              player.mute();
              player.playVideo();
            } else if (this.wantsSound) {
              this.ytPendingPlay = false;
              player.unMute();
              player.playVideo();
              this.fadeDesktopYouTubeVolume(52);
              this.setAudible(true);
            }
          },
          onStateChange: ({ data, target: player }) => {
            if (this.disposed) return;
            if (data === YT.PlayerState.PLAYING) {
              const muted = player.isMuted?.() ?? false;
              if (!muted && this.wantsSound) {
                this.setAudible(true);
              }
            } else if (data === YT.PlayerState.PAUSED) {
              this.setAudible(false);
            } else if (data === YT.PlayerState.ENDED && this.wantsSound) {
              player.seekTo(this.youtubeStartSeconds, true);
              player.playVideo();
            }
          },
          onError: () => {
            this.ytFailed = true;
            if (this.wantsSound) {
              this.ytPendingPlay = false;
              this.startSynthSync();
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

  private startSynthSync(): void {
    if (!this.initSynth() || !this.ctx || !this.masterGain) return;
    void this.ctx.resume().then(() => {
      if (!this.ctx || !this.masterGain || !this.wantsSound) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.22, now + 2.2);
      this.setAudible(true);
    });
  }

  /**
   * MUST be called synchronously inside a `click` or `touchend` user gesture on iOS
   * so WebKit preserves the user activation token for `play()` / `unMute()`.
   */
  public startSync(): void {
    this.wantsSound = true;
    this.clearTimers();

    // 1. Local MP3 (100% native synchronous unlock on iOS Safari & Chrome)
    if (this.src) {
      const el = this.ensureAudioElement();
      const ios = isIOSDevice();
      el.muted = false;
      el.volume = ios ? 1 : 0.48;
      const playPromise = el.play();
      if (playPromise) {
        void playPromise
          .then(() => {
            if (this.wantsSound) this.setAudible(true);
          })
          .catch(() => {
            this.setAudible(false);
          });
      }
      return;
    }

    // 2. Official YouTube IFrame Player (synchronous playVideo + unMute)
    if (this.youtubeId && !this.ytFailed) {
      if (this.ytPlayer && this.ytReady) {
        try {
          const player = this.ytPlayer;
          player.playVideo();
          player.unMute();
          if (isIOSDevice()) {
            player.setVolume(100);
          } else {
            this.fadeDesktopYouTubeVolume(52);
          }
          this.setAudible(true);

          // Verify 350ms later that iOS actually accepted the unmute/play; if not, keep audible=false so next tap unlocks automatically.
          this.verifyTimer = window.setTimeout(() => {
            if (this.disposed || !this.wantsSound || !this.ytPlayer) return;
            const muted = this.ytPlayer.isMuted?.() ?? false;
            const state = this.ytPlayer.getPlayerState?.();
            const playingOrBuffering = state === 1 || state === 3;
            if (muted || !playingOrBuffering) {
              this.setAudible(false);
            }
          }, 350);
          return;
        } catch {
          // Fall through to synth
        }
      } else {
        this.ytPendingPlay = true;
        void this.ensureYouTubePlayer();
        return;
      }
    }

    // 3. Fallback ambient twilight synth pad
    this.startSynthSync();
  }

  public stop(): void {
    this.wantsSound = false;
    this.clearTimers();
    this.ytPendingPlay = false;
    this.setAudible(false);

    if (this.audioEl) {
      this.audioEl.pause();
    }

    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.mute();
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
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.6);
      this.fadeTimer = window.setTimeout(() => {
        void ctx.suspend();
      }, 700);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.wantsSound = false;
    this.clearTimers();
    this.ytPendingPlay = false;
    this.audible = false;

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

/**
 * Thin React hook adapter over AmbientSoundEngine:
 * - Preloads audio/YouTube immediately and defaults to wanting sound ON.
 * - Unlocks synchronously on the first `click` or `touchend` gesture on iOS Safari & Chrome.
 * - If sound hasn't become audible yet on iOS, tapping the sound pill unlocks it instead of muting it.
 */
export function useAmbientSound(config: SoundEngineConfig) {
  const { src, youtubeId, youtubeStartSeconds } = config;
  const [on, setOn] = useState(true);
  const [audible, setAudible] = useState(false);
  const wantsOnRef = useRef(true);
  const engineRef = useRef<AmbientSoundEngine | null>(null);

  useEffect(() => {
    const engine = new AmbientSoundEngine(
      { src, youtubeId, youtubeStartSeconds },
      (isNowAudible) => setAudible(isNowAudible)
    );
    engineRef.current = engine;
    engine.preload();

    // Synchronous user-gesture unlock for iOS Safari & iOS Chrome (`click` + `touchend`)
    const unlockOnGesture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".sound")) return;
      if (!wantsOnRef.current || engine.isAudible) return;
      engine.startSync();
    };

    window.addEventListener("click", unlockOnGesture, { passive: true });
    window.addEventListener("touchend", unlockOnGesture, { passive: true });
    window.addEventListener("keydown", unlockOnGesture, { passive: true });

    return () => {
      window.removeEventListener("click", unlockOnGesture);
      window.removeEventListener("touchend", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
      engine.dispose();
      engineRef.current = null;
    };
  }, [src, youtubeId, youtubeStartSeconds]);

  const unlockSync = useCallback(() => {
    if (!wantsOnRef.current) return;
    if (!engineRef.current?.isAudible) {
      engineRef.current?.startSync();
    }
  }, []);

  const toggle = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    // On iOS, if UI says `sound on` before first gesture actually unlocked audio,
    // tapping the pill synchronously starts/unmutes it instead of turning it off.
    if (wantsOnRef.current && !engine.isAudible) {
      engine.startSync();
      setOn(true);
      return;
    }

    if (wantsOnRef.current) {
      wantsOnRef.current = false;
      engine.stop();
      setOn(false);
    } else {
      wantsOnRef.current = true;
      setOn(true);
      engine.startSync();
    }
  }, []);

  return { on, audible, toggle, unlockSync };
}
