import { MAX_SOURCE_DIMENSION } from "../../constants/appConstants";
import { buildAsciiGridFromPixels, type AsciiGrid, type ToneOptions } from "./asciiConverter";

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** Scales a size down so its longest side is at most `maxDimension`, preserving aspect ratio. */
export function computeSourceSize(width: number, height: number, maxDimension: number): Size {
  if (width <= 0 || height <= 0) {
    throw new RangeError("Image dimensions must be positive");
  }
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function requireContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas 2D context is not available in this browser.");
  }
  return ctx;
}

/**
 * Draws the photo onto an opaque, downscaled canvas. Transparent pixels take the
 * background colour, so transparent PNG/WebP files render against the chosen background.
 */
export function prepareSourceCanvas(
  image: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  backgroundColor: string,
): HTMLCanvasElement {
  const size = computeSourceSize(sourceWidth, sourceHeight, MAX_SOURCE_DIMENSION);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = requireContext(canvas);
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, size.width, size.height);
  return canvas;
}

/** Samples the prepared photo into a cols × rows grid and converts each cell to a character. */
export function sampleAsciiGrid(
  source: HTMLCanvasElement,
  cols: number,
  rows: number,
  options: ToneOptions,
  palette: readonly string[],
): AsciiGrid {
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = requireContext(canvas);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows);
  return buildAsciiGridFromPixels(data, cols, rows, options, palette);
}
