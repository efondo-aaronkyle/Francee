import type { ArtTone } from "@/content";
import { PALETTE } from "@/lib/tokens";

/**
 * Generates crisp, museum-grade inline SVG data URIs in our editorial
 * Purple / Lavender / Champagne Gold palette so OrbitImages and the focused
 * memory lightbox look intentional before real photos are dropped in /public/photos/.
 */
const ART_SVG_MAP: Record<ArtTone, string> = {
  twilight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#EFE8F4"/>
        <stop offset="52%" stop-color="#D6C2E4"/>
        <stop offset="100%" stop-color="#8E69A8"/>
      </linearGradient>
      <radialGradient id="g2" cx="50%" cy="105%" r="70%">
        <stop offset="0%" stop-color="${PALETTE.champagne}"/>
        <stop offset="40%" stop-color="#C8A2C8" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="#8E69A8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g1)"/>
    <rect width="600" height="750" fill="url(#g2)"/>
    <circle cx="300" cy="540" r="110" fill="${PALETTE.champagne}" opacity="0.28"/>
  </svg>`,

  bloom: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="b1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F2EAF7"/>
        <stop offset="100%" stop-color="#DFCFEC"/>
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#b1)"/>
    <g transform="translate(300 355)">
      <ellipse cx="0" cy="-96" rx="52" ry="98" fill="${PALETTE.lavender}" fill-opacity="0.76"/>
      <ellipse cx="0" cy="-96" rx="52" ry="98" transform="rotate(72)" fill="${PALETTE.lavender}" fill-opacity="0.76"/>
      <ellipse cx="0" cy="-96" rx="52" ry="98" transform="rotate(144)" fill="${PALETTE.lavender}" fill-opacity="0.76"/>
      <ellipse cx="0" cy="-96" rx="52" ry="98" transform="rotate(216)" fill="${PALETTE.lavender}" fill-opacity="0.76"/>
      <ellipse cx="0" cy="-96" rx="52" ry="98" transform="rotate(288)" fill="${PALETTE.lavender}" fill-opacity="0.76"/>
      <circle r="24" fill="${PALETTE.plum}" fill-opacity="0.88"/>
      <circle r="9" fill="${PALETTE.gold}" fill-opacity="0.95"/>
    </g>
    <path d="M300 475 C 292 555 314 635 300 750" stroke="${PALETTE.plum}" stroke-opacity="0.45" stroke-width="6" fill="none"/>
  </svg>`,

  shadow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <radialGradient id="s1" cx="20%" cy="10%" r="85%">
        <stop offset="0%" stop-color="#F7F1FA"/>
        <stop offset="100%" stop-color="#DFD0EB"/>
      </radialGradient>
      <pattern id="stripes" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <rect x="0" y="0" width="46" height="120" fill="${PALETTE.plum}" fill-opacity="0.16"/>
      </pattern>
    </defs>
    <rect width="600" height="750" fill="url(#s1)"/>
    <rect width="600" height="750" fill="url(#stripes)"/>
  </svg>`,

  spark: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="sp1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F1EAF6"/>
        <stop offset="100%" stop-color="#D8C4E8"/>
      </linearGradient>
      <linearGradient id="sp2" x1="0" y1="0" x2="1" y2="0.2">
        <stop offset="0%" stop-color="${PALETTE.gold}" stop-opacity="0.72"/>
        <stop offset="32%" stop-color="${PALETTE.lavenderSoft}" stop-opacity="0.38"/>
        <stop offset="68%" stop-color="${PALETTE.lavenderSoft}" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="sp3" cx="5%" cy="95%" r="65%">
        <stop offset="0%" stop-color="${PALETTE.champagne}" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="${PALETTE.champagne}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="750" fill="url(#sp1)"/>
    <rect width="600" height="750" fill="url(#sp2)"/>
    <rect width="600" height="750" fill="url(#sp3)"/>
    <path d="M445 190 L452 214 L476 221 L452 228 L445 252 L438 228 L414 221 L438 214 Z" fill="${PALETTE.white}" opacity="0.85"/>
  </svg>`,

  dusk: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="d1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${PALETTE.night}"/>
        <stop offset="55%" stop-color="${PALETTE.plum}"/>
        <stop offset="100%" stop-color="#7B5399"/>
      </linearGradient>
      <radialGradient id="d2" cx="50%" cy="68%" r="28%">
        <stop offset="0%" stop-color="#F7E8CC"/>
        <stop offset="52%" stop-color="${PALETTE.gold}" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="${PALETTE.gold}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="750" fill="url(#d1)"/>
    <circle cx="300" cy="510" r="145" fill="url(#d2)"/>
    <circle cx="170" cy="190" r="2.5" fill="${PALETTE.champagne}" opacity="0.7"/>
    <circle cx="430" cy="155" r="3" fill="${PALETTE.champagne}" opacity="0.8"/>
    <circle cx="380" cy="260" r="2" fill="${PALETTE.lilacMist}" opacity="0.65"/>
  </svg>`,

  paper: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <radialGradient id="p1" cx="50%" cy="40%" r="75%">
        <stop offset="0%" stop-color="${PALETTE.white}"/>
        <stop offset="100%" stop-color="#EDE4F4"/>
      </radialGradient>
    </defs>
    <rect width="600" height="750" fill="url(#p1)"/>
    <path d="M300 458 C 195 385 202 292 254 280 C 280 274 294 292 300 310 C 306 292 320 274 346 280 C 398 292 405 385 300 458 Z" fill="none" stroke="${PALETTE.plum}" stroke-opacity="0.56" stroke-width="5" stroke-linejoin="round"/>
  </svg>`,
};

export function getArtDataUri(tone: ArtTone): string {
  const svg = ART_SVG_MAP[tone].replace(/\s+/g, " ").trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
