/**
 * Single TypeScript source of truth for palette hex values needed by
 * imperative Canvas APIs (Particles, canvas-confetti) that cannot parse CSS `var()`.
 * Must stay strictly synced with CSS custom properties in `src/app/globals.css`.
 */
export const PALETTE = {
  plum: "#442359",
  plumDeep: "#321843",
  night: "#1B0F26",
  ivory: "#F8F4FA",
  white: "#FDFBFE",
  lavender: "#A98EC2",
  lavenderSoft: "#CBB4E2",
  lilacMist: "#E7DCF0",
  gold: "#D2AE73",
  champagne: "#F0E1C4",
  ink: "#231E29",
} as const;

export const CELEBRATION_CONFETTI_COLORS: string[] = [
  PALETTE.lavenderSoft,
  PALETTE.lavender,
  PALETTE.champagne,
  PALETTE.gold,
  PALETTE.white,
];
