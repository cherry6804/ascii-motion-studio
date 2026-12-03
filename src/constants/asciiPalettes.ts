/**
 * Character palettes. Each palette is ordered from the densest glyph to the sparsest.
 * Index 0 is used for the brightest pixels, the last index for the darkest (blank) areas.
 */
export const PALETTE_IDS = ["classic", "dense", "minimal", "blocks"] as const;

export type PaletteId = (typeof PALETTE_IDS)[number];

export const ASCII_PALETTES: Readonly<Record<PaletteId, readonly string[]>> = {
  classic: ["@", "#", "S", "%", "?", "*", "+", ";", ":", ",", ".", " "],
  dense: ["@", "%", "#", "*", "+", "=", "-", ":", ".", " "],
  minimal: ["#", "+", "-", ".", " "],
  blocks: ["█", "▓", "▒", "░", " "],
};

export const PALETTE_LABELS: Readonly<Record<PaletteId, string>> = {
  classic: "Classic",
  dense: "Dense",
  minimal: "Minimal",
  blocks: "Blocks",
};

export const DEFAULT_PALETTE_ID: PaletteId = "classic";
