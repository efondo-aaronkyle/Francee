"use client";

import React from "react";
import { usePerformanceProfile } from "@/lib/device";
import { cn } from "@/lib/utils";

export interface ProgressiveBlurProps {
  className?: string;
  height?: string;
  position?: "top" | "bottom" | "both";
  blurLevels?: number[];
}

/**
 * Performance-aware Magic UI ProgressiveBlur:
 * - High-end: smooth multi-stop backdrop-filter blur gradient.
 * - Balanced: 3 lightweight blur stops to keep mobile scrolling at 60fps.
 * - Lite / low-RAM: zero backdrop-filter; renders a subtle edge softness veil instead.
 */
export function ProgressiveBlur({
  className,
  height = "6.5rem",
  position = "bottom",
  blurLevels = [0.5, 1, 2, 4, 8, 14],
}: ProgressiveBlurProps) {
  const { tier, reducedMotion } = usePerformanceProfile();

  if (reducedMotion || tier === "lite") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "progressive-blur pointer-events-none inset-x-0 z-30",
          position === "top"
            ? "top-0 bg-linear-to-b from-[color-mix(in_srgb,var(--ivory)_55%,transparent)] to-transparent"
            : "bottom-0 bg-linear-to-t from-[color-mix(in_srgb,var(--ivory)_45%,transparent)] to-transparent",
          className
        )}
        style={{ height }}
      />
    );
  }

  const levels = tier === "high" ? blurLevels : [1, 3, 6];
  const step = 100 / levels.length;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "progressive-blur pointer-events-none inset-x-0 z-30",
        position === "top"
          ? "top-0"
          : position === "bottom"
            ? "bottom-0"
            : "inset-y-0",
        className
      )}
      style={{ height: position === "both" ? "100%" : height }}
    >
      {levels.map((level, index) => {
        const start = index * step;
        const maskGradient =
          position === "both"
            ? "linear-gradient(rgba(0,0,0,0) 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, rgba(0,0,0,0) 100%)"
            : index === levels.length - 1
              ? `linear-gradient(to ${position}, rgba(0,0,0,0) ${Math.max(0, 100 - step)}%, rgba(0,0,0,1) 100%)`
              : `linear-gradient(to ${position}, rgba(0,0,0,0) ${start}%, rgba(0,0,0,1) ${start + step}%, rgba(0,0,0,1) ${Math.min(100, start + step * 2)}%, rgba(0,0,0,0) ${Math.min(100, start + step * 3)}%)`;

        return (
          <div
            key={`blur-${level}-${index}`}
            className="absolute inset-0"
            style={{
              zIndex: index + 1,
              backdropFilter: `blur(${level}px)`,
              WebkitBackdropFilter: `blur(${level}px)`,
              maskImage: maskGradient,
              WebkitMaskImage: maskGradient,
            }}
          />
        );
      })}
    </div>
  );
}
