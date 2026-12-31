import type { ReactNode } from "react";

interface SegmentedProps<T extends string> {
  name: string;
  legend: string;
  /** Deja el título solo para lectores de pantalla. */
  hideLegend?: boolean;
  options: readonly T[];
  label: (option: T) => string;
  value: T;
  onChange: (option: T) => void;
}

/** Opciones excluyentes en fila, como «Español | English». */
export function Segmented<T extends string>(props: SegmentedProps<T>) {
  return (
    <fieldset className="segmented">
      <legend className={props.hideLegend ? "visually-hidden" : undefined}>{props.legend}</legend>
      {props.options.map((option) => (
        <label key={option}>
          <input
            type="radio"
            name={props.name}
            checked={option === props.value}
            onChange={() => props.onChange(option)}
          />
          {props.label(option)}
        </label>
      ))}
    </fieldset>
  );
}

interface CheckProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  detail?: string;
}

export function Check({ checked, onChange, children, detail }: CheckProps) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {children}
        {detail && <span className="detail muted">{detail}</span>}
      </span>
    </label>
  );
}

export function Bar({ value, label }: { value: number; label: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}
