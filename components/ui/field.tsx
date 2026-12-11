import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full rounded-2xl border bg-white px-4 py-3 text-base text-burgundy placeholder:text-burgundy/35",
        "transition-[border-color,box-shadow] duration-200",
        "focus:outline-none focus:ring-4",
        invalid
          ? "border-burgundy ring-burgundy/10"
          : "border-burgundy/15 focus:border-burgundy/60 focus:ring-burgundy/10",
        className,
      )}
      {...props}
    />
  );
});

export function FieldLabel({
  htmlFor,
  children,
  optional,
}: {
  htmlFor: string;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-baseline gap-1.5 text-[13px] font-medium text-burgundy"
    >
      {children}
      {optional ? (
        <span className="text-[11px] font-normal uppercase tracking-[0.14em] text-burgundy/45">
          Optional
        </span>
      ) : null}
    </label>
  );
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;

  return (
    <p id={id} className="mt-1.5 text-[13px] leading-snug text-burgundy-deep">
      {children}
    </p>
  );
}
