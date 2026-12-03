import { EFFECT_OPTIONS } from "../../constants/appConstants";
import type { EffectId } from "../../types/settings";

interface EffectSelectorProps {
  readonly value: EffectId;
  readonly onChange: (effect: EffectId) => void;
}

export function EffectSelector({ value, onChange }: EffectSelectorProps) {
  return (
    <fieldset className="effect-selector">
      <legend className="visually-hidden">Animation effect</legend>
      {EFFECT_OPTIONS.map((option) => (
        <label key={option.id} className="effect-selector__option">
          <input
            type="radio"
            name="effect"
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
