import { FlaskConical } from "lucide-react";
import { isBackendConnected } from "@/services/config";

/** Tells visitors that they are looking at built-in examples. Hidden once a backend is connected. */
export function SampleDataNote() {
  if (isBackendConnected) return null;
  return (
    <p className="flex items-start gap-2 border-b bg-secondary px-4 py-2.5 text-sm text-secondary-foreground sm:px-6 lg:px-8">
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        <strong className="font-semibold">Sample data.</strong> Practice content is built in, and
        your progress is saved only in this browser.
      </span>
    </p>
  );
}
