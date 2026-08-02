import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * design-system-audit.md §7.1 consolidated to ONE flat Primary style (§9 item 6
 * — no more borderedProminent/flat split), plus the other variants the app uses.
 */
type Variant = 'primary' | 'secondary-pill' | 'icon' | 'destructive';

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    'w-full rounded-md bg-accent px-md py-md font-bold text-paper disabled:opacity-40 active:opacity-85',
  'secondary-pill':
    'rounded-full bg-accent/12 px-md py-xs text-sm font-bold text-accent disabled:opacity-40 active:bg-accent/20',
  icon: 'text-accent disabled:opacity-40 active:opacity-70',
  destructive: 'font-bold text-danger disabled:opacity-40 active:opacity-85',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

export function Button({ variant = 'primary', className = '', children, ...rest }: ButtonProps) {
  return (
    <button className={`${VARIANT_CLASS[variant]} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
