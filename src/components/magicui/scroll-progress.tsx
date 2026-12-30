"use client";

import { motion, useReducedMotion, useScroll, useSpring, type MotionProps } from "motion/react";
import { cn } from "@/lib/utils";

interface ScrollProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, keyof MotionProps> {
  className?: string;
}

/**
 * Magic UI ScrollProgress adapted to our editorial purple → lavender → champagne palette.
 */
export function ScrollProgress({ className, ...props }: ScrollProgressProps) {
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "progress fixed inset-x-0 top-0 z-60 h-[2.5px] origin-left bg-linear-to-r from-[var(--lavender)] via-[var(--plum)] to-[var(--gold)] pointer-events-none",
        className
      )}
      style={{
        scaleX: reduced ? scrollYProgress : smooth,
      }}
      {...props}
    />
  );
}
