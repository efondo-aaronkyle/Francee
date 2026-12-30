"use client";

import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  type MotionProps,
  type UseInViewOptions,
  type Variants,
} from "motion/react";
import { usePerformanceProfile } from "@/lib/device";

type MarginType = UseInViewOptions["margin"];

interface BlurFadeProps extends MotionProps {
  children: React.ReactNode;
  className?: string;
  variant?: {
    hidden: { y: number };
    visible: { y: number };
  };
  duration?: number;
  delay?: number;
  offset?: number;
  direction?: "up" | "down" | "left" | "right";
  inView?: boolean;
  inViewMargin?: MarginType;
  blur?: string;
}

const getFilter = (v: Variants[string]) =>
  typeof v === "function" ? undefined : v.filter;

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.85,
  delay = 0,
  offset = 14,
  direction = "up",
  inView = false,
  inViewMargin = "-50px",
  blur = "6px",
  ...props
}: BlurFadeProps) {
  const ref = useRef(null);
  const { enableBlur } = usePerformanceProfile();
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin });
  const isInView = !inView || inViewResult;

  const axis = direction === "left" || direction === "right" ? "x" : "y";
  const initialOffset = direction === "right" || direction === "down" ? -offset : offset;

  const defaultVariants: Variants = {
    hidden: {
      [axis]: initialOffset,
      opacity: 0,
      ...(enableBlur ? { filter: `blur(${blur})` } : {}),
    },
    visible: {
      [axis]: 0,
      opacity: 1,
      ...(enableBlur ? { filter: "blur(0px)" } : {}),
    },
  };
  const combinedVariants = variant ?? defaultVariants;

  const hiddenFilter = getFilter(combinedVariants.hidden);
  const visibleFilter = getFilter(combinedVariants.visible);
  const shouldTransitionFilter =
    enableBlur &&
    hiddenFilter != null &&
    visibleFilter != null &&
    hiddenFilter !== visibleFilter;
  const timing = { delay: 0.04 + delay, duration };

  return (
    <AnimatePresence>
      <motion.div
        ref={ref}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        exit="hidden"
        variants={combinedVariants}
        transition={{
          ...timing,
          ease: [0.22, 1, 0.36, 1],
          ...(shouldTransitionFilter ? { filter: timing } : {}),
        }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
