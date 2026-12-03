import { configureGlyphs, drawGlyph } from "../renderer/asciiRenderer";
import { cellCenterX, cellCenterY } from "../renderer/renderUtils";
import { clamp01, hash01, mulberry32 } from "../../utils/mathUtils";
import type { AnimationEffect, FrameContext, Scene } from "./animationTypes";

const BASE_SPEED_ROWS_PER_SECOND = 8;
const TRAIL_MIN_ROWS = 5;
const TRAIL_RANGE_ROWS = 12;
const PORTRAIT_ALPHA = 0.6;
const MAX_STEP_SECONDS = 1 / 20;

interface RainStream {
  head: number;
  speed: number;
  length: number;
}

/**
 * Vertical character streams. The portrait is built from stationary glyphs whose
 * density follows brightness, so it becomes visible through the rain.
 */
export class DigitalRainEffect implements AnimationEffect {
  readonly id = "rain";
  readonly cycleSeconds = Number.POSITIVE_INFINITY;
  private streams: RainStream[] = [];
  private thresholds = new Float32Array(0);
  private rows = 0;

  reset(scene: Scene): void {
    const { cols, rows } = scene.grid;
    const rng = mulberry32(cols * 31 + rows * 7 + 5);
    this.rows = rows;
    this.streams = Array.from({ length: cols }, () => ({
      head: rng() * rows,
      speed: BASE_SPEED_ROWS_PER_SECOND * (0.6 + rng() * 0.8),
      length: TRAIL_MIN_ROWS + rng() * TRAIL_RANGE_ROWS,
    }));
    this.thresholds = new Float32Array(cols * rows);
    for (let i = 0; i < this.thresholds.length; i++) {
      this.thresholds[i] = hash01(i * 0.618 + 1.23);
    }
  }

  update(frame: FrameContext): void {
    const dt = Math.min(frame.dt, MAX_STEP_SECONDS);
    const { rainSpeed } = frame.motion;
    for (const stream of this.streams) {
      stream.head += stream.speed * rainSpeed * dt;
      if (stream.head - stream.length > this.rows) {
        stream.head = -Math.random() * this.rows * 0.5;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, scene: Scene, frame: FrameContext): void {
    const { grid, layout, appearance } = scene;
    const { cols, rows, tone, charIndex, palette } = grid;
    if (this.streams.length !== cols) {
      return;
    }

    configureGlyphs(ctx, layout.fontSize, appearance.characterColor);

    // Stationary portrait layer: density follows brightness.
    for (let row = 0; row < rows; row++) {
      const y = cellCenterY(layout, row);
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        const value = tone[index];
        if (value <= 0.05 || value < this.thresholds[index]) {
          continue;
        }
        drawGlyph(ctx, palette[charIndex[index]], cellCenterX(layout, col), y, PORTRAIT_ALPHA);
      }
    }

    // Streams.
    const density = frame.motion.rainDensity;
    for (let col = 0; col < cols; col++) {
      if (hash01(col * 12.9898 + 3.1) >= density) {
        continue;
      }
      const stream = this.streams[col];
      const headRow = Math.floor(stream.head);
      const x = cellCenterX(layout, col);
      for (let k = 0; k <= stream.length; k++) {
        const row = headRow - k;
        if (row < 0 || row >= rows) {
          continue;
        }
        const alpha = k === 0 ? 1 : clamp01(1 - k / stream.length) * 0.8;
        const glyph = palette[Math.floor(Math.random() * palette.length)];
        drawGlyph(ctx, glyph, x, cellCenterY(layout, row), alpha);
      }
    }
    ctx.globalAlpha = 1;
  }
}
