import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createEffect } from "../../engine/animations/effectFactory";
import { AnimationEngine } from "../../engine/animations/animationEngine";
import type { Scene } from "../../engine/animations/animationTypes";
import { CanvasRenderer } from "../../engine/renderer/canvasRenderer";
import { encodeCanvasPng } from "../../engine/export/imageExporter";
import { startWebmRecording, type VideoRecording } from "../../engine/export/videoExporter";
import type { PlaybackSnapshot } from "../../types/editor";
import type { EffectId, MotionSettings } from "../../types/settings";
import { CanvasPlaceholder } from "./CanvasPlaceholder";
import { PreviewToolbar } from "./PreviewToolbar";

export interface CanvasPreviewHandle {
  play(): void;
  pause(): void;
  reset(): void;
  seek(seconds: number): void;
  capturePng(): Promise<Blob>;
  startWebm(durationSeconds: number, onProgress: (progress: number) => void): VideoRecording;
}

interface CanvasPreviewProps {
  readonly scene: Scene | null;
  readonly effect: EffectId;
  readonly motion: MotionSettings;
  readonly loading: boolean;
  readonly onViewportChange: (width: number, height: number) => void;
  readonly onPlaybackChange: (snapshot: PlaybackSnapshot) => void;
}

/**
 * Hosts the canvas and drives the animation engine. React state is only used for
 * the scene, effect and settings; per-frame work and pointer tracking stay outside React.
 */
export const CanvasPreview = forwardRef<CanvasPreviewHandle, CanvasPreviewProps>(
  function CanvasPreview(
    { scene, effect, motion, loading, onViewportChange, onPlaybackChange },
    ref,
  ) {
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rendererRef = useRef<CanvasRenderer | null>(null);
    const engineRef = useRef<AnimationEngine | null>(null);
    const playbackListener = useRef(onPlaybackChange);
    const viewportListener = useRef(onViewportChange);
    // Read once when the engine is created; later changes are pushed by the effects below.
    const initialMotion = useRef(motion);

    useEffect(() => {
      playbackListener.current = onPlaybackChange;
      viewportListener.current = onViewportChange;
    }, [onPlaybackChange, onViewportChange]);

    // Engine lifecycle: created once per mount, disposed on unmount.
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const renderer = new CanvasRenderer(canvas);
      const engine = new AnimationEngine(renderer, initialMotion.current, (snapshot) =>
        playbackListener.current(snapshot),
      );
      rendererRef.current = renderer;
      engineRef.current = engine;
      return () => {
        engine.dispose();
        rendererRef.current = null;
        engineRef.current = null;
      };
    }, []);

    // Keep the backing store matched to the stage size.
    useEffect(() => {
      const stage = stageRef.current;
      if (!stage) {
        return;
      }
      const apply = () => {
        const rect = stage.getBoundingClientRect();
        const width = Math.floor(rect.width);
        const height = Math.floor(rect.height);
        rendererRef.current?.resize(width, height);
        engineRef.current?.renderNow();
        viewportListener.current(width, height);
      };
      apply();
      const observer = new ResizeObserver(apply);
      observer.observe(stage);
      return () => observer.disconnect();
    }, []);

    useEffect(() => {
      engineRef.current?.setEffect(createEffect(effect));
    }, [effect]);

    useEffect(() => {
      engineRef.current?.setMotion(motion);
    }, [motion]);

    useEffect(() => {
      engineRef.current?.setScene(scene);
    }, [scene]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => engineRef.current?.play(),
        pause: () => engineRef.current?.pause(),
        reset: () => engineRef.current?.reset(),
        seek: (seconds: number) => engineRef.current?.seek(seconds),
        capturePng: async () => {
          const canvas = canvasRef.current;
          if (!canvas) {
            throw new Error("Preview is not ready.");
          }
          engineRef.current?.renderNow();
          return encodeCanvasPng(canvas);
        },
        startWebm: (durationSeconds: number, onProgress: (progress: number) => void) => {
          const engine = engineRef.current;
          const canvas = canvasRef.current;
          if (!engine || !canvas) {
            throw new Error("Preview is not ready.");
          }
          engine.setForceLoop(true);
          engine.reset();
          engine.play();
          let recording: VideoRecording;
          try {
            recording = startWebmRecording(canvas, { durationSeconds, onProgress });
          } catch (error) {
            engine.pause();
            engine.setForceLoop(false);
            throw error;
          }
          recording.promise
            .catch(() => undefined)
            .finally(() => {
              engine.pause();
              engine.setForceLoop(false);
            });
          return recording;
        },
      }),
      [],
    );

    const handlePointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      engineRef.current?.setPointer(event.clientX - rect.left, event.clientY - rect.top, true);
    };

    const handlePointerLeave = () => {
      engineRef.current?.setPointer(0, 0, false);
    };

    return (
      <div className="preview-stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          className="preview-canvas"
          role="img"
          aria-label="ASCII portrait preview"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
        />
        {!scene && !loading && <CanvasPlaceholder />}
        {loading && (
          <div className="preview-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Generating ASCII portrait…</span>
          </div>
        )}
        <PreviewToolbar targetRef={stageRef} />
      </div>
    );
  },
);
