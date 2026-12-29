import { cn } from "@/lib/utils";

/** A neutral initial, not the company's own logo. */
export function CompanyMark({ name, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy font-display text-lg font-bold text-navy-foreground",
        className,
      )}
    >
      {name[0]}
    </span>
  );
}
