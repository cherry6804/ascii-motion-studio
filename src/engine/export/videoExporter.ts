import { EXPORT_FPS, EXPORT_VIDEO_BITRATE } from "../../constants/appConstants";

const WEBM_MIME_CANDIDATES = [
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
] as const;

export interface RecordingOptions {
  readonly durationSeconds: number;
  readonly fps?: number;
  readonly onProgress?: (progress: number) => void;
}

export interface VideoRecording {
  readonly promise: Promise<Blob>;
  cancel(): void;
}

/** Returns the first WebM codec the browser can record, or `null` when none is available. */
export function pickWebmMimeType(
  isSupported: (type: string) => boolean = (type) => MediaRecorder.isTypeSupported(type),
): string | null {
  return WEBM_MIME_CANDIDATES.find((type) => isSupported(type)) ?? null;
}

export function isWebmRecordingSupported(): boolean {
  return (
    typeof MediaRecorder !== "undefined" &&
    "captureStream" in HTMLCanvasElement.prototype &&
    pickWebmMimeType() !== null
  );
}

function stopTracks(stream: MediaStream): void {
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

/**
 * Records the canvas as WebM for a fixed duration. The caller is responsible for
 * starting the animation; this function only captures what the canvas shows.
 */
export function startWebmRecording(
  canvas: HTMLCanvasElement,
  options: RecordingOptions,
): VideoRecording {
  if (!isWebmRecordingSupported()) {
    throw new Error("WebM recording is not supported in this browser.");
  }
  const mimeType = pickWebmMimeType();
  if (!mimeType) {
    throw new Error("No WebM codec is available in this browser.");
  }

  const stream = canvas.captureStream(options.fps ?? EXPORT_FPS);
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: EXPORT_VIDEO_BITRATE });
  } catch {
    stopTracks(stream);
    throw new Error("The browser could not start the video recorder.");
  }

  const chunks: Blob[] = [];
  const durationMs = options.durationSeconds * 1000;
  const startedAt = performance.now();
  let settled = false;
  let cancelled = false;
  let stopTimer: ReturnType<typeof setTimeout> | undefined;
  let progressTimer: ReturnType<typeof setInterval> | undefined;

  const promise = new Promise<Blob>((resolve, reject) => {
    const finish = (action: () => void): void => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(stopTimer);
      clearInterval(progressTimer);
      stopTracks(stream);
      action();
    };

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };
    recorder.onerror = () => finish(() => reject(new Error("Video recording failed.")));
    recorder.onstop = () =>
      finish(() => {
        if (cancelled) {
          reject(new DOMException("Recording was cancelled.", "AbortError"));
          return;
        }
        resolve(new Blob(chunks, { type: mimeType.split(";")[0] }));
      });

    progressTimer = setInterval(() => {
      options.onProgress?.(Math.min(1, (performance.now() - startedAt) / durationMs));
    }, 100);
    stopTimer = setTimeout(() => {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }, durationMs);
    recorder.start(250);
  });

  return {
    promise,
    cancel: () => {
      if (settled || recorder.state === "inactive") {
        return;
      }
      cancelled = true;
      recorder.stop();
    },
  };
}
