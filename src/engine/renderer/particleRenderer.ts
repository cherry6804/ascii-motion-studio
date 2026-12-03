import { FONT_FAMILY } from "../../constants/appConstants";
import type { Particle } from "../../types/animation";

/** Draws particles as glyphs. Each particle's `size` scales the base font size (2 = 1×). */
export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: readonly Particle[],
  baseFontSize: number,
  color: string,
): void {
  if (particles.length === 0) {
    return;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  let currentFontSize = -1;
  for (const particle of particles) {
    const fontSize = baseFontSize * (particle.size / 2);
    if (fontSize !== currentFontSize) {
      ctx.font = `${fontSize}px ${FONT_FAMILY}`;
      currentFontSize = fontSize;
    }
    ctx.globalAlpha = particle.alpha;
    ctx.fillText(particle.character, particle.x, particle.y);
  }
  ctx.globalAlpha = 1;
}
