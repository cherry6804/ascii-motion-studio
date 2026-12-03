import { configureGlyphs, drawGlyph } from "../renderer/asciiRenderer";
import { cellCenterX, cellCenterY, pointerInfluence } from "../renderer/renderUtils";
import { clamp01 } from "../../utils/mathUtils";
import type { AnimationEffect, FrameContext, Scene } from "./animationTypes";

const MAX_BAND_HEIGHT_ROWS = 4;
const MAX_BAND_OFFSET_CELLS = 12;
const NOISE_BLOCKS_AT_FULL_INTENSITY = 40;
const FLICKER_AT_FULL_INTENSITY = 0.05;
const RGB_OFFSET_PX = 4;
const RED = "#ff3b5c";
const CYAN = "#2de2ff";

/**
 * Per-frame digital corruption: displaced scanline bands, flickering glyphs, optional
 * red/cyan channel offsets and noise blocks. Intensity 0 shows the plain portrait.
 */
export class GlitchEffect implements AnimationEffect {
  readonly id = "glitch";
  readonly cycleSeconds = Number.POSITIVE_INFINITY;
  /** Horizontal shift in cells for each row, applied during draw. */
  private rowOffsets = new Float32Array(0);

  reset(scene: Scene): void {
    this.rowOffsets = new Float32Array(scene.grid.rows);
  }

  update(frame: FrameContext): void {
    this.rowOffsets.fill(0);
    const intensity = clamp01(frame.motion.intensity);
    if (intensity <= 0 || this.rowOffsets.length === 0 || Math.random() > intensity * 0.5) {
      return;
    }
    const bands = 1 + Math.floor(intensity * 2);
    for (let band = 0; band < bands; band++) {
      const start = Math.floor(Math.random() * this.rowOffsets.length);
      const height = 1 + Math.floor(Math.random() * MAX_BAND_HEIGHT_ROWS);
      const offset = (Math.random() * 2 - 1) * intensity * MAX_BAND_OFFSET_CELLS;
      for (let row = start; row < Math.min(this.rowOffsets.length, start + height); row++) {
        this.rowOffsets[row] = offset;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, scene: Scene, frame: FrameContext): void {
    const intensity = clamp01(frame.motion.intensity);
    const { appearance, width, height } = scene;

    if (frame.motion.rgbSplit && intensity > 0) {
      const shift = RGB_OFFSET_PX * intensity;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      this.drawPass(ctx, scene, frame, RED, -shift);
      this.drawPass(ctx, scene, frame, CYAN, shift);
      ctx.restore();
    } else {
      this.drawPass(ctx, scene, frame, appearance.characterColor, 0);
    }

    if (intensity > 0) {
      const blocks = Math.floor(intensity * NOISE_BLOCKS_AT_FULL_INTENSITY);
      ctx.fillStyle = appearance.characterColor;
      ctx.globalAlpha = 0.35;
      for (let block = 0; block < blocks; block++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.fillRect(x, y, 2 + Math.random() * 6, 1 + Math.random() * 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  private drawPass(
    ctx: CanvasRenderingContext2D,
    scene: Scene,
    frame: FrameContext,
    color: string,
    shiftPx: number,
  ): void {
    const { grid, layout } = scene;
    const { cols, rows, tone, charIndex, palette } = grid;
    const { pointer, motion } = frame;
    const intensity = clamp01(motion.intensity);
    const flickerChance = intensity * FLICKER_AT_FULL_INTENSITY;

    configureGlyphs(ctx, layout.fontSize, color);
    for (let row = 0; row < rows; row++) {
      const rowShift = this.rowOffsets[row] * layout.pitchX + shiftPx;
      const y = cellCenterY(layout, row);
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        const value = tone[index];
        if (value <= 0.02) {
          continue;
        }
        const x = cellCenterX(layout, col) + rowShift;
        let glyphIndex = charIndex[index];
        if (Math.random() < flickerChance) {
          glyphIndex = Math.floor(Math.random() * palette.length);
        }
        let alpha = value;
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
