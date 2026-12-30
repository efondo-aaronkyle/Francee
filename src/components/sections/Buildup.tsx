"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { CONTENT } from "@/content";
import { Atmosphere } from "@/components/sections/Atmosphere";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { TextAnimate } from "@/components/magicui/text-animate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LUXURY_EASE, Magnetic } from "@/components/reactbits/motion-primitives";

export function Buildup({
  revealed,
  onReveal,
}: {
  revealed: boolean;
  onReveal: () => void;
}) {
  const t = CONTENT.buildup;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setStep(3);
      return;
    }
    const timers = [
      window.setTimeout(() => setStep(1), 280),
      window.setTimeout(() => setStep(2), 1450),
      window.setTimeout(() => setStep(3), 2750),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [inView, reduced]);

  const activeStep = revealed ? 3 : step;

  return (
    <section
      className="scene buildup"
      id="buildup"
      aria-labelledby="buildup-title"
      ref={ref}
    >
      <Atmosphere />
      <HeartGridBackdrop tone="midnight" cellSize={68} squares={[16, 10]} />

      <div className="buildup__inner relative z-10">
        <h2 id="buildup-title" className="sr-only">
          {t.srTitle}
        </h2>

        {/* Delicate vertical champagne light thread leading into midnight */}
        <motion.span
          aria-hidden="true"
          className="buildup__stem"
          initial={{ scaleY: 0, opacity: 0 }}
          animate={
            activeStep >= 1
              ? { scaleY: 1, opacity: 1 }
              : { scaleY: 0, opacity: 0 }
          }
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
        />

        <div
          className="buildup__badge-wrap"
          style={{ visibility: activeStep >= 1 ? "visible" : "hidden" }}
        >
          {activeStep >= 1 && (
            <BlurFade duration={0.75} offset={10} blur="4px">
              <div className="relative inline-flex overflow-hidden rounded-full">
                <Badge variant="midnight" className="relative pr-5 pl-4">
                  <Sparkles
                    size={12}
                    className="text-[var(--gold)]"
                    aria-hidden="true"
                  />
                  <span>{t.badge}</span>
                </Badge>
                <BorderBeam
                  size={44}
                  duration={7}
                  borderWidth={1}
                  colorFrom="var(--champagne)"
                  colorTo="var(--lavender)"
                />
              </div>
            </BlurFade>
          )}
        </div>

        <div className="buildup__lines" aria-live="polite">
          <div style={{ visibility: activeStep >= 1 ? "visible" : "hidden" }}>
            {activeStep >= 1 ? (
              <BlurFade delay={0.18} duration={0.85} offset={14} blur="5px">
                <TextAnimate
                  as="p"
                  by="word"
                  animation="blurInUp"
                  startOnView={false}
                  duration={0.6}
                  className="buildup__first"
                >
                  {t.first}
                </TextAnimate>
              </BlurFade>
            ) : (
              <p className="buildup__first">{t.first}</p>
            )}
          </div>

          <div style={{ visibility: activeStep >= 2 ? "visible" : "hidden" }}>
            {activeStep >= 2 ? (
              <BlurFade duration={0.85} offset={14} blur="5px">
                <TextAnimate
                  as="p"
                  by="word"
                  animation="blurInUp"
                  startOnView={false}
                  duration={0.65}
                  className="buildup__second"
                >
                  {t.second}
                </TextAnimate>
              </BlurFade>
            ) : (
              <p className="buildup__second">{t.second}</p>
            )}
          </div>
        </div>

        <div className="buildup__action">
          {activeStep >= 3 && !revealed && (
            <BlurFade duration={0.8} offset={10} blur="4px">
              <Magnetic strength={0.18}>
                <Button variant="outlineLight" onClick={onReveal} className="group">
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
          )}
        </div>
      </div>
    </section>
  );
}
