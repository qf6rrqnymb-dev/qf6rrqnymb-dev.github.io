/**
 * Ports the "฿ + decimalPad TextField" pattern used in every form (e.g.
 * AddSubscriptionView.swift:24-40). Kept as a plain string value — parsing/
 * validation (strip "," then Number()) happens at save time via
 * src/lib/currency.ts#parseAmount, not on every keystroke.
 */
interface CurrencyInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  id?: string;
}

export function CurrencyInput({ value, onChange, placeholder = '0.00', autoFocus, id }: CurrencyInputProps) {
  return (
    <div className="flex items-center gap-xs rounded-md border border-ink-hairline px-md py-sm focus-within:border-accent">
      <span className="text-ink-primary">฿</span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 bg-transparent text-ink-primary outline-none placeholder:text-ink-quaternary"
      />
    </div>
  );
}
