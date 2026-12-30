"use client";

import { memo } from "react";
import {
  motion,
  type DOMMotionComponents,
  type MotionProps,
  type Variants,
} from "motion/react";
import { usePerformanceProfile } from "@/lib/device";
import { cn } from "@/lib/utils";

type AnimationType = "text" | "word" | "character" | "line";
type AnimationVariant =
  | "fadeIn"
  | "blurIn"
  | "blurInUp"
  | "blurInDown"
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight"
  | "scaleUp";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const motionElements = {
  article: motion.article,
  div: motion.div,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  li: motion.li,
  p: motion.p,
  section: motion.section,
  span: motion.span,
} as const;

type MotionElementType = Extract<
  keyof DOMMotionComponents,
  keyof typeof motionElements
>;

export interface TextAnimateProps extends Omit<MotionProps, "children"> {
  id?: string;
  children: string;
  className?: string;
  segmentClassName?: string;
  delay?: number;
  duration?: number;
  variants?: Variants;
  as?: MotionElementType;
  by?: AnimationType;
  startOnView?: boolean;
  once?: boolean;
  animation?: AnimationVariant;
  accessible?: boolean;
}

function buildItemVariant(variant: AnimationVariant): Variants {
  const ease = LUXURY_EASE;
  switch (variant) {
    case "blurIn":
      return {
        hidden: { opacity: 0, filter: "blur(8px)" },
        show: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.55, ease } },
      };
    case "blurInUp":
      return {
        hidden: { opacity: 0, filter: "blur(8px)", y: 14 },
        show: {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          transition: { duration: 0.6, ease },
        },
      };
    case "blurInDown":
      return {
        hidden: { opacity: 0, filter: "blur(8px)", y: -14 },
        show: {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          transition: { duration: 0.6, ease },
        },
      };
    case "slideUp":
      return {
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
      };
    case "slideDown":
      return {
        hidden: { opacity: 0, y: -14 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
      };
    case "slideLeft":
      return {
        hidden: { opacity: 0, x: 16 },
        show: { opacity: 1, x: 0, transition: { duration: 0.55, ease } },
      };
    case "slideRight":
      return {
        hidden: { opacity: 0, x: -16 },
        show: { opacity: 1, x: 0, transition: { duration: 0.55, ease } },
      };
    case "scaleUp":
      return {
        hidden: { opacity: 0, scale: 0.92 },
        show: { opacity: 1, scale: 1, transition: { duration: 0.55, ease } },
      };
    case "fadeIn":
    default:
      return {
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
      };
  }
}

/**
 * Magic UI TextAnimate adapted for high & low-end devices:
 * - Automatically steps down blur filters to GPU-only slideUp/fadeIn when DevicePerformanceProfile disables blur.
 * - On `lite` devices, animates as whole text block instead of dozens of per-word DOM spans.
 */
const TextAnimateBase = ({
  children,
  delay = 0,
  duration = 0.45,
  variants,
  className,
  segmentClassName,
  as: Component = "p",
  startOnView = true,
  once = true,
  by = "word",
  animation = "blurInUp",
  accessible = true,
  ...props
}: TextAnimateProps) => {
  const { enableBlur, tier, reducedMotion } = usePerformanceProfile();
  const MotionComponent = motionElements[Component];

  const effectiveBy: AnimationType =
    reducedMotion || tier === "lite" ? "text" : by;

  let effectiveAnimation: AnimationVariant = animation;
  if (!enableBlur) {
    if (animation === "blurInUp") effectiveAnimation = "slideUp";
    else if (animation === "blurInDown") effectiveAnimation = "slideDown";
    else if (animation === "blurIn") effectiveAnimation = "fadeIn";
  }

  let segments: string[];
  switch (effectiveBy) {
    case "word":
      segments = children.split(/(\s+)/);
      break;
    case "character":
      segments = Array.from(children);
      break;
    case "line":
      segments = children.split("\n");
      break;
    case "text":
    default:
      segments = [children];
      break;
  }

  const stagger =
    segments.length > 1
      ? Math.min(0.055, duration / Math.max(1, segments.length))
      : 0;

  const containerVariants: Variants = {
    hidden: { opacity: 1 },
    show: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const itemVariants = variants ?? buildItemVariant(effectiveAnimation);

  return (
    <MotionComponent
      variants={containerVariants}
      initial="hidden"
      whileInView={startOnView ? "show" : undefined}
      animate={startOnView ? undefined : "show"}
      viewport={{ once, amount: 0.35 }}
      className={cn(
        effectiveBy === "line" ? "whitespace-pre-wrap" : "whitespace-normal",
        className
      )}
      aria-label={accessible ? children : undefined}
      {...props}
    >
      {segments.map((segment, i) => {
        if (effectiveBy === "word" && /^\s+$/.test(segment)) {
          return <span key={`space-${i}`}>{segment}</span>;
        }
        return (
          <motion.span
            key={`${effectiveBy}-${i}`}
            variants={itemVariants}
            className={cn(
              effectiveBy === "line"
                ? "block"
                : effectiveBy === "text"
                  ? "inline"
                  : "inline-block whitespace-pre",
              segmentClassName
            )}
            aria-hidden={accessible ? true : undefined}
          >
            {segment}
          </motion.span>
        );
      })}
    </MotionComponent>
  );
};

export const TextAnimate = memo(TextAnimateBase);
