/** A single glyph that moves towards its target position. */
export interface Particle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  velocityX: number;
  velocityY: number;
  /** Size multiplier applied to the base glyph size. */
  size: number;
  character: string;
  alpha: number;
}
