"use client";

import * as React from "react";
import { usePerformanceProfile } from "@/lib/device";
import { cn } from "@/lib/utils";

export interface Floating3DParticlesProps
  extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "width" | "height"> {
  /** Base desktop particle count (scaled down automatically on mobile & balanced/lite tiers). */
  quantity?: number;
  /** Particle color — 3 or 6 digit hex string. */
  color?: string;
  /** Mean particle radius in px. */
  size?: number;
  /** Mean particle opacity (0–1). */
  opacity?: number;
  /** Vertical floating speed in px per frame (positive drifts upward). */
  drift?: number;
  /** 3-D perspective depth intensity (0–1). */
  depth?: number;
}

interface Particle {
  angle: number;
  radius: number;
  y: number;
  size: number;
  angularSpeed: number;
  opacity: number;
  screenX: number;
  screenY: number;
  projectedScale: number;
}

const MOBILE_BREAKPOINT = 768;
const SPREAD_FACTOR = 1.15;

function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;

  if (!/^[0-9a-f]{6}$/i.test(full)) return `rgba(240,225,196,${alpha})`;

  const n = Number.parseInt(full, 16);
  return `rgba(${(n >> 16) & 0xff},${(n >> 8) & 0xff},${n & 0xff},${alpha})`;
}

function deriveProjection(depth: number) {
  const t = Math.max(0, Math.min(1, depth));
  const fov = 800 - t * 600;
  const perspectiveDistance = 100 + t * 700;
  const depthRange = t * Math.min(400, fov + perspectiveDistance - 1);
  return { fov, perspectiveDistance, depthRange };
}

function spawnParticle(
  width: number,
  height: number,
  size: number,
  opacity: number
): Particle {
  const sizeVariance = size * 0.38;
  const opacityVariance = Math.min(0.07, opacity * 0.45);
  return {
    angle: Math.random() * Math.PI * 2,
    radius: Math.random() * Math.max(width, height) * SPREAD_FACTOR,
    y: (Math.random() - 0.5) * height * 2,
    size: Math.max(0.6, size - sizeVariance + Math.random() * sizeVariance * 2),
    // Gentle, slow orbital rotation
    angularSpeed: 0.0005 + Math.random() * 0.00045,
    opacity: Math.min(
      1,
      Math.max(
        0.02,
        opacity - opacityVariance + Math.random() * opacityVariance * 2
      )
    ),
    screenX: 0,
    screenY: 0,
    projectedScale: 1,
  };
}

/**
 * Magic UI Floating3DParticles tuned for calm, dreamy slow upward drift,
 * low opacity, fewer dots, and zero idle RAF when off-screen or tab-hidden.
 */
export function Floating3DParticles({
  quantity = 48,
  color = "#F0E1C4",
  size = 2.6,
  opacity = 0.15,
  drift = 0.28,
  depth = 0.55,
  className,
  style,
  ...canvasProps
}: Floating3DParticlesProps) {
  const budget = usePerformanceProfile();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const colorRef = React.useRef(color);

  React.useEffect(() => {
    colorRef.current = color;
  }, [color]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let mounted = true;
    let visible = true;
    let rafId: number | null = null;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const { fov, perspectiveDistance, depthRange } = deriveProjection(depth);

    const draw = (p: Particle) => {
      const r = Math.max(0, p.size * p.projectedScale);
      if (r <= 0) return;

      ctx.beginPath();
      ctx.fillStyle = hexToRgba(colorRef.current, p.opacity);
      ctx.arc(p.screenX, p.screenY, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const paintStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      for (const p of particles) {
        const denom = Math.max(1, fov + perspectiveDistance);
        const scale = fov / denom;
        p.screenX = cx + Math.cos(p.angle) * p.radius * scale;
        p.screenY = cy + p.y * scale;
        p.projectedScale = scale;
        draw(p);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = () => {
      rafId = null;
      if (!mounted || !visible || document.hidden) return;

      if (budget.reducedMotion) {
        paintStatic();
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      for (const p of particles) {
        p.angle += p.angularSpeed;
        p.y -= drift;

        if (p.y < -height) {
          p.y = height;
          p.radius = Math.random() * Math.max(width, height) * SPREAD_FACTOR;
        } else if (p.y > height) {
          p.y = -height;
          p.radius = Math.random() * Math.max(width, height) * SPREAD_FACTOR;
        }

        const denom = Math.max(
          1,
          fov + perspectiveDistance + Math.sin(p.angle) * depthRange
        );
        const scale = fov / denom;

        p.screenX = cx + Math.cos(p.angle) * p.radius * scale;
        p.screenY = cy + p.y * scale;
        p.projectedScale = scale;
      }

      particles.sort((a, b) => a.projectedScale - b.projectedScale);
      for (const p of particles) draw(p);

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!mounted || !visible || document.hidden) return;
      if (budget.reducedMotion) {
        paintStatic();
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));

      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, budget.maxDpr));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      const tierMultiplier =
        budget.tier === "high" ? 1 : budget.tier === "balanced" ? 0.6 : 0.35;
      const count = Math.max(
        budget.reducedMotion ? 0 : 8,
        Math.round(quantity * tierMultiplier * (isMobile ? 0.55 : 1))
      );

      particles = Array.from({ length: count }, () =>
        spawnParticle(width, height, size, opacity)
      );

      if (budget.reducedMotion) {
        paintStatic();
      }
    };

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);
    else window.addEventListener("resize", resize);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = Boolean(entries.at(-1)?.isIntersecting);
          if (visible) startLoop();
          else stopLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);
    }

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    startLoop();

    return () => {
      mounted = false;
      stopLoop();
      ro?.disconnect();
      if (!ro) window.removeEventListener("resize", resize);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [quantity, size, opacity, drift, depth, budget.maxDpr, budget.tier, budget.reducedMotion]);

  if (budget.reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      style={style}
      {...canvasProps}
    />
  );
}
