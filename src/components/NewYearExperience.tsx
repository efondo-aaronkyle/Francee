"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { CONTENT } from "@/content";
import { useAmbientSound } from "@/lib/audio";
import { smoothScrollTo } from "@/lib/utils";
import { Footer, SoundToggle } from "@/components/sections/Chrome";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { ProgressiveBlur } from "@/components/magicui/progressive-blur";
import { SmoothCursor } from "@/components/magicui/smooth-cursor";
import { Opening } from "@/components/sections/Opening";
import { Story } from "@/components/sections/Story";
import { Notes } from "@/components/sections/Notes";
import { Gallery } from "@/components/sections/Gallery";
import { Letter } from "@/components/sections/Letter";
import { Buildup } from "@/components/sections/Buildup";
import { NewYearFinale } from "@/components/sections/NewYearFinale";
import { ChapterScrollspy } from "@/components/reui/chapter-scrollspy";

function ExperienceInner() {
  const reduced = useReducedMotion() ?? false;
  const sound = useAmbientSound({
    src: CONTENT.music.src,
    youtubeId: CONTENT.music.youtubeId,
    youtubeStartSeconds: CONTENT.music.youtubeStartSeconds,
  });

  const [phase, setPhase] = useState<"intro" | "journey">("intro");
  const [finaleShown, setFinaleShown] = useState(false);
  const [wishOpened, setWishOpened] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [journeyKey, setJourneyKey] = useState(0);
  const mainRef = useRef<HTMLElement>(null);

  const chapters = useMemo(
    () =>
      CONTENT.chapters.map((ch) =>
        ch.id === "buildup" && finaleShown ? { ...ch, id: "new-year" } : ch
      ),
    [finaleShown]
  );

  useEffect(() => {
    document.body.classList.toggle("is-celebrating", wishOpened);
    return () => document.body.classList.remove("is-celebrating");
  }, [wishOpened]);

  const handleOpen = useCallback(() => {
    void sound.ensureStarted();
    setPhase("journey");
    window.scrollTo(0, 0);
    window.setTimeout(() => mainRef.current?.focus({ preventScroll: true }), 50);
  }, [sound]);

  const handleRevealFinale = useCallback(() => {
    setFinaleShown(true);
  }, []);

  useEffect(() => {
    if (!finaleShown) return;
    const timer = window.setTimeout(() => smoothScrollTo("new-year", reduced), 160);
    return () => window.clearTimeout(timer);
  }, [finaleShown, reduced]);

  const handleReplay = useCallback(() => {
    setWishOpened(false);
    setReplayKey((k) => k + 1);
    window.setTimeout(() => setWishOpened(true), 60);
  }, []);

  const handleToLetter = useCallback(() => {
    smoothScrollTo("letter", reduced);
  }, [reduced]);

  const handleRestart = useCallback(() => {
    setWishOpened(false);
    setFinaleShown(false);
    setReplayKey(0);
    setJourneyKey((k) => k + 1);
    setPhase("intro");
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="app">
      <SmoothCursor />
      <SoundToggle on={sound.on} onToggle={sound.toggle} />

      <AnimatePresence>
        {phase === "intro" && <Opening key="opening" onOpen={handleOpen} />}
      </AnimatePresence>

      {phase === "journey" && (
        <motion.div
          key={journeyKey}
          className="journey"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.2 }}
        >
          <ScrollProgress />
          <ChapterScrollspy chapters={chapters} />

          <main id="main" ref={mainRef} tabIndex={-1}>
            <Story />
            <Notes soundOn={sound.on} />
            <Gallery />
            <Letter />
            <Buildup revealed={finaleShown} onReveal={handleRevealFinale} />
            {finaleShown && (
              <NewYearFinale
                key={replayKey}
                openedWish={wishOpened}
                onOpenWish={() => setWishOpened(true)}
                onReplay={handleReplay}
                onLetter={handleToLetter}
              />
            )}
          </main>

          <ProgressiveBlur position="bottom" height="3.2rem" className="fixed" />
          <Footer onRestart={handleRestart} />
        </motion.div>
      )}
    </div>
  );
}

export function NewYearExperience() {
  return (
    <MotionConfig reducedMotion="user">
      <ExperienceInner />
    </MotionConfig>
  );
}
