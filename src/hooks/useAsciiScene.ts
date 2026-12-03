import { useMemo } from "react";
import { QUALITY_LIMITS } from "../constants/appConstants";
import { ASCII_PALETTES } from "../constants/asciiPalettes";
import { sampleAsciiGrid, prepareSourceCanvas } from "../engine/image/imageProcessor";
import type { Scene } from "../engine/animations/animationTypes";
import { computeGridLayout } from "../engine/renderer/renderUtils";
import type { LoadedImage } from "../types/image";
import type { AppearanceSettings, MotionSettings } from "../types/settings";

/**
 * Derives the ASCII scene from the photo and appearance settings. Only runs when inputs
 * change, never per animation frame.
 */
export function useAsciiScene(
  image: LoadedImage | null,
  width: number,
  height: number,
  appearance: AppearanceSettings,
  particleCount: MotionSettings["particleCount"],
): Scene | null {
  const sourceCanvas = useMemo(
    () =>
      image
        ? prepareSourceCanvas(image.element, image.width, image.height, appearance.backgroundColor)
        : null,
    [image, appearance.backgroundColor],
  );

  return useMemo(() => {
    if (!image || !sourceCanvas || width <= 0 || height <= 0) {
      return null;
    }
    const limits = QUALITY_LIMITS[appearance.quality];
    const layout = computeGridLayout(
      image.width,
      image.height,
      width,
      height,
      appearance,
      limits.maxCells,
    );
    const grid = sampleAsciiGrid(
      sourceCanvas,
      layout.cols,
      layout.rows,
      {
        contrast: appearance.contrast,
        brightness: appearance.brightness,
        density: appearance.density,
        invert: appearance.invertPalette,
      },
      ASCII_PALETTES[appearance.paletteId],
    );
    return {
      grid,
      layout,
      width,
      height,
      appearance,
      particleBudget: particleCount ?? limits.maxParticles,
    };
  }, [image, sourceCanvas, width, height, appearance, particleCount]);
}
