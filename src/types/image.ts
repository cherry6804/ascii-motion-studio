export interface LoadedImage {
  readonly element: HTMLImageElement;
  /** Object URL backing the element; revoked when the image is replaced or removed. */
  readonly url: string;
  readonly name: string;
  readonly width: number;
  readonly height: number;
}
