import { clamp01 } from "../../utils/mathUtils";
import { applyTone, luminance } from "./grayscale";

export interface ToneOptions {
  readonly contrast: number;
  readonly brightness: number;
  /** 1 keeps every cell; lower values drop dim cells. */
  readonly density: number;
  readonly invert: boolean;
}

export interface AsciiGrid {
  readonly cols: number;
  readonly rows: number;
  /** Normalised brightness per cell in [0, 1]. A value of 0 means the cell is not drawn. */
  readonly tone: Float32Array;
  /** Index into `palette` for each cell. */
  readonly charIndex: Uint8Array;
  readonly palette: readonly string[];
}

const MAX_PALETTE_LENGTH = 256;

/** Maps brightness to a palette index: tone 1 selects palette[0] (densest), tone 0 the last entry. */
export function paletteIndexForTone(tone: number, paletteLength: number): number {
  if (paletteLength < 1) {
    throw new RangeError("Palette must contain at least one character");
  }
  return Math.round((1 - clamp01(tone)) * (paletteLength - 1));
}

/** Cells dimmer than this are removed when density is below 1. */
export function densityCutoff(density: number): number {
  return (1 - clamp01(density)) * 0.5;
}

export function toneFromRgb(
  red: number,
  green: number,
  blue: number,
  options: ToneOptions,
): number {
  let tone = applyTone(luminance(red, green, blue), options.contrast, options.brightness) / 255;
  if (options.invert) {
    tone = 1 - tone;
  }
  return tone < densityCutoff(options.density) ? 0 : tone;
}

/** Converts an RGBA pixel buffer (one pixel per grid cell) into an ASCII grid. */
export function buildAsciiGridFromPixels(
  pixels: Uint8ClampedArray | Uint8Array,
  cols: number,
  rows: number,
  options: ToneOptions,
  palette: readonly string[],
): AsciiGrid {
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 1 || rows < 1) {
    throw new RangeError(`Grid must have a positive integer size (got ${cols}x${rows})`);
  }
  if (palette.length > MAX_PALETTE_LENGTH) {
    throw new RangeError("Palette cannot exceed 256 characters");
  }
  const count = cols * rows;
  if (pixels.length < count * 4) {
    throw new RangeError("Pixel buffer is smaller than the grid");
  }

  const tone = new Float32Array(count);
  const charIndex = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const offset = i * 4;
    const value = toneFromRgb(pixels[offset], pixels[offset + 1], pixels[offset + 2], options);
    tone[i] = value;
    charIndex[i] = paletteIndexForTone(value, palette.length);
  }
  return { cols, rows, tone, charIndex, palette };
}
