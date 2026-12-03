import { describe, expect, it } from "vitest";
import { ASCII_PALETTES, DEFAULT_PALETTE_ID } from "../../src/constants/asciiPalettes";
import {
  buildAsciiGridFromPixels,
  paletteIndexForTone,
  toneFromRgb,
  type ToneOptions,
} from "../../src/engine/image/asciiConverter";

const NEUTRAL: ToneOptions = { contrast: 1, brightness: 0, density: 1, invert: false };
const PALETTE = ASCII_PALETTES.classic;

describe("paletteIndexForTone", () => {
  it("maps the brightest tone to the densest glyph", () => {
    expect(paletteIndexForTone(1, PALETTE.length)).toBe(0);
  });

  it("maps the darkest tone to the last (blank) glyph", () => {
    expect(paletteIndexForTone(0, PALETTE.length)).toBe(PALETTE.length - 1);
  });

  it("keeps every mid-tone index inside the palette", () => {
    for (let step = 0; step <= 20; step++) {
      const index = paletteIndexForTone(step / 20, PALETTE.length);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(PALETTE.length);
    }
  });

  it("is monotonic: brighter tones never map to sparser glyphs", () => {
    let previous = Number.POSITIVE_INFINITY;
    for (let step = 0; step <= 20; step++) {
      const index = paletteIndexForTone(step / 20, PALETTE.length);
      expect(index).toBeLessThanOrEqual(previous);
      previous = index;
    }
  });

  it("throws for an empty palette", () => {
    expect(() => paletteIndexForTone(0.5, 0)).toThrow(RangeError);
  });
});

describe("toneFromRgb", () => {
  it("reads white as full brightness and black as zero", () => {
    expect(toneFromRgb(255, 255, 255, NEUTRAL)).toBeCloseTo(1, 2);
    expect(toneFromRgb(0, 0, 0, NEUTRAL)).toBe(0);
  });

  it("inverts tones when requested", () => {
    expect(toneFromRgb(0, 0, 0, { ...NEUTRAL, invert: true })).toBeCloseTo(1, 2);
  });

  it("drops dim cells when density is reduced", () => {
    const dim = toneFromRgb(40, 40, 40, { ...NEUTRAL, density: 0.2 });
    expect(dim).toBe(0);
  });
});

describe("buildAsciiGridFromPixels", () => {
  it("converts a black and a white pixel into the expected glyph indices", () => {
    const pixels = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);
    const grid = buildAsciiGridFromPixels(pixels, 2, 1, NEUTRAL, PALETTE);

    expect(grid.cols).toBe(2);
    expect(grid.rows).toBe(1);
    expect(grid.charIndex[0]).toBe(PALETTE.length - 1);
    expect(grid.charIndex[1]).toBe(0);
    expect(grid.tone[0]).toBe(0);
    expect(grid.tone[1]).toBeCloseTo(1, 2);
  });

  it("rejects a pixel buffer that is too small for the grid", () => {
    const pixels = new Uint8ClampedArray(4);
    expect(() => buildAsciiGridFromPixels(pixels, 2, 2, NEUTRAL, PALETTE)).toThrow(RangeError);
  });

  it("rejects non-positive grid sizes", () => {
    const pixels = new Uint8ClampedArray(4);
    expect(() => buildAsciiGridFromPixels(pixels, 0, 1, NEUTRAL, PALETTE)).toThrow(RangeError);
  });

  it("uses the default palette id without changing the palette contents", () => {
    expect(ASCII_PALETTES[DEFAULT_PALETTE_ID]).toEqual([
      "@",
      "#",
      "S",
      "%",
      "?",
      "*",
      "+",
      ";",
      ":",
      ",",
      ".",
      " ",
    ]);
  });
});
