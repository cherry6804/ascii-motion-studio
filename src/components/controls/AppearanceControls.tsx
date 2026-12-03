import { QUALITY_LABELS, QUALITY_LIMITS, SETTING_RANGES } from "../../constants/appConstants";
import {
  ASCII_PALETTES,
  PALETTE_IDS,
  PALETTE_LABELS,
  type PaletteId,
} from "../../constants/asciiPalettes";
import type { AppearanceSettings, QualityPreset } from "../../types/settings";
import { ColorControl } from "./ColorControl";
import { SliderControl } from "./SliderControl";

interface AppearanceControlsProps {
  readonly appearance: AppearanceSettings;
  readonly onChange: (patch: Partial<AppearanceSettings>) => void;
}

const QUALITY_PRESETS = Object.keys(QUALITY_LIMITS) as QualityPreset[];

export function AppearanceControls({ appearance, onChange }: AppearanceControlsProps) {
  return (
    <div className="control-group">
      <div className="control-row">
        <label htmlFor="palette">Character palette</label>
        <select
          id="palette"
          value={appearance.paletteId}
          onChange={(event) => onChange({ paletteId: event.target.value as PaletteId })}
        >
          {PALETTE_IDS.map((id) => (
            <option key={id} value={id}>
              {PALETTE_LABELS[id]} ({ASCII_PALETTES[id].length} glyphs)
            </option>
          ))}
        </select>
      </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={appearance.invertPalette}
          onChange={(event) => onChange({ invertPalette: event.target.checked })}
        />
        Invert tones
      </label>

      <SliderControl
        id="char-size"
        label="Font size"
        value={appearance.charSize}
        range={SETTING_RANGES.charSize}
        format={(value) => `${value} px`}
        onChange={(charSize) => onChange({ charSize })}
      />
      <SliderControl
        id="char-spacing"
        label="Spacing"
        value={appearance.charSpacing}
        range={SETTING_RANGES.charSpacing}
        format={(value) => `${value} px`}
        onChange={(charSpacing) => onChange({ charSpacing })}
      />
      <SliderControl
        id="contrast"
        label="Contrast"
        value={appearance.contrast}
        range={SETTING_RANGES.contrast}
        onChange={(contrast) => onChange({ contrast })}
      />
      <SliderControl
        id="brightness"
        label="Brightness"
        value={appearance.brightness}
        range={SETTING_RANGES.brightness}
        onChange={(brightness) => onChange({ brightness })}
      />
      <SliderControl
        id="density"
        label="Density"
        value={appearance.density}
        range={SETTING_RANGES.density}
        format={(value) => `${Math.round(value * 100)}%`}
        onChange={(density) => onChange({ density })}
      />

      <ColorControl
        id="background-color"
        label="Background"
        value={appearance.backgroundColor}
        onChange={(backgroundColor) => onChange({ backgroundColor })}
      />
      <ColorControl
        id="character-color"
        label="Characters"
        value={appearance.characterColor}
        onChange={(characterColor) => onChange({ characterColor })}
      />

      <div className="control-row">
        <label htmlFor="quality">Quality preset</label>
        <select
          id="quality"
          value={appearance.quality}
          onChange={(event) => onChange({ quality: event.target.value as QualityPreset })}
        >
          {QUALITY_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {QUALITY_LABELS[preset]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
