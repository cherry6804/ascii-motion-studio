import type { Particle } from "../../types/animation";
import { drawParticles } from "../renderer/particleRenderer";
import { cellCenterX, cellCenterY } from "../renderer/renderUtils";
import { mulberry32 } from "../../utils/mathUtils";
import type { AnimationEffect, FrameContext, Scene } from "./animationTypes";

const CYCLE_SECONDS = 16;
const HOLD_START_SECONDS = 4;
const DISPERSE_START_SECONDS = 8;
const DISPERSE_END_SECONDS = 9.5;

const ASSEMBLE_STIFFNESS = 6;
const HOLD_STIFFNESS = 4;
const DISPERSE_STIFFNESS = 0.6;
const DAMPING = 3.5;
const DRIFT_AMPLITUDE_PX = 0.8;
const KICK_SPEED_PX = 900;
const REPULSION_ACCELERATION_PX = 1800;
const MIN_TONE = 0.08;
const MAX_STEP_SECONDS = 1 / 20;

type Phase = "assemble" | "hold" | "disperse";

function phaseAt(seconds: number): Phase {
  if (seconds < HOLD_START_SECONDS) {
    return "assemble";
  }
  if (seconds < DISPERSE_START_SECONDS) {
    return "hold";
  }
  if (seconds < DISPERSE_END_SECONDS) {
    return "disperse";
  }
  return "assemble";
}

/**
 * Particles fly from random positions into the portrait, hold it with a gentle drift,
 * disperse, and reform. Cursor movement pushes particles away.
 */
export class ParticleFormationEffect implements AnimationEffect {
  readonly id = "particles";
  readonly cycleSeconds = CYCLE_SECONDS;
  private particleList: Particle[] = [];
  private lastPhase: Phase = "assemble";
  private rng: () => number = mulberry32(1);

  get particles(): readonly Particle[] {
    return this.particleList;
  }

  reset(scene: Scene): void {
    const { cols, tone, charIndex, palette } = scene.grid;
    const eligible: number[] = [];
    for (let i = 0; i < tone.length; i++) {
      if (tone[i] > MIN_TONE) {
        eligible.push(i);
      }
    }

    const count = Math.min(eligible.length, Math.max(1, scene.particleBudget));
    const stride = eligible.length / count;
    this.rng = mulberry32(eligible.length * 17 + count);
    this.lastPhase = "assemble";
    this.particleList = [];
    for (let k = 0; k < count; k++) {
      const index = eligible[Math.floor(k * stride)];
      const col = index % cols;
      const row = Math.floor(index / cols);
      this.particleList.push({
        x: this.rng() * scene.width,
        y: this.rng() * scene.height,
        targetX: cellCenterX(scene.layout, col),
        targetY: cellCenterY(scene.layout, row),
        velocityX: 0,
        velocityY: 0,
        size: 2,
        character: palette[charIndex[index]],
        alpha: tone[index],
      });
    }
  }

  update(frame: FrameContext): void {
    const particles = this.particleList;
    if (particles.length === 0) {
      return;
    }

    const t = frame.elapsed;
    const phase = phaseAt(t);
    if (phase === "disperse" && this.lastPhase !== "disperse") {
      this.kick();
    }
    this.lastPhase = phase;

    const stiffness =
      phase === "disperse"
        ? DISPERSE_STIFFNESS
        : phase === "hold"
          ? HOLD_STIFFNESS
          : ASSEMBLE_STIFFNESS;
    const drift = phase === "hold" ? DRIFT_AMPLITUDE_PX : 0;
    const dt = Math.min(frame.dt, MAX_STEP_SECONDS);
    const damping = Math.min(1, DAMPING * dt);
    const { pointer, motion } = frame;
    const radius = motion.interactionRadius;
    const repulsion = REPULSION_ACCELERATION_PX * motion.interactionStrength;

    for (let i = 0; i < particles.length; i++) {
      const particle = particles[i];
      particle.size = motion.particleSize;

      const targetX = particle.targetX + Math.sin(t * 0.9 + i * 0.37) * drift;
      const targetY = particle.targetY + Math.cos(t * 0.7 + i * 0.53) * drift;
      let accelerationX = (targetX - particle.x) * stiffness;
      let accelerationY = (targetY - particle.y) * stiffness;

      if (pointer.active && repulsion > 0) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared < radius * radius && distanceSquared > 1e-6) {
          const distance = Math.sqrt(distanceSquared);
          const force = repulsion * (1 - distance / radius);
          accelerationX += (dx / distance) * force;
          accelerationY += (dy / distance) * force;
        }
      }

      particle.velocityX = (particle.velocityX + accelerationX * dt) * (1 - damping);
      particle.velocityY = (particle.velocityY + accelerationY * dt) * (1 - damping);
      particle.x += particle.velocityX * dt;
      particle.y += particle.velocityY * dt;
    }
  }

  draw(ctx: CanvasRenderingContext2D, scene: Scene): void {
    drawParticles(ctx, this.particleList, scene.layout.fontSize, scene.appearance.characterColor);
  }

  private kick(): void {
    for (const particle of this.particleList) {
      particle.velocityX += (this.rng() - 0.5) * KICK_SPEED_PX;
      particle.velocityY += (this.rng() - 0.5) * KICK_SPEED_PX;
    }
  }
}
