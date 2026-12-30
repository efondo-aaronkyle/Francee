"use client";

import { useEffect, useState } from "react";

export type PerformanceTier = "high" | "balanced" | "lite";

export interface MotionBudget {
  readonly tier: PerformanceTier;
  readonly reducedMotion: boolean;
  readonly enableBlur: boolean;
  readonly enableParticles: boolean;
  readonly particleCount: number;
  readonly maxDpr: number;
  readonly enableParallax: boolean;
  readonly enableMagnetic: boolean;
  readonly petalCount: number;
  readonly confettiCount: number;
  readonly sparkleCount: number;
}

const BUDGETS: Record<PerformanceTier, Omit<MotionBudget, "tier" | "reducedMotion">> = {
  high: {
    enableBlur: true,
    enableParticles: true,
    particleCount: 40,
    maxDpr: 1.5,
    enableParallax: true,
    enableMagnetic: true,
    petalCount: 42,
    confettiCount: 26,
    sparkleCount: 7,
  },
  balanced: {
    enableBlur: false,
    enableParticles: true,
    particleCount: 18,
    maxDpr: 1,
    enableParallax: true,
    enableMagnetic: false,
    petalCount: 26,
    confettiCount: 16,
    sparkleCount: 5,
  },
  lite: {
    enableBlur: false,
    enableParticles: false,
    particleCount: 0,
    maxDpr: 1,
    enableParallax: false,
    enableMagnetic: false,
    petalCount: 14,
    confettiCount: 10,
    sparkleCount: 3,
  },
};

type ExtendedNavigator = Navigator & {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
};

/**
 * OOP hardware & accessibility capability detector.
 * Adapts animation richness automatically so both flagship desktops and
 * low-RAM / budget mobile devices maintain smooth 60fps scrolling.
 */
export class DevicePerformanceProfile {
  public static detect(): MotionBudget {
    if (typeof window === "undefined") {
      return {
        tier: "balanced",
        reducedMotion: false,
        ...BUDGETS.balanced,
      };
    }

    const nav = window.navigator as ExtendedNavigator;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const cores = nav.hardwareConcurrency ?? 4;
    const memoryGb = nav.deviceMemory ?? 4;
    const saveData = Boolean(nav.connection?.saveData);
    const slowNetwork =
      nav.connection?.effectiveType === "slow-2g" ||
      nav.connection?.effectiveType === "2g";

    if (reducedMotion) {
      return {
        tier: "lite",
        reducedMotion: true,
        enableBlur: false,
        enableParticles: false,
        particleCount: 0,
        maxDpr: 1,
        enableParallax: false,
        enableMagnetic: false,
        petalCount: 0,
        confettiCount: 0,
        sparkleCount: 3,
      };
    }

    if (saveData || slowNetwork || cores <= 4 || memoryGb <= 3) {
      return { tier: "lite", reducedMotion: false, ...BUDGETS.lite };
    }

    if (coarsePointer || cores <= 6 || memoryGb <= 4) {
      return { tier: "balanced", reducedMotion: false, ...BUDGETS.balanced };
    }

    return { tier: "high", reducedMotion: false, ...BUDGETS.high };
  }
}

const DEFAULT_BUDGET: MotionBudget = {
  tier: "balanced",
  reducedMotion: false,
  ...BUDGETS.balanced,
};

/**
 * React hook adapter over DevicePerformanceProfile.
 * Starts with SSR-safe balanced defaults, then updates on mount and syncs `data-perf` on <html>.
 */
export function usePerformanceProfile(): MotionBudget {
  const [budget, setBudget] = useState<MotionBudget>(DEFAULT_BUDGET);

  useEffect(() => {
    const sync = () => {
      const next = DevicePerformanceProfile.detect();
      setBudget(next);
      document.documentElement.dataset.perf = next.tier;
    };

    sync();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return budget;
}
