import type { EffectId } from "../../types/settings";
import type { AnimationEffect } from "./animationTypes";
import { AsciiRevealEffect } from "./asciiReveal";
import { DigitalRainEffect } from "./digitalRain";
import { GlitchEffect } from "./glitchEffect";
import { ParticleFormationEffect } from "./particleFormation";
import { StaticPortraitEffect } from "./staticPortrait";

export function createEffect(id: EffectId): AnimationEffect {
  switch (id) {
    case "static":
      return new StaticPortraitEffect();
    case "reveal":
      return new AsciiRevealEffect();
    case "particles":
      return new ParticleFormationEffect();
    case "rain":
      return new DigitalRainEffect();
    case "glitch":
      return new GlitchEffect();
    default: {
      const unreachable: never = id;
      throw new Error(`Unknown effect: ${String(unreachable)}`);
    }
  }
}
