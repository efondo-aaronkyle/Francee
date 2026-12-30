"use client";

import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { CONTENT } from "@/content";

export function SoundToggle({
  on,
  onToggle,
}: {
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="sound"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? CONTENT.music.ariaTurnOff : CONTENT.music.ariaTurnOn}
    >
      {on ? (
        <Volume2 size={16} strokeWidth={1.5} />
      ) : (
        <VolumeX size={16} strokeWidth={1.5} />
      )}
      <span>{on ? CONTENT.music.labelOn : CONTENT.music.labelOff}</span>
    </button>
  );
}

export function Footer({ onRestart }: { onRestart: () => void }) {
  const t = CONTENT.footer;
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <p className="footer__line">
            <span className="footer__star" aria-hidden="true">
              ✦
            </span>
            <span>{t.line}</span>
          </p>
          <p className="footer__copy">{t.copyright}</p>
        </div>

        <button type="button" className="footer__restart" onClick={onRestart}>
          <RotateCcw size={13} strokeWidth={1.7} aria-hidden="true" />
          <span>{t.restart}</span>
        </button>
      </div>
    </footer>
  );
}
