"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import confetti from "canvas-confetti";
import { CONTENT } from "@/content";
import { usePerformanceProfile } from "@/lib/device";
import { CELEBRATION_CONFETTI_COLORS } from "@/lib/tokens";
import { Atmosphere } from "@/components/sections/Atmosphere";
import { CelebrationPetals } from "@/components/sections/CelebrationPetals";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { SparklesText } from "@/components/magicui/sparkles-text";
import { TextAnimate } from "@/components/magicui/text-animate";
import { Button } from "@/components/ui/button";
import {
  createFadeUp,
  LUXURY_EASE,
  Magnetic,
  SplitMaskText,
} from "@/components/reactbits/motion-primitives";

function WishSlot({
  active,
  children,
  className,
}: {
  active: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{ visibility: active ? "visible" : "hidden" }}
      aria-hidden={!active}
    >
      {children}
    </div>
  );
}

function WishCelebration({
  onReplay,
  onLetter,
}: {
  onReplay: () => void;
  onLetter: () => void;
}) {
  const t = CONTENT.finale.celebration;
  const reduced = useReducedMotion();
  const budget = usePerformanceProfile();
  const [stage, setStage] = useState(reduced ? 6 : 0);

  useEffect(() => {
    if (reduced) return;

    const fire = (originX: number, angle: number) =>
      confetti({
        particleCount: budget.confettiCount,
        angle,
        spread: 58,
        startVelocity: 34,
        gravity: 0.72,
        ticks: 220,
        scalar: 0.85,
        origin: { x: originX, y: 0.68 },
        colors: CELEBRATION_CONFETTI_COLORS,
      });

    const burstTimer =
      budget.confettiCount > 0
        ? window.setTimeout(() => {
            void fire(0.24, 62);
            if (budget.tier !== "lite") {
              void fire(0.76, 118);
            }
          }, 220)
        : undefined;

    const timers = [220, 1050, 1950, 2850, 3850, 4800].map((ms, i) =>
      window.setTimeout(() => setStage(i + 1), ms)
    );

    return () => {
      if (burstTimer !== undefined) window.clearTimeout(burstTimer);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reduced, budget.confettiCount, budget.tier]);

  return (
    <div className="wish-folio">
      {!reduced && budget.petalCount > 0 && (
        <CelebrationPetals count={budget.petalCount} />
      )}

      <div className="wish-folio__card">
        <BorderBeam
          size={130}
          duration={14}
          borderWidth={1}
          colorFrom="var(--champagne)"
          colorTo="var(--lavender)"
        />

        <WishSlot active={stage >= 1} className="wish-folio__head">
          {stage >= 1 ? (
            <BlurFade duration={0.85} offset={14} blur="5px">
              <p className="wish-folio__eyebrow">{t.eyebrow}</p>
              <SparklesText
                sparklesCount={budget.sparkleCount}
                colors={{ first: "var(--champagne)", second: "var(--lavender)" }}
              >
                <TextAnimate
                  as="p"
                  by="word"
                  animation="blurInUp"
                  startOnView={false}
                  duration={0.6}
                  className="wish-folio__title"
                >
                  {t.headline}
                </TextAnimate>
              </SparklesText>
            </BlurFade>
          ) : (
            <>
              <p className="wish-folio__eyebrow">{t.eyebrow}</p>
              <p className="wish-folio__title">{t.headline}</p>
            </>
          )}
        </WishSlot>

        <ol className="wish-folio__list">
          {t.wishes.map((item, idx) => {
            const visible = stage >= idx + 2;
            return (
              <li
                key={item.numeral}
                className="wish-folio__item"
                style={{ visibility: visible ? "visible" : "hidden" }}
                aria-hidden={!visible}
              >
                {visible ? (
                  <BlurFade duration={0.8} offset={12} blur="4px" className="wish-folio__row">
                    <span className="wish-folio__num">{item.numeral}</span>
                    <TextAnimate
                      as="p"
                      by="word"
                      animation="blurInUp"
                      startOnView={false}
                      duration={0.6}
                      className="wish-folio__text"
                    >
                      {item.text}
                    </TextAnimate>
                  </BlurFade>
                ) : (
                  <div className="wish-folio__row">
                    <span className="wish-folio__num">{item.numeral}</span>
                    <p className="wish-folio__text">{item.text}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <WishSlot active={stage >= 5} className="wish-folio__sign-wrap">
          {stage >= 5 ? (
            <BlurFade duration={0.85} offset={10} blur="4px">
              <p className="signature wish-folio__signature">
                <span className="wish__ink">{t.signature}</span>
              </p>
            </BlurFade>
          ) : (
            <p className="signature wish-folio__signature">{t.signature}</p>
          )}
        </WishSlot>
      </div>

      <WishSlot active={stage >= 6} className="w-full flex justify-center">
        {stage >= 6 ? (
          <BlurFade duration={0.8} offset={10} blur="4px" className="w-full flex justify-center">
            <div className="actions actions--quiet">
              <Magnetic strength={0.16} className="w-full md:w-auto">
                <Button
                  variant="outlineLight"
                  size="lg"
                  onClick={onReplay}
                  className="w-full md:w-auto"
                >
                  {t.replay}
                </Button>
              </Magnetic>
              <Button
                variant="textLight"
                size="lg"
                onClick={onLetter}
                className="w-full md:w-auto"
              >
                {t.toLetter}
              </Button>
            </div>
          </BlurFade>
        ) : (
          <div className="actions actions--quiet">
            <Button variant="outlineLight" size="lg" className="w-full md:w-auto">
              {t.replay}
            </Button>
            <Button variant="textLight" size="lg" className="w-full md:w-auto">
              {t.toLetter}
            </Button>
          </div>
        )}
      </WishSlot>
    </div>
  );
}

export function NewYearFinale({
  openedWish,
  onOpenWish,
  onReplay,
  onLetter,
}: {
  openedWish: boolean;
  onOpenWish: () => void;
  onReplay: () => void;
  onLetter: () => void;
}) {
  const t = CONTENT.finale;
  const budget = usePerformanceProfile();
  const focusRef = useRef<HTMLDivElement>(null);
  const prevState = useRef(openedWish);

  useEffect(() => {
    if (prevState.current !== openedWish && openedWish) {
      focusRef.current?.focus({ preventScroll: true });
    }
    prevState.current = openedWish;
  }, [openedWish]);

  return (
    <section
      className="scene finale"
      id="new-year"
      aria-labelledby="finale-title"
    >
      <Atmosphere showParticles />
      <HeartGridBackdrop tone="midnight" cellSize={68} squares={[16, 10]} />

      <div
        className="finale__inner relative z-10"
        ref={focusRef}
        tabIndex={-1}
        aria-live="polite"
      >
        <AnimatePresence mode="wait">
          {!openedWish ? (
            <motion.div
              key="greeting"
              className="finale-card"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                budget.enableBlur
                  ? { opacity: 0, y: -16, scale: 0.97, filter: "blur(6px)" }
                  : { opacity: 0, y: -14 }
              }
              transition={{ duration: 0.7, ease: LUXURY_EASE }}
            >
              <BorderBeam
                size={130}
                duration={13}
                borderWidth={1}
                colorFrom="var(--champagne)"
                colorTo="var(--lavender)"
              />

              <motion.div className="finale-card__kicker" {...createFadeUp(0.1)}>
                <span className="finale-card__rule" aria-hidden="true" />
                <span>{CONTENT.recipientName}</span>
                <span className="finale-card__sep" aria-hidden="true">
                  ✦
                </span>
                <span>{CONTENT.targetYear}</span>
                <span className="finale-card__rule" aria-hidden="true" />
              </motion.div>

              <h2 id="finale-title" className="finale-card__heading">
                <span className="sr-only">{t.greeting.join(" ")}</span>
                <span aria-hidden="true" className="finale-card__heading-stack">
                  <SplitMaskText
                    baseDelay={0.32}
                    lines={[{ text: t.greeting[0], em: false }]}
                  />
                  <BlurFade delay={0.62} duration={0.95} offset={16} blur="6px">
                    <SparklesText
                      sparklesCount={budget.sparkleCount}
                      colors={{
                        first: "var(--champagne)",
                        second: "var(--lavender)",
                      }}
                    >
                      <span className="finale-card__year">{t.greeting[1]}</span>
                    </SparklesText>
                  </BlurFade>
                </span>
              </h2>

              <motion.span
                aria-hidden="true"
                className="finale-card__diamond"
                {...createFadeUp(1.05, 0.8, 6)}
              >
                ◇
              </motion.span>

              <TextAnimate
                as="p"
                by="word"
                animation="blurInUp"
                startOnView={false}
                delay={1.15}
                duration={0.65}
                className="finale-card__support"
              >
                {t.support}
              </TextAnimate>

              <motion.div className="finale-card__cta" {...createFadeUp(1.7)}>
                <Magnetic strength={0.16}>
                  <Button
                    variant="solidLight"
                    size="lg"
                    onClick={onOpenWish}
                    className="min-w-[14.5rem]"
                  >
                    {t.openWishButton}
                  </Button>
                </Magnetic>
                <Button
                  variant="textLight"
                  size="default"
                  onClick={onLetter}
                  className="text-[0.72rem] tracking-[0.18em]"
                >
                  {t.toLetterButton}
                </Button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="celebration"
              className="flex w-full flex-col items-center"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
            >
              <h2 id="finale-title" className="sr-only">
                {t.celebration.headline}
              </h2>
              <WishCelebration onReplay={onReplay} onLetter={onLetter} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
