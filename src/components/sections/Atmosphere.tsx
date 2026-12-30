"use client";

import { Floating3DParticles } from "@/components/magicui/floating-3d-particles";
import { PALETTE } from "@/lib/tokens";

export function Atmosphere({ showParticles = true }: { showParticles?: boolean }) {
  return (
    <div className="atmosphere" aria-hidden="true">
      <span className="atmosphere__light atmosphere__light--a" />
      <span className="atmosphere__light atmosphere__light--b" />
      {showParticles && (
        <Floating3DParticles
          quantity={42}
          color={PALETTE.champagne}
          size={2.5}
          opacity={0.14}
          drift={0.26}
          depth={0.55}
        />
      )}
      <span className="atmosphere__grain" />
    </div>
  );
}
