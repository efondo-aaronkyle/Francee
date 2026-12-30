"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { smoothScrollTo } from "@/lib/utils";

export interface ChapterItem {
  readonly id: string;
  readonly label: string;
  readonly dark?: boolean;
}

/**
 * ReUI-inspired minimal Scrollspy chapter indicator:
 * - Zero scroll-event listeners (uses a single lightweight IntersectionObserver).
 * - Visible only on roomy viewports (`lg:flex`) so mobile stays completely uncluttered.
 * - Automatically adapts ink color when entering the midnight violet New Year scene.
 */
export function ChapterScrollspy({
  chapters,
}: {
  chapters: readonly ChapterItem[];
}) {
  const reduced = useReducedMotion() ?? false;
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? "");

  useEffect(() => {
    const elements = chapters
      .map((ch) => document.getElementById(ch.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  const activeChapter = chapters.find((ch) => ch.id === activeId);
  const isDark = Boolean(activeChapter?.dark);

  return (
    <nav
      aria-label="Chapters"
      className={isDark ? "scrollspy is-dark" : "scrollspy"}
    >
      <ul className="scrollspy__list">
        {chapters.map((chapter) => {
          const isActive = chapter.id === activeId;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                className={isActive ? "scrollspy__btn is-active" : "scrollspy__btn"}
                aria-current={isActive ? "location" : undefined}
                aria-label={chapter.label}
                onClick={() => smoothScrollTo(chapter.id, reduced)}
              >
                <span className="scrollspy__dot" aria-hidden="true" />
                <span className="scrollspy__label">{chapter.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
