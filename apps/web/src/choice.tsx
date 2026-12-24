interface ChoiceProps<T extends string> {
  name: string;
  legend: string;
  options: readonly T[];
  label: (option: T) => string;
  value: T | null;
  onChange: (option: T) => void;
}

export function Choice<T extends string>(props: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{props.legend}</legend>
      <div className="options">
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
      </div>
    </fieldset>
  );
}
