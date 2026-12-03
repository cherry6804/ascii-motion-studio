interface ColorControlProps {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function ColorControl({ id, label, value, onChange }: ColorControlProps) {
  return (
    <div className="control-row control-row--inline">
      <label htmlFor={id}>{label}</label>
      <div className="color-input">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <span className="color-input__hex">{value.toUpperCase()}</span>
      </div>
    </div>
  );
}
