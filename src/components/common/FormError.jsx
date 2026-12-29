import { CircleAlert } from "lucide-react";

/** An error for a whole form, such as a failed login. */
export function FormError({ title, children }) {
  return (
    <div role="alert" className="flex gap-3 rounded-lg bg-destructive-soft p-4 text-sm">
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      <div>
        <p className="font-semibold text-destructive">{title}</p>
        {children && <div className="mt-1">{children}</div>}
      </div>
    </div>
  );
}
