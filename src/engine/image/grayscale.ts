import { clamp } from "../../utils/mathUtils";

/** Brightness (-100–100) is scaled so the full range covers roughly ±127 tone levels. */
export const BRIGHTNESS_SCALE = 1.27;

/** Perceptual grayscale conversion (ITU-R BT.601 weights). Returns a value in [0, 255]. */
export function luminance(red: number, green: number, blue: number): number {
  return 0.299 * red + 0.587 * green + 0.114 * blue;
}

/** Applies contrast (around mid-grey) and brightness to a luminance value. Returns [0, 255]. */
export function applyTone(gray: number, contrast: number, brightness: number): number {
  const shifted = (gray - 128) * contrast + 128 + brightness * BRIGHTNESS_SCALE;
  return clamp(shifted, 0, 255);
}
