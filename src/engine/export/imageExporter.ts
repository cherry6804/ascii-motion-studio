/** Encodes the canvas's current pixels as a PNG at its backing-store resolution. */
export function encodeCanvasPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("PNG encoding failed."));
      }
    }, "image/png");
  });
}
