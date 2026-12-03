import { describe, expect, it } from "vitest";
import { applyTone, luminance } from "../../src/engine/image/grayscale";

describe("luminance", () => {
  it("uses the 0.299 / 0.587 / 0.114 weights", () => {
    expect(luminance(255, 0, 0)).toBeCloseTo(76.245, 3);
    expect(luminance(0, 255, 0)).toBeCloseTo(149.685, 3);
    expect(luminance(0, 0, 255)).toBeCloseTo(29.07, 3);
  });

  it("returns 255 for white and 0 for black", () => {
    expect(luminance(255, 255, 255)).toBeCloseTo(255, 6);
    expect(luminance(0, 0, 0)).toBe(0);
  });
});

describe("applyTone", () => {
  it("leaves mid-grey unchanged at neutral settings", () => {
    expect(applyTone(128, 1, 0)).toBe(128);
  });

  it("increases separation from mid-grey with contrast above 1", () => {
    expect(applyTone(200, 1.5, 0)).toBeGreaterThan(200);
    expect(applyTone(60, 1.5, 0)).toBeLessThan(60);
  });

  it("shifts tones with brightness and clamps to the 0–255 range", () => {
    expect(applyTone(100, 1, 50)).toBeGreaterThan(100);
    expect(applyTone(250, 2.5, 100)).toBe(255);
    expect(applyTone(5, 2.5, -100)).toBe(0);
  });
});
