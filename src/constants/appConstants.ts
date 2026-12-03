import type { EffectId, QualityPreset } from "../types/settings";

export const MAX_FILE_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const ACCEPTED_IMAGE_EXTENSIONS = ".jpg,.jpeg,.png,.webp";

/** Longest side of the image used for ASCII sampling; larger photos are downscaled first. */
export const MAX_SOURCE_DIMENSION = 1024;
/** Empty margin around the portrait inside the preview, in px. */
export const PREVIEW_PADDING = 24;
/** Glyph width as a fraction of its font size (monospace fonts are roughly 0.6em wide). */
export const CELL_ASPECT_RATIO = 0.6;
export const FONT_FAMILY = '"JetBrains Mono", "Courier New", Consolas, monospace';

export const DEFAULT_BACKGROUND = "#090909";
export const DEFAULT_CHARACTER_COLOR = "#f5f5f5";
/** Timeline length used by effects that run continuously. */
export const DEFAULT_TIMELINE_SECONDS = 30;

export const EXPORT_DURATIONS_SECONDS = [5, 10, 15] as const;
export const DEFAULT_EXPORT_DURATION_SECONDS = 10;
export const EXPORT_FPS = 30;
export const EXPORT_VIDEO_BITRATE = 8_000_000;

export interface NumericRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

export const SETTING_RANGES = {
  charSize: { min: 4, max: 20, step: 1 },
  charSpacing: { min: 0, max: 5, step: 1 },
  contrast: { min: 0.5, max: 2.5, step: 0.05 },
  brightness: { min: -100, max: 100, step: 1 },
  density: { min: 0.1, max: 1, step: 0.05 },
  speed: { min: 0.25, max: 3, step: 0.05 },
  intensity: { min: 0, max: 1, step: 0.05 },
  particleSize: { min: 1, max: 6, step: 0.5 },
  particleCount: { min: 500, max: 12000, step: 100 },
  interactionRadius: { min: 20, max: 250, step: 5 },
  interactionStrength: { min: 0, max: 1, step: 0.05 },
  rainSpeed: { min: 0.25, max: 3, step: 0.05 },
  rainDensity: { min: 0.05, max: 1, step: 0.05 },
} as const satisfies Record<string, NumericRange>;

/** Starting value when the user switches from automatic to a manual particle count. */
export const DEFAULT_MANUAL_PARTICLE_COUNT = 4000;

export interface QualityLimits {
  /** Maximum number of ASCII cells sampled from the photo. */
  readonly maxCells: number;
  /** Maximum particle count when the particle count is automatic. */
  readonly maxParticles: number;
}

export const QUALITY_LIMITS: Readonly<Record<QualityPreset, QualityLimits>> = {
  performance: { maxCells: 12000, maxParticles: 3000 },
  balanced: { maxCells: 30000, maxParticles: 6000 },
  high: { maxCells: 60000, maxParticles: 12000 },
};

export const QUALITY_LABELS: Readonly<Record<QualityPreset, string>> = {
  performance: "Performance",
  balanced: "Balanced",
  high: "High quality",
};

export const EFFECT_OPTIONS: readonly { readonly id: EffectId; readonly label: string }[] = [
  { id: "reveal", label: "ASCII Reveal" },
  { id: "particles", label: "Particle Formation" },
  { id: "rain", label: "Digital Rain" },
  { id: "glitch", label: "Glitch" },
  { id: "static", label: "Static Portrait" },
];
