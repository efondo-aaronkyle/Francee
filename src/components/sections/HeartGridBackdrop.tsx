"use client";

import { InteractiveGridPattern } from "@/components/magicui/interactive-grid-pattern";

/**
 * DRY section-level heart grid backdrop.
 * Wraps Magic UI InteractiveGridPattern in a soft radial vignette so every page & section
 * shares the same subtle interactive heart texture without visual clutter.
 */
export function HeartGridBackdrop({
  tone = "light",
  cellSize = 66,
  squares = [16, 10],
}: {
  tone?: "light" | "midnight";
  cellSize?: number;
  squares?: [number, number];
}) {
  return (
    <div className="heart-grid-layer" aria-hidden="true">
      <InteractiveGridPattern
        variant="heart"
        tone={tone}
        width={cellSize}
        height={cellSize}
        squares={squares}
      />
    </div>
  );
}
