import { useEffect, useId, useRef, useState } from "react";
import {
  DEFAULT_EXPORT_DURATION_SECONDS,
  EXPORT_DURATIONS_SECONDS,
} from "../../constants/appConstants";
import { isWebmRecordingSupported, type VideoRecording } from "../../engine/export/videoExporter";
import { buildExportFilename, downloadBlob } from "../../utils/fileUtils";
import { ExportProgress } from "./ExportProgress";

type ExportFormat = "png" | "webm";

type ExportStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "working"; readonly progress: number }
  | { readonly kind: "done"; readonly message: string }
  | { readonly kind: "error"; readonly message: string };

interface ExportDialogProps {
  readonly onClose: () => void;
  readonly capturePng: () => Promise<Blob>;
  readonly startWebm: (
    durationSeconds: number,
    onProgress: (progress: number) => void,
  ) => VideoRecording;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function ExportDialog({ onClose, capturePng, startWebm }: ExportDialogProps) {
  const titleId = useId();
  const webmSupported = isWebmRecordingSupported();
  const [format, setFormat] = useState<ExportFormat>("png");
  const [duration, setDuration] = useState<number>(DEFAULT_EXPORT_DURATION_SECONDS);
  const [status, setStatus] = useState<ExportStatus>({ kind: "idle" });
  const recordingRef = useRef<VideoRecording | null>(null);
  const closeRef = useRef(onClose);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        recordingRef.current?.cancel();
        closeRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      recordingRef.current?.cancel();
    };
  }, []);

  const runExport = async () => {
    try {
      if (format === "png") {
        setStatus({ kind: "working", progress: 0 });
        const blob = await capturePng();
        downloadBlob(blob, buildExportFilename("still", "png", new Date()));
        setStatus({ kind: "done", message: "PNG downloaded." });
        return;
      }

      setStatus({ kind: "working", progress: 0 });
      const recording = startWebm(duration, (progress) => setStatus({ kind: "working", progress }));
      recordingRef.current = recording;
      const blob = await recording.promise;
      downloadBlob(blob, buildExportFilename("animation", "webm", new Date()));
      setStatus({ kind: "done", message: `${duration}-second WebM downloaded.` });
    } catch (error) {
      if (isAbortError(error)) {
        setStatus({ kind: "idle" });
      } else {
        const message = error instanceof Error ? error.message : "Export failed.";
        setStatus({ kind: "error", message });
      }
    } finally {
      recordingRef.current = null;
    }
  };

  const cancelRecording = () => recordingRef.current?.cancel();
  const working = status.kind === "working";

  return (
    <div className="dialog-backdrop">
      <div
        ref={dialogRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <h2 id={titleId} className="dialog__title">
          Export
        </h2>

        <fieldset className="dialog__section" disabled={working}>
          <legend>Format</legend>
          <label className="checkbox-row">
            <input
              type="radio"
              name="export-format"
              checked={format === "png"}
              onChange={() => setFormat("png")}
            />
            PNG still of the current frame
          </label>
          <label className="checkbox-row">
            <input
              type="radio"
              name="export-format"
              checked={format === "webm"}
              disabled={!webmSupported}
              onChange={() => setFormat("webm")}
            />
            WebM animation
          </label>
          {!webmSupported && <p className="hint">This browser cannot record WebM video.</p>}
        </fieldset>

        {format === "webm" && (
          <div className="control-row">
            <label htmlFor="export-duration">Duration</label>
            <select
              id="export-duration"
              value={duration}
              disabled={working}
              onChange={(event) => setDuration(Number(event.target.value))}
            >
              {EXPORT_DURATIONS_SECONDS.map((seconds) => (
                <option key={seconds} value={seconds}>
                  {seconds} seconds
                </option>
              ))}
            </select>
          </div>
        )}

        {status.kind === "working" && (
          <ExportProgress
            progress={status.progress}
            label={format === "webm" ? "Recording" : "Rendering"}
          />
        )}
        {status.kind === "done" && (
          <p role="status" className="status-message status-message--success">
            {status.message}
          </p>
        )}
        {status.kind === "error" && (
          <p role="alert" className="field-error">
            {status.message}
          </p>
        )}

        <div className="button-row dialog__actions">
          {working && format === "webm" ? (
            <button type="button" className="btn btn--secondary" onClick={cancelRecording}>
              Cancel recording
            </button>
          ) : (
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Close
            </button>
          )}
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => void runExport()}
            disabled={working}
          >
            Export {format === "png" ? "PNG" : "WebM"}
          </button>
        </div>
      </div>
    </div>
  );
}
