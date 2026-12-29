import { cn } from "@/lib/utils";

/** A row of filter buttons that scrolls sideways on phones. `items` is [{ id, label, icon }]. */
export function PillTabs({ label, items, value, onChange, className }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0", className)}
    >
      <div className="flex w-max gap-2 py-1">
        {items.map(({ id, label: text, icon: Icon }) => {
          const active = (value ?? "") === (id ?? "");
          return (
            <button
              key={id ?? "all"}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(id)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:border-input hover:text-foreground",
              )}
            >
              {Icon && <Icon className="size-4" aria-hidden="true" />}
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
