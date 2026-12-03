import { CELL_ASPECT_RATIO, PREVIEW_PADDING } from "../../constants/appConstants";
import type { AppearanceSettings } from "../../types/settings";

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface GridLayout {
  readonly cols: number;
  readonly rows: number;
  /** Horizontal distance between cell centres in CSS px. */
  readonly pitchX: number;
  /** Vertical distance between cell centres in CSS px. */
  readonly pitchY: number;
  readonly originX: number;
  readonly originY: number;
  /** Glyph font size in px. */
  readonly fontSize: number;
}

/** Fits a source rectangle inside a box while keeping its aspect ratio, centred. */
export function fitRect(
  sourceWidth: number,
  sourceHeight: number,
  boxWidth: number,
  boxHeight: number,
  padding: number,
): Rect {
  const availableWidth = Math.max(1, boxWidth - padding * 2);
  const availableHeight = Math.max(1, boxHeight - padding * 2);
  const scale = Math.min(availableWidth / sourceWidth, availableHeight / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return {
    x: (boxWidth - width) / 2,
    y: (boxHeight - height) / 2,
    width,
    height,
  };
}

/**
 * Computes how many glyph cells fit the portrait area. The grid always spans the fitted
 * rectangle exactly, so the portrait keeps the photo's aspect ratio.
 */
export function computeGridLayout(
  sourceWidth: number,
  sourceHeight: number,
  boxWidth: number,
  boxHeight: number,
  appearance: Pick<AppearanceSettings, "charSize" | "charSpacing">,
  maxCells: number,
): GridLayout {
  const rect = fitRect(sourceWidth, sourceHeight, boxWidth, boxHeight, PREVIEW_PADDING);
  const desiredPitchX = appearance.charSize * CELL_ASPECT_RATIO + appearance.charSpacing;
  const desiredPitchY = appearance.charSize + appearance.charSpacing;

  let cols = Math.max(1, Math.floor(rect.width / desiredPitchX));
  let rows = Math.max(1, Math.floor(rect.height / desiredPitchY));
  if (cols * rows > maxCells) {
    const factor = Math.sqrt(maxCells / (cols * rows));
    cols = Math.max(1, Math.floor(cols * factor));
    rows = Math.max(1, Math.floor(rows * factor));
  }

  return {
    cols,
    rows,
    pitchX: rect.width / cols,
    pitchY: rect.height / rows,
    originX: rect.x,
    originY: rect.y,
    fontSize: appearance.charSize,
  };
}

export function cellCenterX(layout: GridLayout, col: number): number {
  return layout.originX + (col + 0.5) * layout.pitchX;
}

export function cellCenterY(layout: GridLayout, row: number): number {
  return layout.originY + (row + 0.5) * layout.pitchY;
}

/** Returns 1 at the cursor, falling off linearly to 0 at `radius`. */
export function pointerInfluence(
  pointerX: number,
  pointerY: number,
  x: number,
  y: number,
  radius: number,
): number {
  if (radius <= 0) {
    return 0;
  }
  const distance = Math.hypot(x - pointerX, y - pointerY);
  return distance >= radius ? 0 : 1 - distance / radius;
}
