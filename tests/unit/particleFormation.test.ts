import { describe, expect, it } from "vitest";
import type { Scene } from "../../src/engine/animations/animationTypes";
import type { FrameContext } from "../../src/engine/animations/animationTypes";
import { ParticleFormationEffect } from "../../src/engine/animations/particleFormation";
import { DEFAULT_SETTINGS } from "../../src/constants/animationDefaults";
import type { AsciiGrid } from "../../src/engine/image/asciiConverter";
import type { GridLayout } from "../../src/engine/renderer/renderUtils";

function makeScene(tones: number[], cols: number, budget: number): Scene {
  const rows = tones.length / cols;
  const grid: AsciiGrid = {
    cols,
    rows,
    tone: Float32Array.from(tones),
    charIndex: new Uint8Array(tones.length),
    palette: ["#", " "],
  };
  const layout: GridLayout = {
    cols,
    rows,
    pitchX: 10,
    pitchY: 10,
    originX: 0,
    originY: 0,
    fontSize: 8,
  };
  return {
    grid,
    layout,
    width: 200,
    height: 200,
    appearance: DEFAULT_SETTINGS.appearance,
    particleBudget: budget,
  };
}

function frameAt(elapsed: number, dt: number): FrameContext {
  return {
    dt,
    elapsed,
    motion: DEFAULT_SETTINGS.motion,
    pointer: { x: 0, y: 0, active: false },
  };
}

describe("ParticleFormationEffect", () => {
  it("creates one particle per dim-enough cell and skips empty cells", () => {
    const effect = new ParticleFormationEffect();
    effect.reset(makeScene([1, 0, 0.5, 0], 2, 100));
    expect(effect.particles).toHaveLength(2);
  });

  it("never exceeds the particle budget", () => {
    const effect = new ParticleFormationEffect();
    effect.reset(makeScene(new Array<number>(400).fill(1), 20, 50));
    expect(effect.particles).toHaveLength(50);
  });

  it("pulls particles towards their targets over time", () => {
    const effect = new ParticleFormationEffect();
    effect.reset(makeScene([1, 1, 1, 1], 2, 10));

    const start = effect.particles.map((p) => Math.hypot(p.x - p.targetX, p.y - p.targetY));
    let elapsed = 0;
    for (let step = 0; step < 120; step++) {
      elapsed += 1 / 60;
      effect.update(frameAt(elapsed, 1 / 60));
    }
    const end = effect.particles.map((p) => Math.hypot(p.x - p.targetX, p.y - p.targetY));

    end.forEach((distance, index) => {
      expect(distance).toBeLessThan(start[index]);
    });
  });

  it("keeps particle positions finite across a full cycle", () => {
    const effect = new ParticleFormationEffect();
    effect.reset(makeScene([1, 0.6, 0.3, 1], 2, 10));
    let elapsed = 0;
    for (let step = 0; step < 16 * 60; step++) {
      elapsed += 1 / 60;
      effect.update(frameAt(elapsed, 1 / 60));
    }
    for (const particle of effect.particles) {
      expect(Number.isFinite(particle.x)).toBe(true);
      expect(Number.isFinite(particle.y)).toBe(true);
    }
  });
});
