const SAMPLE_WINDOW_MS = 500;

/** Counts frames over a rolling window and reports frames per second. */
export class FpsCounter {
  private frames = 0;
  private windowStart: number | null = null;
  private fps = 0;

  get value(): number {
    return this.fps;
  }

  tick(now: number): number {
    if (this.windowStart === null) {
      this.windowStart = now;
    }
    this.frames += 1;
    const elapsed = now - this.windowStart;
    if (elapsed >= SAMPLE_WINDOW_MS) {
      this.fps = (this.frames * 1000) / elapsed;
      this.frames = 0;
      this.windowStart = now;
    }
    return this.fps;
  }

  reset(): void {
    this.frames = 0;
    this.windowStart = null;
    this.fps = 0;
  }
}
