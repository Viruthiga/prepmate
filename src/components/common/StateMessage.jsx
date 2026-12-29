import { cn } from "@/lib/utils";

/** The shared look of empty, error and locked states. */
export function StateMessage({ icon: Icon, title, description, children, tone = "default", role }) {
  return (
    <div
      role={role}
      className="flex flex-col items-center rounded-xl border bg-card px-6 py-14 text-center shadow-card"
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-full",
          tone === "error"
            ? "bg-destructive-soft text-destructive"
            : "bg-secondary text-secondary-foreground",
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      {description && (
        <p className="mt-1.5 max-w-md text-pretty text-sm text-muted-foreground">{description}</p>
      )}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
