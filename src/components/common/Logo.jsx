import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <circle
        cx="11"
        cy="11"
        r="3.6"
        className="fill-none stroke-primary-foreground"
        strokeWidth="1.8"
      />
      <circle cx="21" cy="11" r="4.5" className="fill-lilac" />
      <circle cx="11" cy="21" r="4.5" className="fill-primary-foreground" />
      <circle
        cx="21"
        cy="21"
        r="3.6"
        className="fill-none stroke-primary-foreground"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function Logo({ className }) {
  return (
    <Link
      to="/"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md font-display text-xl font-bold tracking-tight",
        className,
      )}
    >
      <LogoMark />
      PrepMate
    </Link>
  );
}
