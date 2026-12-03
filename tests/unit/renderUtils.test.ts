import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../../src/constants/animationDefaults";
import { computeSourceSize } from "../../src/engine/image/imageProcessor";
import {
  computeGridLayout,
  fitRect,
  pointerInfluence,
} from "../../src/engine/renderer/renderUtils";
import { validateImageFile } from "../../src/engine/image/imageLoader";
import { pickWebmMimeType } from "../../src/engine/export/videoExporter";
import { settingsReducer } from "../../src/store/editorStore";
import { MAX_FILE_BYTES } from "../../src/constants/appConstants";

describe("fitRect", () => {
  it("preserves the source aspect ratio and centres the result", () => {
    const rect = fitRect(400, 200, 800, 600, 0);
    expect(rect.width / rect.height).toBeCloseTo(2, 6);
    expect(rect.x).toBeCloseTo(0, 6);
    expect(rect.width).toBeCloseTo(800, 6);
    expect(rect.y).toBeCloseTo(100, 6);
  });

  it("respects padding inside the box", () => {
    const rect = fitRect(100, 100, 300, 300, 50);
    expect(rect.width).toBeCloseTo(200, 6);
    expect(rect.x).toBeCloseTo(50, 6);
  });
});

describe("computeGridLayout", () => {
  it("keeps the portrait aspect ratio through the cell grid", () => {
    const layout = computeGridLayout(1600, 900, 1000, 700, DEFAULT_SETTINGS.appearance, 100000);
    const width = layout.cols * layout.pitchX;
    const height = layout.rows * layout.pitchY;
    expect(width / height).toBeCloseTo(1600 / 900, 6);
  });

  it("caps the number of cells to the quality limit", () => {
    const layout = computeGridLayout(1000, 1000, 2000, 2000, { charSize: 4, charSpacing: 0 }, 5000);
    expect(layout.cols * layout.rows).toBeLessThanOrEqual(5000);
  });

  it("keeps at least one cell even for tiny boxes", () => {
    const layout = computeGridLayout(100, 100, 10, 10, DEFAULT_SETTINGS.appearance, 1000);
    expect(layout.cols).toBeGreaterThanOrEqual(1);
    expect(layout.rows).toBeGreaterThanOrEqual(1);
  });
});

describe("pointerInfluence", () => {
  it("is 1 at the pointer and 0 outside the radius", () => {
    expect(pointerInfluence(10, 10, 10, 10, 50)).toBe(1);
    expect(pointerInfluence(0, 0, 100, 0, 50)).toBe(0);
  });

  it("falls off linearly inside the radius", () => {
    expect(pointerInfluence(0, 0, 25, 0, 50)).toBeCloseTo(0.5, 6);
  });
});

describe("computeSourceSize", () => {
  it("downscales the longest side and keeps aspect ratio", () => {
    expect(computeSourceSize(4000, 2000, 1024)).toEqual({ width: 1024, height: 512 });
  });

  it("does not upscale small images", () => {
    expect(computeSourceSize(300, 200, 1024)).toEqual({ width: 300, height: 200 });
  });

  it("rejects zero-sized images", () => {
    expect(() => computeSourceSize(0, 10, 1024)).toThrow(RangeError);
  });
});

describe("validateImageFile", () => {
  it("accepts JPG, PNG and WebP files within the size limit", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validateImageFile({ type, size: 1024 })).toBeNull();
    }
  });

  it("rejects unsupported types", () => {
    expect(validateImageFile({ type: "image/gif", size: 1024 })).toBe("unsupportedType");
  });

  it("rejects files above 15 MB", () => {
    expect(validateImageFile({ type: "image/png", size: MAX_FILE_BYTES + 1 })).toBe("tooLarge");
    expect(validateImageFile({ type: "image/png", size: MAX_FILE_BYTES })).toBeNull();
  });
});

describe("pickWebmMimeType", () => {
  it("returns the first supported WebM candidate", () => {
    expect(pickWebmMimeType((type) => type === "video/webm;codecs=vp8")).toBe(
      "video/webm;codecs=vp8",
    );
  });

  it("returns null when no WebM codec is supported", () => {
    expect(pickWebmMimeType(() => false)).toBeNull();
  });
});

describe("settingsReducer", () => {
  it("updates appearance without touching motion", () => {
    const next = settingsReducer(DEFAULT_SETTINGS, {
      type: "updateAppearance",
      patch: { contrast: 2 },
    });
    expect(next.appearance.contrast).toBe(2);
    expect(next.motion).toBe(DEFAULT_SETTINGS.motion);
  });

  it("switches the effect", () => {
    const next = settingsReducer(DEFAULT_SETTINGS, { type: "setEffect", effect: "glitch" });
    expect(next.effect).toBe("glitch");
  });

  it("restores defaults on reset", () => {
    const changed = settingsReducer(DEFAULT_SETTINGS, {
      type: "updateMotion",
      patch: { speed: 3 },
    });
    expect(settingsReducer(changed, { type: "resetSettings" })).toEqual(DEFAULT_SETTINGS);
  });
});
