"use client";

import React, { useState } from "react";
import { usePerformanceProfile } from "@/lib/device";
import { cn } from "@/lib/utils";

interface InteractiveGridPatternProps extends React.SVGProps<SVGSVGElement> {
  /** Width of each cell in SVG units. */
  width?: number;
  /** Height of each cell in SVG units. */
  height?: number;
  /** [columns, rows] for high-end viewports (auto-scaled down on balanced/lite devices). */
  squares?: [number, number];
  /** `"heart"` renders delicate interactive hearts; `"square"` renders classic grid cells. */
  variant?: "heart" | "square";
  /** Adapts stroke & hover tint for light paper vs midnight violet surfaces. */
  tone?: "light" | "midnight";
  className?: string;
  squaresClassName?: string;
}

const HEART_PATH =
  "M12 20.2 C 4.5 14.8 4.8 8.2 8.7 7.3 C 10.6 6.9 11.6 8.2 12 9.4 C 12.4 8.2 13.4 6.9 15.3 7.3 C 19.2 8.2 19.5 14.8 12 20.2 Z";

/**
 * Magic UI InteractiveGridPattern enhanced with a romantic Heart cell variant:
 * - Soft plum/lavender/champagne interactive hearts bloom gently on hover/pointer move.
 * - Adapts stroke contrast automatically between light paper & midnight violet sections.
 * - Automatically reduces SVG node count on balanced/lite devices for smooth 60fps.
 */
export function InteractiveGridPattern({
  width = 56,
  height = 56,
  squares = [18, 12],
  variant = "heart",
  tone = "light",
  className,
  squaresClassName,
  ...props
}: InteractiveGridPatternProps) {
  const { tier, reducedMotion } = usePerformanceProfile();
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);

  const [baseCols, baseRows] = squares;
  const horizontal =
    tier === "high"
      ? baseCols
      : tier === "balanced"
        ? Math.min(12, baseCols)
        : Math.min(8, baseCols);
  const vertical =
    tier === "high"
      ? baseRows
      : tier === "balanced"
        ? Math.min(8, baseRows)
        : Math.min(6, baseRows);
  const total = horizontal * vertical;
  const interactive = !reducedMotion && tier !== "lite";

  const heartBaseClasses =
    tone === "midnight"
      ? "stroke-[color-mix(in_srgb,var(--champagne)_16%,transparent)] stroke-[0.9] transition-all duration-700 ease-out"
      : "stroke-[color-mix(in_srgb,var(--lavender)_24%,transparent)] stroke-[0.9] transition-all duration-700 ease-out";

  const heartHoverClasses =
    tone === "midnight"
      ? "fill-[color-mix(in_srgb,var(--champagne)_24%,var(--lavender)_22%)] stroke-[color-mix(in_srgb,var(--champagne)_62%,transparent)] duration-150"
      : "fill-[color-mix(in_srgb,var(--lavender)_34%,var(--champagne)_28%)] stroke-[color-mix(in_srgb,var(--plum)_55%,transparent)] duration-150";

  return (
    <svg
      viewBox={`0 0 ${width * horizontal} ${height * vertical}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn("absolute inset-0 h-full w-full", className)}
      {...props}
    >
      {Array.from({ length: total }).map((_, index) => {
        const col = index % horizontal;
        const row = Math.floor(index / horizontal);
        const x = col * width;
        const y = row * height;
        const isHovered = interactive && hoveredCell === index;

        if (variant === "heart") {
          const heartScale = (Math.min(width, height) * 0.44) / 24;
          const offsetX = x + (width - 24 * heartScale) / 2;
          const offsetY = y + (height - 24 * heartScale) / 2;

          return (
            <g
              key={index}
              className={interactive ? "pointer-events-auto" : "pointer-events-none"}
              onMouseEnter={interactive ? () => setHoveredCell(index) : undefined}
              onMouseLeave={interactive ? () => setHoveredCell(null) : undefined}
            >
              <rect x={x} y={y} width={width} height={height} fill="transparent" />
              <path
                d={HEART_PATH}
                transform={`translate(${offsetX.toFixed(1)} ${offsetY.toFixed(1)}) scale(${heartScale.toFixed(3)})`}
                vectorEffect="non-scaling-stroke"
                className={cn(
                  heartBaseClasses,
                  isHovered ? heartHoverClasses : "fill-transparent",
                  squaresClassName
                )}
              />
            </g>
          );
        }

        return (
          <rect
            key={index}
            x={x}
            y={y}
            width={width}
            height={height}
            className={cn(
              "stroke-[color-mix(in_srgb,var(--lavender)_22%,transparent)] transition-all duration-700 ease-out",
              isHovered
                ? "fill-[color-mix(in_srgb,var(--lilac-mist)_55%,transparent)] duration-150"
                : "fill-transparent",
              squaresClassName
            )}
            onMouseEnter={interactive ? () => setHoveredCell(index) : undefined}
            onMouseLeave={interactive ? () => setHoveredCell(null) : undefined}
          />
        );
      })}
    </svg>
  );
}
