"use client";

import { Music2 } from "lucide-react";
import { CONTENT } from "@/content";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { TextAnimate } from "@/components/magicui/text-animate";
import { Badge } from "@/components/ui/badge";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import {
  ParallaxFloat,
  SplitMaskText,
} from "@/components/reactbits/motion-primitives";

export function Notes({ soundOn }: { soundOn: boolean }) {
  const t = CONTENT.notes;
  const music = CONTENT.music;

  return (
    <section className="notes" id="little-things" aria-labelledby="notes-title">
      <HeartGridBackdrop tone="light" cellSize={68} squares={[16, 12]} />

      <h2 id="notes-title" className="notes__title relative z-10">
        <SplitMaskText lines={t.title} />
      </h2>

      <ul className="notes__list relative z-10">
        {t.items.map((item, idx) => {
          const numeral = String(idx + 1).padStart(2, "0");
          return (
            <li
              key={item.text}
              className={`note note--${item.style} note--p${idx % 6}`}
            >
              <span className="note__num" aria-hidden="true">
                {numeral}
              </span>
              {item.style === "hand" ? (
                <ParallaxFloat distance={14}>
                  <TextAnimate
                    as="p"
                    by="word"
                    animation="blurInUp"
                    delay={0.05}
                    duration={0.55}
                    className="note__text"
                  >
                    {item.text}
                  </TextAnimate>
                </ParallaxFloat>
              ) : (
                <TextAnimate
                  as="p"
                  by="word"
                  animation="blurInUp"
                  delay={0.05}
                  duration={0.6}
                  className="note__text"
                >
                  {item.text}
                </TextAnimate>
              )}
            </li>
          );
        })}
      </ul>

      {/* Editorial Song Lyric Keepsake Plaque (playback stays on the bottom-right sound button) */}
      <BlurFade
        inView
        inViewMargin="-40px"
        offset={20}
        duration={0.85}
        blur="5px"
        className="lyric-plaque relative z-10"
      >
        <figure
          className={
            soundOn ? "lyric-plaque__card is-playing" : "lyric-plaque__card"
          }
        >
          <BorderBeam
            size={110}
            duration={12}
            borderWidth={1}
            colorFrom="var(--gold)"
            colorTo="var(--lavender)"
          />

          <figcaption className="lyric-plaque__top">
            <span className="lyric-plaque__disc" aria-hidden="true">
              <span className="lyric-plaque__disc-core" />
            </span>

            <Badge variant="editorial" className="px-3 py-1 text-[0.64rem]">
              <Music2 size={11} strokeWidth={1.8} aria-hidden="true" />
              <span>{music.trackTitle}</span>
            </Badge>
          </figcaption>

          <blockquote className="lyric-plaque__quote">
            <span className="lyric-plaque__mark" aria-hidden="true">
              “
            </span>
            <span className="lyric-plaque__lines">
              {music.highlightLines.map((line) => (
                <span key={line} className="lyric-plaque__line">
                  {line}
                </span>
              ))}
            </span>
          </blockquote>
        </figure>
      </BlurFade>
    </section>
  );
}
