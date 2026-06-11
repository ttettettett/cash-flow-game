type NumberInputProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  help?: string;
};

export function NumberInput({ label, value, onChange, min = 0, max, step = 1, help }: NumberInputProps) {
  return (
    <div className="field">
      <label>
        {label}
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) && value !== 0 ? value : ""}
          onChange={(event) => onChange(Number(event.target.value || 0))}
        />
      </label>
      {help ? <small>{help}</small> : null}
    </div>
  );
}
