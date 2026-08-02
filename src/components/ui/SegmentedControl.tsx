/** Ports `.pickerStyle(.segmented)` (frequency, payment type, history period). */
interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="flex rounded-md bg-ink/12 p-3xs" role="tablist">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={opt.value === value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 rounded-md py-xs text-sm font-bold transition-colors ${
            opt.value === value ? 'bg-paper text-ink-primary shadow-sm' : 'text-ink-tertiary'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
