"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { CONTENT } from "@/content";
import { usePerformanceProfile } from "@/lib/device";
import { BlurFade } from "@/components/magicui/blur-fade";
import { TextAnimate } from "@/components/magicui/text-animate";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import { LUXURY_EASE } from "@/components/reactbits/motion-primitives";

interface LetterStepProps {
  visible: boolean;
  delay?: number;
  children: React.ReactNode;
}

/**
 * Strictly ordered top-to-bottom reveal wrapper (Magic UI BlurFade-aligned):
 * uses pure GPU transform + opacity on balanced/lite devices and subtle blur on high-end.
 */
function LetterStep({ visible, delay = 0, children }: LetterStepProps) {
  const { enableBlur } = usePerformanceProfile();

  return (
    <motion.div
      initial={
        enableBlur
          ? { opacity: 0, y: 16, filter: "blur(5px)" }
          : { opacity: 0, y: 16 }
      }
      animate={
        visible
          ? enableBlur
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 1, y: 0 }
          : enableBlur
            ? { opacity: 0, y: 16, filter: "blur(5px)" }
            : { opacity: 0, y: 16 }
      }
      transition={{ duration: 0.75, delay, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function Letter() {
  const t = CONTENT.letter;
  const { reducedMotion } = usePerformanceProfile();
  const paperRef = useRef<HTMLElement>(null);
  const inView = useInView(paperRef, { once: true, amount: 0.12 });

  // Total ordered steps: kicker (0), salutation (1), paragraphs (2..n+1), closing/signature (n+2)
  const totalSteps = t.paragraphs.length + 3;
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reducedMotion) {
      setRevealedCount(totalSteps);
      return;
    }

    // Strict top-to-bottom cadence: kicker → Francee, → paragraphs 1..5 → closing & signature
    const scheduleMs = [120, 320, 560, 820, 1080, 1340, 1600, 1860];
    const timers = Array.from({ length: totalSteps }, (_, idx) =>
      window.setTimeout(
        () => setRevealedCount((prev) => Math.max(prev, idx + 1)),
        scheduleMs[idx] ?? 1860 + (idx - scheduleMs.length + 1) * 240
      )
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [inView, reducedMotion, totalSteps]);

  return (
    <section className="letter" id="letter" aria-labelledby="letter-title">
      <HeartGridBackdrop tone="light" cellSize={68} squares={[16, 12]} />

      <BlurFade
        inView
        inViewMargin="-60px"
        offset={26}
        duration={0.85}
        blur="6px"
        className="letter__wrap relative z-10"
      >
        <article ref={paperRef} className="paper">
          <LetterStep visible={revealedCount >= 1}>
            {revealedCount >= 1 ? (
              <TextAnimate
                as="h2"
                id="letter-title"
                by="word"
                animation="blurInUp"
                startOnView={false}
                duration={0.45}
                className="paper__kicker"
              >
                {t.kicker}
              </TextAnimate>
            ) : (
              <h2 id="letter-title" className="paper__kicker">
                {t.kicker}
              </h2>
            )}
          </LetterStep>

          <LetterStep visible={revealedCount >= 2}>
            {revealedCount >= 2 ? (
              <TextAnimate
                as="p"
                by="character"
                animation="blurInUp"
                startOnView={false}
                duration={0.45}
                className="paper__salutation"
              >
                {t.salutation}
              </TextAnimate>
            ) : (
              <p className="paper__salutation">{t.salutation}</p>
            )}
          </LetterStep>

          {t.paragraphs.map((paragraph, idx) => {
            const stepIndex = idx + 3;
            const isVisible = revealedCount >= stepIndex;
            const cls =
              idx === t.paragraphs.length - 1
                ? "paper__p paper__p--ask"
                : "paper__p";

            return (
              <LetterStep key={paragraph} visible={isVisible}>
                {isVisible ? (
                  <TextAnimate
                    as="p"
                    by="word"
                    animation="blurInUp"
                    startOnView={false}
                    duration={0.5}
                    className={cls}
                  >
                    {paragraph}
                  </TextAnimate>
                ) : (
                  <p className={cls}>{paragraph}</p>
                )}
              </LetterStep>
            );
          })}

          <LetterStep visible={revealedCount >= totalSteps}>
            <p className="paper__closing">{t.closing}</p>
            <p className="signature paper__signature">{t.signature}</p>
          </LetterStep>
        </article>
      </BlurFade>
    </section>
  );
}
