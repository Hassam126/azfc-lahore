import type { ReactNode } from 'react';

export const inputClass =
  'w-full rounded-xl border border-line bg-background px-3.5 py-2.5 text-sm placeholder:text-neutral-500 focus:border-brand focus:outline-none disabled:opacity-60';

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
