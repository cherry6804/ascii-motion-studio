import { Pause, Play, RotateCcw } from "lucide-react";

interface PlaybackControlsProps {
  readonly playing: boolean;
  readonly disabled: boolean;
  readonly onPlayPause: () => void;
  readonly onReset: () => void;
}

export function PlaybackControls({
  playing,
  disabled,
  onPlayPause,
  onReset,
}: PlaybackControlsProps) {
  return (
    <div className="button-row button-row--tight">
      <button
        type="button"
        className="icon-button icon-button--primary"
        onClick={onPlayPause}
        disabled={disabled}
        aria-label={playing ? "Pause animation" : "Play animation"}
        title={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
      </button>
      <button
        type="button"
        className="icon-button"
        onClick={onReset}
        disabled={disabled}
        aria-label="Reset animation to the start"
        title="Reset"
      >
        <RotateCcw aria-hidden="true" size={18} />
      </button>
    </div>
  );
}
