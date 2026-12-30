"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { usePerformanceProfile } from "@/lib/device";
import { cn } from "@/lib/utils";

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function createFadeUp(delay = 0, duration = 1.35, y = 14) {
  return {
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration, delay, ease: LUXURY_EASE },
  };
}

export interface MaskedLine {
  text: string;
  em?: boolean;
  node?: React.ReactNode;
}

/**
 * ReactBits-inspired editorial SplitMaskText:
 * reveals each line upward from behind an overflow mask with refined easing.
 */
export function SplitMaskText({
  lines,
  baseDelay = 0,
  stagger = 0.16,
}: {
  lines: readonly MaskedLine[];
  baseDelay?: number;
  stagger?: number;
}) {
  return (
    <>
      {lines.map((line, idx) => (
        <motion.span
          key={line.text}
          className="mask"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.45 }}
        >
          <motion.span
            className={line.em ? "mask__in is-em" : "mask__in"}
            variants={{
              hidden: { y: "115%" },
              shown: {
                y: "0%",
                transition: {
                  duration: 1.15,
                  delay: baseDelay + idx * stagger,
                  ease: LUXURY_EASE,
                },
              },
            }}
          >
            {line.node ?? line.text}
          </motion.span>
        </motion.span>
      ))}
    </>
  );
}

/**
 * Gentle scroll-linked vertical reveal (editorial fade-up, GPU-only transform & opacity).
 */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  amount = 0.32,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  amount?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 1.05, delay, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked vertical parallax float for handwritten marginalia notes.
 * Automatically becomes static on low-end / reduced-motion devices.
 */
export function ParallaxFloat({
  children,
  distance = 18,
  className,
}: {
  children: React.ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { enableParallax } = usePerformanceProfile();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={enableParallax ? { y } : undefined}
    >
      {children}
    </motion.div>
  );
}

/**
 * ReactBits-inspired subtle Magnetic wrapper (gentle pull on fine desktop pointers; inert on touch & low-end).
 */
export function Magnetic({
  children,
  strength = 0.22,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { enableMagnetic } = usePerformanceProfile();
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const x = useSpring(pos.x, { stiffness: 180, damping: 18, mass: 0.3 });
  const y = useSpring(pos.y, { stiffness: 180, damping: 18, mass: 0.3 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setPos({ x: relX * strength, y: relY * strength });
  };

  const handleLeave = () => {
    if (!enableMagnetic) return;
    setPos({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={enableMagnetic ? { x, y } : undefined}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}
