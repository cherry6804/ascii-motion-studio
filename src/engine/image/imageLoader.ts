import { ACCEPTED_IMAGE_TYPES, MAX_FILE_BYTES } from "../../constants/appConstants";
import type { LoadedImage } from "../../types/image";

export type ImageValidationError = "unsupportedType" | "tooLarge";
export type ImageLoadErrorCode = ImageValidationError | "decodeFailed";

export class ImageLoadError extends Error {
  readonly code: ImageLoadErrorCode;

  constructor(code: ImageLoadErrorCode) {
    super(code);
    this.name = "ImageLoadError";
    this.code = code;
  }
}

export function validateImageFile(file: {
  readonly type: string;
  readonly size: number;
}): ImageValidationError | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "unsupportedType";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "tooLarge";
  }
  return null;
}

/** Decodes a local file into an HTMLImageElement. The photo never leaves the browser. */
export function loadImageFile(file: File): Promise<LoadedImage> {
  const validationError = validateImageFile(file);
  if (validationError) {
    return Promise.reject(new ImageLoadError(validationError));
  }

  const url = URL.createObjectURL(file);
  return new Promise<LoadedImage>((resolve, reject) => {
    const element = new Image();
    element.onload = () => {
      if (element.naturalWidth === 0 || element.naturalHeight === 0) {
        URL.revokeObjectURL(url);
        reject(new ImageLoadError("decodeFailed"));
        return;
      }
      resolve({
        element,
        url,
        name: file.name,
        width: element.naturalWidth,
        height: element.naturalHeight,
      });
    };
    element.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageLoadError("decodeFailed"));
    };
    element.src = url;
  });
}
