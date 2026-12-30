"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { CONTENT } from "@/content";
import { getArtDataUri } from "@/lib/art-frames";
import { usePerformanceProfile } from "@/lib/device";
import { resolveAssetSrc } from "@/lib/utils";
import { BorderBeam } from "@/components/magicui/border-beam";
import { TextAnimate } from "@/components/magicui/text-animate";
import { HeartGridBackdrop } from "@/components/sections/HeartGridBackdrop";
import { OrbitImages } from "@/components/reactbits/orbit-images";
import {
  LUXURY_EASE,
  SplitMaskText,
} from "@/components/reactbits/motion-primitives";

export function Gallery() {
  const t = CONTENT.gallery;
  const budget = usePerformanceProfile();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const resolvedItems = useMemo(
    () =>
      t.photos.map((photo) => ({
        ...photo,
        resolvedSrc: photo.src ? resolveAssetSrc(photo.src) : getArtDataUri(photo.tone),
      })),
    [t.photos]
  );

  const orbitInputs = useMemo(
    () =>
      resolvedItems.map((item) => ({
        src: item.resolvedSrc,
        alt: item.alt,
      })),
    [resolvedItems]
  );

  const handleSelect = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const handleStep = useCallback(
    (delta: number) => {
      setSelectedIndex((prev) => {
        if (prev === null) return null;
        return (prev + delta + resolvedItems.length) % resolvedItems.length;
      });
    },
    [resolvedItems.length]
  );

  useEffect(() => {
    if (selectedIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowRight") handleStep(1);
      else if (e.key === "ArrowLeft") handleStep(-1);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, handleClose, handleStep]);

  const focusedPhoto =
    selectedIndex !== null ? resolvedItems[selectedIndex] : null;

  return (
    <section className="gallery" id="space" aria-labelledby="gallery-title">
      <HeartGridBackdrop tone="light" cellSize={68} squares={[16, 10]} />

      <div className="gallery__header relative z-10">
        <h2 id="gallery-title" className="gallery__title">
          <SplitMaskText lines={t.title} />
        </h2>
      </div>

      <div className="gallery__orbit-stage relative z-10">
        <OrbitImages
          images={orbitInputs}
          shape="ellipse"
          baseWidth={1000}
          radiusX={360}
          radiusY={120}
          rotation={-6}
          duration={budget.tier === "lite" ? 46 : 34}
          itemSize={148}
          itemRadius={14}
          depth={0.6}
          shadow={0.35}
          hoverScale={1.08}
          hoverSpeed={0.22}
          showPath
          pathColor="color-mix(in srgb, var(--lavender) 46%, transparent)"
          pathWidth={1.5}
          draggable
          clickToFront
          paused={selectedIndex !== null}
          onItemClick={handleSelect}
          className="max-w-[58rem]"
          centerContent={
            <div className="orbit-center">
              <p className="orbit-center__title">{t.centerTitle}</p>
              <p className="orbit-center__hint">{t.centerHint}</p>
            </div>
          }
        />
      </div>

      <div className="gallery__note relative z-10">
        <TextAnimate
          as="p"
          by="word"
          animation="blurInUp"
          delay={0.1}
          duration={0.6}
        >
          {t.note}
        </TextAnimate>
      </div>

      {/* Focused Memory Lightbox */}
      <AnimatePresence>
        {focusedPhoto && selectedIndex !== null && (
          <motion.div
            className="memory-modal"
            role="dialog"
            aria-modal="true"
            aria-label={focusedPhoto.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={handleClose}
          >
            <motion.div
              className="memory-modal__card"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <BorderBeam
                size={110}
                duration={10}
                borderWidth={1.2}
                colorFrom="var(--gold)"
                colorTo="var(--lavender)"
              />

              <button
                type="button"
                className="memory-modal__close"
                onClick={handleClose}
                aria-label={t.closeLabel}
              >
                <X size={18} strokeWidth={1.6} />
              </button>

              <div className="memory-modal__frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={focusedPhoto.resolvedSrc}
                  src={focusedPhoto.resolvedSrc}
                  alt={focusedPhoto.alt}
                  className="memory-modal__img"
                />
              </div>

              <div className="memory-modal__meta">
                <span className="memory-modal__index">
                  {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                  {String(resolvedItems.length).padStart(2, "0")}
                </span>

                <TextAnimate
                  key={`cap-${selectedIndex}`}
                  as="p"
                  by="word"
                  animation="blurInUp"
                  startOnView={false}
                  delay={0.08}
                  duration={0.5}
                  className="memory-modal__caption"
                >
                  {focusedPhoto.caption}
                </TextAnimate>

                <div className="memory-modal__nav">
                  <button
                    type="button"
                    className="memory-modal__nav-btn"
                    onClick={() => handleStep(-1)}
                    aria-label={t.prevLabel}
                  >
                    <ChevronLeft size={18} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="memory-modal__nav-btn"
                    onClick={() => handleStep(1)}
                    aria-label={t.nextLabel}
                  >
                    <ChevronRight size={18} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
