import type { NumericRange } from "../../constants/appConstants";

interface SliderControlProps {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly range: NumericRange;
  readonly onChange: (value: number) => void;
  readonly format?: (value: number) => string;
  readonly disabled?: boolean;
}

export function SliderControl({
  id,
  label,
  value,
  range,
  onChange,
  format,
  disabled = false,
}: SliderControlProps) {
  const display = format ? format(value) : String(Number(value.toFixed(2)));
  return (
    <div className="control-row">
      <div className="control-row__header">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="control-row__value">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
