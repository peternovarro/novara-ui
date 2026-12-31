"use client";

export function Slider({ id, label, min, max, step = 1, value, onChange }: { id: string; label: string; min: number; max: number; step?: number; value: number; onChange: (value: number) => void }) {
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label><output htmlFor={id}>{value}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(event.target.valueAsNumber)} />
    </div>
  );
}
