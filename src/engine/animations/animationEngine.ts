import { DEFAULT_BACKGROUND, DEFAULT_TIMELINE_SECONDS } from "../../constants/appConstants";
import type { PlaybackSnapshot } from "../../types/editor";
import type { MotionSettings } from "../../types/settings";
import { clamp } from "../../utils/mathUtils";
import { FpsCounter } from "../../utils/performanceUtils";
import type { CanvasRenderer } from "../renderer/canvasRenderer";
import type { AnimationEffect, FrameContext, PointerState, Scene } from "./animationTypes";

/** Long frame gaps (tab switches, breakpoints) are clamped so the animation does not jump. */
const MAX_FRAME_SECONDS = 0.1;
const SNAPSHOT_INTERVAL_MS = 250;
/** Largest simulation step used when seeking, so physics-based effects stay stable. */
const SEEK_STEP_SECONDS = 1 / 30;

/**
 * Single requestAnimationFrame loop shared by every effect. It is independent of React:
 * the UI only calls its methods and receives throttled snapshots.
 */
export class AnimationEngine {
  private readonly pointer: PointerState = { x: 0, y: 0, active: false };
  private readonly frame: FrameContext;
  private readonly fpsCounter = new FpsCounter();
  private effect: AnimationEffect | null = null;
  private scene: Scene | null = null;
  private motion: MotionSettings;
  private elapsed = 0;
  private playing = false;
  private forceLoop = false;
  private frameRequest: number | null = null;
  private redrawRequest: number | null = null;
  private lastFrameTime: number | null = null;
  private lastSnapshotTime = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly renderer: CanvasRenderer,
    motion: MotionSettings,
    private readonly onSnapshot: (snapshot: PlaybackSnapshot) => void,
  ) {
    this.motion = motion;
    this.frame = { dt: 0, elapsed: 0, motion, pointer: this.pointer };
  }

  setEffect(effect: AnimationEffect): void {
    this.effect = effect;
    this.elapsed = 0;
    this.lastFrameTime = null;
    if (this.scene) {
      effect.reset(this.scene);
    }
    this.renderFrame();
    this.emitSnapshot(true);
  }

  setScene(scene: Scene | null): void {
    this.scene = scene;
    if (scene && this.effect) {
      this.effect.reset(scene);
    }
    this.renderFrame();
  }

  setMotion(motion: MotionSettings): void {
    this.motion = motion;
    this.frame.motion = motion;
    if (!this.playing) {
      this.renderFrame();
    }
  }

  setPointer(x: number, y: number, active: boolean): void {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.active = active;
    if (!this.playing) {
      this.requestRedraw();
    }
  }

  /** Forces looping regardless of the loop setting. Used while recording a fixed-length clip. */
  setForceLoop(force: boolean): void {
    this.forceLoop = force;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  play(): void {
    if (this.playing || !this.effect) {
      return;
    }
    if (this.elapsed >= this.cycleSeconds()) {
      this.restartCycle();
    }
    this.playing = true;
    this.lastFrameTime = null;
    this.scheduleFrame();
    this.emitSnapshot(true);
  }

  pause(): void {
    if (!this.playing) {
      return;
    }
    this.playing = false;
    this.cancelFrame();
    this.lastFrameTime = null;
    this.fpsCounter.reset();
    this.renderFrame();
    this.emitSnapshot(true);
  }

  reset(): void {
    this.elapsed = 0;
    this.lastFrameTime = null;
    if (this.scene && this.effect) {
      this.effect.reset(this.scene);
    }
    this.renderFrame();
    this.emitSnapshot(true);
  }

  /** Jumps to `seconds` by simulating the effect forward from its start. */
  seek(seconds: number): void {
    if (!this.effect) {
      return;
    }
    const target = clamp(seconds, 0, this.timelineSeconds());
    this.elapsed = 0;
    this.lastFrameTime = null;
    if (this.scene) {
      this.effect.reset(this.scene);
    }
    while (this.elapsed < target) {
      const step = Math.min(SEEK_STEP_SECONDS, target - this.elapsed);
      this.elapsed += step;
      this.frame.dt = step;
      this.frame.elapsed = this.elapsed;
      this.effect.update(this.frame);
    }
    this.renderFrame();
    this.emitSnapshot(true);
  }

  /** Draws the current state immediately (synchronously). */
  renderNow(): void {
    this.renderFrame();
  }

  dispose(): void {
    this.cancelFrame();
    if (this.redrawRequest !== null) {
      cancelAnimationFrame(this.redrawRequest);
      this.redrawRequest = null;
    }
    this.playing = false;
    this.effect = null;
    this.scene = null;
  }

  private readonly tick = (now: number): void => {
    this.frameRequest = null;
    if (!this.playing) {
      return;
    }

    const previous = this.lastFrameTime ?? now;
    this.lastFrameTime = now;
    const scaledDt = clamp((now - previous) / 1000, 0, MAX_FRAME_SECONDS) * this.motion.speed;
    this.elapsed += scaledDt;

    const cycle = this.cycleSeconds();
    if (this.elapsed >= cycle) {
      if (this.motion.loop || this.forceLoop) {
        this.restartCycle(this.elapsed % cycle);
      } else {
        this.elapsed = cycle;
        this.playing = false;
        this.lastFrameTime = null;
        this.fpsCounter.reset();
        this.renderFrame();
        this.emitSnapshot(true);
        return;
      }
    }

    this.frame.dt = scaledDt;
    this.frame.elapsed = this.elapsed;
    this.effect?.update(this.frame);
    this.renderFrame();
    this.fpsCounter.tick(now);
    this.emitSnapshot(false);
    if (this.playing) {
      this.scheduleFrame();
    }
  };

  private restartCycle(startAt = 0): void {
    this.elapsed = startAt;
    if (this.scene && this.effect) {
      this.effect.reset(this.scene);
    }
  }

  private cycleSeconds(): number {
    return this.effect?.cycleSeconds ?? Number.POSITIVE_INFINITY;
  }

  private timelineSeconds(): number {
    const cycle = this.cycleSeconds();
    return Number.isFinite(cycle) ? cycle : DEFAULT_TIMELINE_SECONDS;
  }

  private scheduleFrame(): void {
    if (this.frameRequest === null) {
      this.frameRequest = requestAnimationFrame(this.tick);
    }
  }

  private cancelFrame(): void {
    if (this.frameRequest !== null) {
      cancelAnimationFrame(this.frameRequest);
      this.frameRequest = null;
    }
  }

  private requestRedraw(): void {
    if (this.redrawRequest !== null) {
      return;
    }
    this.redrawRequest = requestAnimationFrame(() => {
      this.redrawRequest = null;
      this.renderFrame();
    });
  }

  private renderFrame(): void {
    const scene = this.scene;
    if (!scene) {
      this.renderer.clear(DEFAULT_BACKGROUND);
      return;
    }
    this.renderer.clear(scene.appearance.backgroundColor);
    if (this.effect) {
      this.frame.elapsed = this.elapsed;
      this.effect.draw(this.renderer.context, scene, this.frame);
    }
  }

  private emitSnapshot(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastSnapshotTime < SNAPSHOT_INTERVAL_MS) {
      return;
    }
    this.lastSnapshotTime = now;
    this.onSnapshot({
      playing: this.playing,
      time: this.elapsed,
      duration: this.timelineSeconds(),
      fps: this.fpsCounter.value,
    });
  }
}
