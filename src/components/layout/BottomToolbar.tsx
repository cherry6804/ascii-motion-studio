import type { PlaybackSnapshot } from "../../types/editor";
import { FPSIndicator } from "../playback/FPSIndicator";
import { PlaybackControls } from "../playback/PlaybackControls";
import { Timeline } from "../playback/Timeline";

interface BottomToolbarProps {
  readonly playback: PlaybackSnapshot;
  readonly disabled: boolean;
  readonly onPlayPause: () => void;
  readonly onReset: () => void;
  readonly onSeek: (seconds: number) => void;
}

export function BottomToolbar({
  playback,
  disabled,
  onPlayPause,
  onReset,
  onSeek,
}: BottomToolbarProps) {
  return (
    <div className="bottom-toolbar">
      <PlaybackControls
        playing={playback.playing}
        disabled={disabled}
        onPlayPause={onPlayPause}
        onReset={onReset}
      />
      <Timeline
        time={playback.time}
        duration={playback.duration}
        disabled={disabled}
        onSeek={onSeek}
      />
      <FPSIndicator fps={playback.fps} />
    </div>
  );
}
