import { DEFAULT_MANUAL_PARTICLE_COUNT, SETTING_RANGES } from "../../constants/appConstants";
import type { EffectId, MotionSettings } from "../../types/settings";
import { SliderControl } from "./SliderControl";

interface MotionControlsProps {
  readonly effect: EffectId;
  readonly motion: MotionSettings;
  readonly onChange: (patch: Partial<MotionSettings>) => void;
}

const PERCENT = (value: number): string => `${Math.round(value * 100)}%`;

export function MotionControls({ effect, motion, onChange }: MotionControlsProps) {
  const showParticles = effect === "particles";
  const showRain = effect === "rain";
  const showGlitch = effect === "glitch";
  const countAuto = motion.particleCount === null;

  return (
    <div className="control-group">
      <SliderControl
        id="speed"
        label="Speed"
        value={motion.speed}
        range={SETTING_RANGES.speed}
        format={(value) => `${value.toFixed(2)}×`}
        onChange={(speed) => onChange({ speed })}
      />

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={motion.loop}
          onChange={(event) => onChange({ loop: event.target.checked })}
        />
        Loop animation
      </label>

      {showGlitch && (
        <>
          <SliderControl
            id="intensity"
            label="Glitch intensity"
            value={motion.intensity}
            range={SETTING_RANGES.intensity}
            format={PERCENT}
            onChange={(intensity) => onChange({ intensity })}
          />
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={motion.rgbSplit}
              onChange={(event) => onChange({ rgbSplit: event.target.checked })}
            />
            RGB channel split
          </label>
        </>
      )}

      {showRain && (
        <>
          <SliderControl
            id="rain-speed"
            label="Rain speed"
            value={motion.rainSpeed}
            range={SETTING_RANGES.rainSpeed}
            format={(value) => `${value.toFixed(2)}×`}
            onChange={(rainSpeed) => onChange({ rainSpeed })}
          />
          <SliderControl
            id="rain-density"
            label="Rain density"
            value={motion.rainDensity}
            range={SETTING_RANGES.rainDensity}
            format={PERCENT}
            onChange={(rainDensity) => onChange({ rainDensity })}
          />
        </>
      )}

      {showParticles && (
        <>
          <SliderControl
            id="particle-size"
            label="Particle size"
            value={motion.particleSize}
            range={SETTING_RANGES.particleSize}
            format={(value) => `${value} px`}
            onChange={(particleSize) => onChange({ particleSize })}
          />
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={countAuto}
              onChange={(event) =>
                onChange({
                  particleCount: event.target.checked ? null : DEFAULT_MANUAL_PARTICLE_COUNT,
                })
              }
            />
            Automatic particle count
          </label>
          {!countAuto && (
            <SliderControl
              id="particle-count"
              label="Particle count"
              value={motion.particleCount ?? DEFAULT_MANUAL_PARTICLE_COUNT}
              range={SETTING_RANGES.particleCount}
              onChange={(particleCount) => onChange({ particleCount })}
            />
          )}
        </>
      )}

      <SliderControl
        id="interaction-radius"
        label="Cursor radius"
        value={motion.interactionRadius}
        range={SETTING_RANGES.interactionRadius}
        format={(value) => `${value} px`}
        onChange={(interactionRadius) => onChange({ interactionRadius })}
      />
      <SliderControl
        id="interaction-strength"
        label="Cursor strength"
        value={motion.interactionStrength}
        range={SETTING_RANGES.interactionStrength}
        format={PERCENT}
        onChange={(interactionStrength) => onChange({ interactionStrength })}
      />
    </div>
  );
}
