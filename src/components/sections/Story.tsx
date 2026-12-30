"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { CONTENT } from "@/content";
import { TextAnimate } from "@/components/magicui/text-animate";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import { SplitMaskText } from "@/components/reactbits/motion-primitives";

function ScrollHint() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 160], [1, 0]);

  return (
    <motion.div className="scroll-hint" style={{ opacity }} aria-hidden="true">
      <span className="scroll-hint__label">{CONTENT.story.scrollHint}</span>
      <span className="scroll-hint__line" />
    </motion.div>
  );
}

export function Story() {
  const t = CONTENT.story;

  return (
    <section className="story" id="story" aria-labelledby="story-title">
      <HeartGridBackdrop tone="light" cellSize={68} squares={[16, 10]} />

      <h2 id="story-title" className="story__title relative z-10">
        <SplitMaskText lines={t.title} baseDelay={0.2} />
      </h2>

      <div className="story__copy relative z-10">
        {t.lines.map((line, i) => (
          <div key={line} className="story__line">
            <TextAnimate
              as="p"
              by="word"
              animation="blurInUp"
              delay={0.12 + i * 0.18}
              duration={0.65}
            >
              {line}
            </TextAnimate>
          </div>
        ))}

        <div className="story__aside">
          <TextAnimate
            as="p"
            by="word"
            animation="fadeIn"
            delay={0.35}
            duration={0.5}
            className="hand"
          >
            {t.aside}
          </TextAnimate>
        </div>
      </div>

      <ScrollHint />
    </section>
  );
}
