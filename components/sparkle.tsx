import { cn } from "@/lib/cn";

/** Small four-point sparkle used as a charm-shaped accent. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn("h-4 w-4", className)}
    >
      <path
        d="M12 2c.9 4.7 2.3 6.1 7 7-4.7.9-6.1 2.3-7 7-.9-4.7-2.3-6.1-7-7 4.7-.9 6.1-2.3 7-7Z"
        fill="currentColor"
      />
      <path
        d="M19 15c.4 2 1 2.6 3 3-2 .4-2.6 1-3 3-.4-2-1-2.6-3-3 2-.4 2.6-1 3-3Z"
        fill="currentColor"
        opacity=".7"
      />
    </svg>
  );
}
