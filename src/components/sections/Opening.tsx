"use client";

import { motion } from "motion/react";
import { CONTENT } from "@/content";
import { usePerformanceProfile } from "@/lib/device";
import { BlurFade } from "@/components/magicui/blur-fade";
import { TextAnimate } from "@/components/magicui/text-animate";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import { Button } from "@/components/ui/button";
import { LUXURY_EASE, Magnetic } from "@/components/reactbits/motion-primitives";

export function Opening({ onOpen }: { onOpen: () => void }) {
  const t = CONTENT.opening;
  const { enableBlur } = usePerformanceProfile();

  return (
    <motion.section
      className="opening"
      aria-label={t.ariaLabel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={
        enableBlur
          ? { opacity: 0, y: -24, filter: "blur(6px)" }
          : { opacity: 0, y: -20 }
      }
      transition={{ duration: 0.95, ease: LUXURY_EASE }}
    >
      <div className="opening__glow" aria-hidden="true" />
      <HeartGridBackdrop tone="light" cellSize={62} squares={[18, 12]} />

      <div className="opening__inner">
        <TextAnimate
          as="p"
          by="character"
          animation="blurInUp"
          delay={0.16}
          duration={0.55}
          startOnView={false}
          className="eyebrow"
        >
          {t.label}
        </TextAnimate>

        <h1 className="opening__title">
          <TextAnimate
            as="span"
            by="character"
            animation="blurInUp"
            delay={0.48}
            duration={0.65}
            startOnView={false}
            className="opening__name"
          >
            {t.name}
          </TextAnimate>
        </h1>

        <TextAnimate
          as="p"
          by="word"
          animation="blurInUp"
          delay={0.95}
          duration={0.6}
          startOnView={false}
          className="opening__sub"
        >
          {t.sub}
        </TextAnimate>

        <BlurFade delay={1.4} duration={1.0} offset={12} blur="4px">
          <Magnetic strength={0.18}>
            <Button variant="quiet" onClick={onOpen} className="group">
              <span>{t.button}</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
              >
                →
              </span>
            </Button>
          </Magnetic>
        </BlurFade>

        <TextAnimate
          as="p"
          by="word"
          animation="fadeIn"
          delay={1.85}
          duration={0.5}
          startOnView={false}
          className="signature opening__signature"
        >
          {t.signature}
        </TextAnimate>
      </div>
    </motion.section>
  );
}
