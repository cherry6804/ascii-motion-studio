export interface PlaybackSnapshot {
  readonly playing: boolean;
  /** Current animation time in seconds. */
  readonly time: number;
  /** Length of the current effect cycle in seconds. */
  readonly duration: number;
  readonly fps: number;
}
