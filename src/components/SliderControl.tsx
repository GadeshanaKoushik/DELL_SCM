import React from 'react';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  defaultValue?: number;
  formatValue: (val: number) => string;
  formatBound?: (val: number) => string;
  note?: string;
  onChange: (val: number) => void;
  accent?: 'blue' | 'emerald' | 'amber' | 'crimson';
}

const ACCENT_COLOR: Record<string, string> = {
  blue: 'var(--accent)',
  emerald: 'var(--forest)',
  amber: 'var(--amber)',
  crimson: 'var(--crimson)',
};

export const SliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  min,
  max,
  step,
  defaultValue,
  formatValue,
  formatBound,
  note,
  onChange,
  accent = 'blue',
}) => {
  const defaultPct =
    defaultValue !== undefined ? ((defaultValue - min) / (max - min)) * 100 : null;
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div
      className="px-4 py-3"
      style={{
        backgroundColor: 'var(--bg)',
        border: '1px solid var(--ink-faint)',
      }}
    >
      <div className="mb-2 flex items-baseline justify-between gap-2 font-mono text-[11px]">
        <label
          htmlFor={id}
          className="whitespace-nowrap font-normal"
          style={{ color: 'var(--ink)' }}
        >
          {label}
        </label>
        <span
          className="font-bold tabular-nums"
          style={{ color: ACCENT_COLOR[accent] }}
        >
          {formatValue(value)}
        </span>
      </div>

      <div className="relative flex items-center py-1">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="dell-slider relative z-10"
          style={{
            background: `linear-gradient(to right, var(--ink) 0%, var(--ink) ${pct}%, var(--ink-faint) ${pct}%, var(--ink-faint) 100%)`,
          }}
        />
        {defaultPct !== null && defaultPct >= 0 && defaultPct <= 100 && (
          <div
            title={`Baseline: ${formatValue(defaultValue!)}`}
            className="pointer-events-none absolute top-0 bottom-0 flex items-center"
            style={{ left: `calc(${defaultPct}% - 1px)` }}
          >
            <div className="h-3 w-[1.5px]" style={{ backgroundColor: 'var(--accent)' }} />
          </div>
        )}
      </div>

      <div
        className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums"
        style={{ color: 'var(--ink-muted)' }}
      >
        <span>{formatBound ? formatBound(min) : formatValue(min)}</span>
        {note && <span className="truncate px-2">{note}</span>}
        <span>{formatBound ? formatBound(max) : formatValue(max)}</span>
      </div>
    </div>
  );
};
