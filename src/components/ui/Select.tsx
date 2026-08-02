/** Ports `.pickerStyle(.menu)` / `.pickerStyle(.wheel)` (category, notify-days, reset-day, threshold). */
interface SelectProps<T extends string | number> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  id?: string;
}

export function Select<T extends string | number>({ options, value, onChange, id }: SelectProps<T>) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => {
        const raw = e.target.value;
        const match = options.find((o) => String(o.value) === raw);
        if (match) onChange(match.value);
      }}
      className="w-full rounded-md border border-ink-hairline bg-paper px-md py-sm text-ink-primary outline-none focus:border-accent"
    >
      {options.map((opt) => (
        <option key={String(opt.value)} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
