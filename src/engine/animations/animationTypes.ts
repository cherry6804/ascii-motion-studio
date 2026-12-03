import type { AppearanceSettings, EffectId, MotionSettings } from "../../types/settings";
import type { AsciiGrid } from "../image/asciiConverter";
import type { GridLayout } from "../renderer/renderUtils";

export interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

/** Everything an effect needs to draw one portrait. Rebuilt whenever the image or appearance changes. */
export interface Scene {
  readonly grid: AsciiGrid;
  readonly layout: GridLayout;
  readonly width: number;
  readonly height: number;
  readonly appearance: AppearanceSettings;
  /** Maximum number of particles an effect may create for this scene. */
  readonly particleBudget: number;
}

/** Mutable per-frame timing and input, reused between frames to avoid allocations. */
export interface FrameContext {
  /** Scaled seconds since the previous update. */
  dt: number;
  /** Scaled seconds since the effect was reset. */
  elapsed: number;
  motion: MotionSettings;
  pointer: PointerState;
}

export interface AnimationEffect {
  readonly id: EffectId;
  /** Length of one cycle in seconds, or `Infinity` for continuous effects. */
  readonly cycleSeconds: number;
  reset(scene: Scene): void;
  update(frame: FrameContext): void;
  draw(ctx: CanvasRenderingContext2D, scene: Scene, frame: FrameContext): void;
}
