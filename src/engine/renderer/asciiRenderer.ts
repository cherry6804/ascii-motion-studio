import { FONT_FAMILY } from "../../constants/appConstants";
import type { FrameContext, Scene } from "../animations/animationTypes";
import { cellCenterX, cellCenterY, pointerInfluence } from "./renderUtils";

export function configureGlyphs(
  ctx: CanvasRenderingContext2D,
  fontSize: number,
  color: string,
): void {
  ctx.font = `${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
}

export function drawGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: string,
  x: number,
  y: number,
  alpha: number,
): void {
  ctx.globalAlpha = alpha;
  ctx.fillText(glyph, x, y);
}

/** Draws the full portrait at its resting state, brightening cells near the cursor. */
export function drawPortrait(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  frame: FrameContext,
): void {
  const { grid, layout, appearance } = scene;
  const { cols, rows, tone, charIndex, palette } = grid;
  const { pointer, motion } = frame;

  configureGlyphs(ctx, layout.fontSize, appearance.characterColor);
  for (let row = 0; row < rows; row++) {
    const y = cellCenterY(layout, row);
    for (let col = 0; col < cols; col++) {
      const index = row * cols + col;
      const value = tone[index];
      if (value <= 0) {
        continue;
      }
      const x = cellCenterX(layout, col);
      let alpha = value;
      if (pointer.active) {
        const influence = pointerInfluence(pointer.x, pointer.y, x, y, motion.interactionRadius);
        alpha = Math.min(1, alpha + influence * motion.interactionStrength);
      }
      drawGlyph(ctx, palette[charIndex[index]], x, y, alpha);
    }
  }
  ctx.globalAlpha = 1;
}
