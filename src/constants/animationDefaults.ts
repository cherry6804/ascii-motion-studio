import type { EditorSettings } from "../types/settings";
import { DEFAULT_BACKGROUND, DEFAULT_CHARACTER_COLOR } from "./appConstants";
import { DEFAULT_PALETTE_ID } from "./asciiPalettes";

export const DEFAULT_SETTINGS: EditorSettings = {
  effect: "reveal",
  appearance: {
    charSize: 8,
    charSpacing: 1,
    contrast: 1.2,
    brightness: 0,
    density: 1,
    paletteId: DEFAULT_PALETTE_ID,
    invertPalette: false,
    backgroundColor: DEFAULT_BACKGROUND,
    characterColor: DEFAULT_CHARACTER_COLOR,
    quality: "balanced",
  },
  motion: {
    speed: 1,
    intensity: 0.2,
    particleSize: 2,
    particleCount: null,
    interactionRadius: 100,
    interactionStrength: 0.5,
    rainSpeed: 1,
    rainDensity: 0.6,
    loop: true,
    rgbSplit: false,
  },
};
