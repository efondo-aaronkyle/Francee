"use client";

import { useMemo, type CSSProperties } from "react";

const randomInRange = (min: number, max: number) => min + Math.random() * (max - min);

export function CelebrationPetals({ count = 44 }: { count?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => {
        const isHeart = idx % 8 === 2;
        const isStar = idx % 8 === 6;
        const angle = randomInRange(-Math.PI * 0.95, -Math.PI * 0.05);
        const radius = randomInRange(14, 38);
        const bx = Math.cos(angle) * radius;
        const by = Math.sin(angle) * radius * 1.1;
        const ex = bx * randomInRange(1.1, 1.8) + randomInRange(-8, 8);
        const style = {
          "--bx": `${bx.toFixed(1)}vw`,
          "--by": `${by.toFixed(1)}vh`,
          "--ex": `${ex.toFixed(1)}vw`,
          "--ey": `${randomInRange(52, 78).toFixed(1)}vh`,
          "--r1": `${randomInRange(-120, 120).toFixed(0)}deg`,
          "--r2": `${randomInRange(-420, 420).toFixed(0)}deg`,
          "--size":
            isHeart || isStar
              ? `${randomInRange(13, 18).toFixed(0)}px`
              : `${randomInRange(9, 17).toFixed(0)}px`,
          "--dur": `${randomInRange(5.2, 8.4).toFixed(2)}s`,
          "--delay": `${randomInRange(0, 0.7).toFixed(2)}s`,
        } as CSSProperties;

        return {
          id: idx,
          glyph: isHeart ? "♡" : isStar ? "✦" : null,
          tone: idx % 3,
          style,
        };
      }),
    [count]
  );

  return (
    <div className="petals" aria-hidden="true">
      {items.map((item) =>
        item.glyph ? (
          <span key={item.id} className="petal petal--glyph" style={item.style}>
            {item.glyph}
          </span>
        ) : (
          <span
            key={item.id}
            className={`petal petal--t${item.tone}`}
            style={item.style}
          />
        )
      )}
    </div>
  );
}
