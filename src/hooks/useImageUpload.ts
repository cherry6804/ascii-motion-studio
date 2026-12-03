import { useCallback, useEffect, useRef, useState } from "react";
import {
  ImageLoadError,
  loadImageFile,
  type ImageLoadErrorCode,
} from "../engine/image/imageLoader";
import type { LoadedImage } from "../types/image";

export interface ImageUploadApi {
  readonly image: LoadedImage | null;
  readonly loading: boolean;
  readonly error: ImageLoadErrorCode | null;
  readonly loadFile: (file: File) => Promise<void>;
  readonly clear: () => void;
}

interface UploadState {
  readonly image: LoadedImage | null;
  readonly loading: boolean;
  readonly error: ImageLoadErrorCode | null;
}

function toErrorCode(error: unknown): ImageLoadErrorCode {
  return error instanceof ImageLoadError ? error.code : "decodeFailed";
}

/** Owns the uploaded photo and its object URL. Stale loads are discarded. */
export function useImageUpload(): ImageUploadApi {
  const [state, setState] = useState<UploadState>({ image: null, loading: false, error: null });
  const activeUrl = useRef<string | null>(null);
  const latestRequest = useRef(0);

  const releaseUrl = useCallback(() => {
    if (activeUrl.current) {
      URL.revokeObjectURL(activeUrl.current);
      activeUrl.current = null;
    }
  }, []);

  const loadFile = useCallback(
    async (file: File): Promise<void> => {
      const requestId = ++latestRequest.current;
      setState((previous) => ({ ...previous, loading: true, error: null }));
      try {
        const loaded = await loadImageFile(file);
        if (requestId !== latestRequest.current) {
          URL.revokeObjectURL(loaded.url);
          return;
        }
        releaseUrl();
        activeUrl.current = loaded.url;
        setState({ image: loaded, loading: false, error: null });
      } catch (error) {
        if (requestId !== latestRequest.current) {
          return;
        }
        setState((previous) => ({ ...previous, loading: false, error: toErrorCode(error) }));
      }
    },
    [releaseUrl],
  );

  const clear = useCallback(() => {
    latestRequest.current++;
    releaseUrl();
    setState({ image: null, loading: false, error: null });
  }, [releaseUrl]);

  useEffect(() => releaseUrl, [releaseUrl]);

  return { ...state, loadFile, clear };
}
