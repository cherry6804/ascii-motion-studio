import { drawPortrait } from "../renderer/asciiRenderer";
import type { AnimationEffect, FrameContext, Scene } from "./animationTypes";

/** The portrait at rest, with cursor highlighting. No time-based motion. */
export class StaticPortraitEffect implements AnimationEffect {
  readonly id = "static";
  readonly cycleSeconds = Number.POSITIVE_INFINITY;

  reset(): void {
    // Stateless.
  }

  update(): void {
    // Stateless.
  }

  draw(ctx: CanvasRenderingContext2D, scene: Scene, frame: FrameContext): void {
    drawPortrait(ctx, scene, frame);
  }
}
