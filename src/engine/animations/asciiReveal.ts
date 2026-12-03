import { configureGlyphs, drawGlyph } from "../renderer/asciiRenderer";
import { cellCenterX, cellCenterY, pointerInfluence } from "../renderer/renderUtils";
import { clamp01, hash01, mulberry32 } from "../../utils/mathUtils";
import type { AnimationEffect, FrameContext, Scene } from "./animationTypes";

const CYCLE_SECONDS = 10;
/** Share of the cycle spent building the portrait; the rest is spent holding and flickering. */
const BUILD_FRACTION = 0.6;
const FADE_IN_WINDOW = 0.05;
const FLICKER_RATE_HZ = 12;
const FLICKER_CHANCE = 0.02;

/** Characters emerge from the centre outwards, then keep flickering gently. */
export class AsciiRevealEffect implements AnimationEffect {
  readonly id = "reveal";
  readonly cycleSeconds = CYCLE_SECONDS;
  /** Progress (0–1) at which each cell appears. */
  private order = new Float32Array(0);

  reset(scene: Scene): void {
    const { cols, rows } = scene.grid;
    this.order = new Float32Array(cols * rows);
    const rng = mulberry32(cols * 7919 + rows * 104729 + 1);
    for (let row = 0; row < rows; row++) {
      const ny = rows > 1 ? (row / (rows - 1)) * 2 - 1 : 0;
      for (let col = 0; col < cols; col++) {
        const nx = cols > 1 ? (col / (cols - 1)) * 2 - 1 : 0;
        const centre = clamp01(Math.hypot(nx, ny) / Math.SQRT2);
        this.order[row * cols + col] = 0.6 * rng() + 0.4 * centre;
      }
    }
  }

  update(): void {
    // Reveal state depends only on elapsed time, so there is nothing to integrate.
  }

  draw(ctx: CanvasRenderingContext2D, scene: Scene, frame: FrameContext): void {
    const { grid, layout, appearance } = scene;
    const { cols, rows, tone, charIndex, palette } = grid;
    if (this.order.length !== cols * rows) {
      return;
    }

    const progress = clamp01(frame.elapsed / (CYCLE_SECONDS * BUILD_FRACTION));
    const flickerEnabled = progress >= 1;
    const slot = Math.floor(frame.elapsed * FLICKER_RATE_HZ);
    const { pointer, motion } = frame;

    configureGlyphs(ctx, layout.fontSize, appearance.characterColor);
    for (let row = 0; row < rows; row++) {
      const y = cellCenterY(layout, row);
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        const order = this.order[index];
        const value = tone[index];
        if (value <= 0 || order > progress) {
          continue;
        }

        let glyphIndex = charIndex[index];
        if (flickerEnabled && hash01(index * 31 + slot * 7.13) < FLICKER_CHANCE) {
          glyphIndex = Math.floor(hash01(index * 17 + slot) * palette.length);
        }

        const x = cellCenterX(layout, col);
        let alpha = value * clamp01((progress - order) / FADE_IN_WINDOW);
        if (pointer.active) {
          const influence = pointerInfluence(pointer.x, pointer.y, x, y, motion.interactionRadius);
          alpha = Math.min(1, alpha + influence * motion.interactionStrength);
        }
        drawGlyph(ctx, palette[glyphIndex], x, y, alpha);
      }
    }
    ctx.globalAlpha = 1;
  }
}
