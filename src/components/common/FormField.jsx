import { useId } from "react";
import { Label } from "@/components/ui/label";

/**
 * A label, one control and its error. `children` is a function that receives the
 * props that connect the control to its label and error.
 */
export function FormField({ label, error, hint, className, children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2 block">
        {label}
      </Label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        ...(message ? { "aria-describedby": messageId } : {}),
      })}
      {message && (
        <p
          id={messageId}
          className={`mt-1.5 text-sm ${error ? "font-medium text-destructive" : "text-muted-foreground"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
