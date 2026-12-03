import { formatSeconds } from "../../utils/fileUtils";

interface TimelineProps {
  readonly time: number;
  readonly duration: number;
  readonly disabled: boolean;
  readonly onSeek: (seconds: number) => void;
}

export function Timeline({ time, duration, disabled, onSeek }: TimelineProps) {
  const label = `${formatSeconds(time)} of ${formatSeconds(duration)}`;
  return (
    <div className="timeline">
      <span className="timeline__time" aria-hidden="true">
        {formatSeconds(time)}
      </span>
      <input
        type="range"
        className="timeline__slider"
        min={0}
        max={duration}
        step={0.05}
        value={Math.min(time, duration)}
        disabled={disabled}
        aria-label="Playback position"
        aria-valuetext={label}
        onChange={(event) => onSeek(Number(event.target.value))}
      />
      <span className="timeline__time" aria-hidden="true">
        {formatSeconds(duration)}
      </span>
    </div>
  );
}
