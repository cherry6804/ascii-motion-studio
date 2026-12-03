import { useCallback, useReducer, useRef, useState } from "react";
import { DEFAULT_TIMELINE_SECONDS } from "../constants/appConstants";
import { AppHeader } from "../components/layout/AppHeader";
import { BottomToolbar } from "../components/layout/BottomToolbar";
import { LeftSidebar } from "../components/layout/LeftSidebar";
import { RightSidebar } from "../components/layout/RightSidebar";
import { StudioLayout } from "../components/layout/StudioLayout";
import { CanvasPreview, type CanvasPreviewHandle } from "../components/preview/CanvasPreview";
import { ExportDialog } from "../components/export/ExportDialog";
import { useAsciiScene } from "../hooks/useAsciiScene";
import { useImageUpload } from "../hooks/useImageUpload";
import { settingsReducer } from "../store/editorStore";
import { createInitialSettings } from "../store/initialState";
import type { PlaybackSnapshot } from "../types/editor";
import type { AppearanceSettings, MotionSettings } from "../types/settings";

const IDLE_PLAYBACK: PlaybackSnapshot = {
  playing: false,
  time: 0,
  duration: DEFAULT_TIMELINE_SECONDS,
  fps: 0,
};

interface Viewport {
  readonly width: number;
  readonly height: number;
}

function describeStatus(hasImage: boolean, loading: boolean, hasScene: boolean): string {
  if (loading) {
    return "Processing photograph";
  }
  if (!hasImage) {
    return "Awaiting photograph";
  }
  return hasScene ? "Portrait ready" : "Preparing preview";
}

export function App() {
  const [settings, dispatch] = useReducer(settingsReducer, undefined, createInitialSettings);
  const upload = useImageUpload();
  const [viewport, setViewport] = useState<Viewport>({ width: 0, height: 0 });
  const [playback, setPlayback] = useState<PlaybackSnapshot>(IDLE_PLAYBACK);
  const [exportOpen, setExportOpen] = useState(false);
  const previewRef = useRef<CanvasPreviewHandle>(null);

  const scene = useAsciiScene(
    upload.image,
    viewport.width,
    viewport.height,
    settings.appearance,
    settings.motion.particleCount,
  );
  const hasScene = scene !== null;

  const handleViewportChange = useCallback(
    (width: number, height: number) => setViewport({ width, height }),
    [],
  );
  const handlePlaybackChange = useCallback(
    (snapshot: PlaybackSnapshot) => setPlayback(snapshot),
    [],
  );
  const handleAppearanceChange = useCallback(
    (patch: Partial<AppearanceSettings>) => dispatch({ type: "updateAppearance", patch }),
    [],
  );
  const handleMotionChange = useCallback(
    (patch: Partial<MotionSettings>) => dispatch({ type: "updateMotion", patch }),
    [],
  );

  const handleNewProject = () => {
    upload.clear();
    dispatch({ type: "resetSettings" });
    setExportOpen(false);
  };

  return (
    <>
      <StudioLayout
        header={
          <AppHeader
            status={describeStatus(upload.image !== null, upload.loading, hasScene)}
            exportDisabled={!hasScene}
            onNewProject={handleNewProject}
            onExport={() => setExportOpen(true)}
          />
        }
        left={
          <LeftSidebar
            image={upload.image}
            loading={upload.loading}
            error={upload.error}
            onFile={(file) => void upload.loadFile(file)}
            onRemove={upload.clear}
          />
        }
        center={
          <CanvasPreview
            ref={previewRef}
            scene={scene}
            effect={settings.effect}
            motion={settings.motion}
            loading={upload.loading}
            onViewportChange={handleViewportChange}
            onPlaybackChange={handlePlaybackChange}
          />
        }
        right={
          <RightSidebar
            settings={settings}
            onEffectChange={(effect) => dispatch({ type: "setEffect", effect })}
            onAppearanceChange={handleAppearanceChange}
            onMotionChange={handleMotionChange}
          />
        }
        bottom={
          <BottomToolbar
            playback={playback}
            disabled={!hasScene}
            onPlayPause={() =>
              playback.playing ? previewRef.current?.pause() : previewRef.current?.play()
            }
            onReset={() => previewRef.current?.reset()}
            onSeek={(seconds) => previewRef.current?.seek(seconds)}
          />
        }
      />

      {exportOpen && (
        <ExportDialog
          onClose={() => setExportOpen(false)}
          capturePng={() => {
            const preview = previewRef.current;
            if (!preview) {
              return Promise.reject(new Error("Preview is not ready."));
            }
            return preview.capturePng();
          }}
          startWebm={(durationSeconds, onProgress) => {
            const preview = previewRef.current;
            if (!preview) {
              throw new Error("Preview is not ready.");
            }
            return preview.startWebm(durationSeconds, onProgress);
          }}
        />
      )}
    </>
  );
}
