import type { PaletteId } from "../constants/asciiPalettes";

export type EffectId = "static" | "reveal" | "particles" | "rain" | "glitch";

export type QualityPreset = "performance" | "balanced" | "high";

export interface AppearanceSettings {
  /** Glyph font size in px (4–20). */
  readonly charSize: number;
  /** Extra space between glyphs in px (0–5). */
  readonly charSpacing: number;
  /** Tone contrast multiplier (0.5–2.5). */
  readonly contrast: number;
  /** Tone brightness offset (-100–100). */
  readonly brightness: number;
  /** Fraction of dim cells that are kept (0.1–1). */
  readonly density: number;
  readonly paletteId: PaletteId;
  readonly invertPalette: boolean;
  readonly backgroundColor: string;
  readonly characterColor: string;
  readonly quality: QualityPreset;
}

export interface MotionSettings {
  /** Playback speed multiplier (0.25–3). */
  readonly speed: number;
  /** Glitch intensity (0–1). */
  readonly intensity: number;
  /** Particle size multiplier (1–6); 2 renders particles at the glyph size. */
  readonly particleSize: number;
  /** Maximum particle count, or `null` for automatic selection from the quality preset. */
  readonly particleCount: number | null;
  /** Cursor influence radius in px (20–250). */
  readonly interactionRadius: number;
  /** Cursor influence strength (0–1). */
  readonly interactionStrength: number;
  /** Digital rain speed multiplier (0.25–3). */
  readonly rainSpeed: number;
  /** Fraction of rain columns that are active (0.05–1). */
  readonly rainDensity: number;
  readonly loop: boolean;
  /** Red/cyan channel offsets for the glitch effect. */
  readonly rgbSplit: boolean;
}

export interface EditorSettings {
  readonly effect: EffectId;
  readonly appearance: AppearanceSettings;
  readonly motion: MotionSettings;
}
