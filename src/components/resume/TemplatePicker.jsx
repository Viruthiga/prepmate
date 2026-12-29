import { RESUME_TEMPLATES } from "@/data/resume";
import { cn } from "@/lib/utils";

function Thumbnail({ id }) {
  const line = "h-1 rounded-full bg-input";
  if (id === "sidebar") {
    return (
      <div className="grid h-16 w-12 shrink-0 grid-cols-[1fr_2fr] overflow-hidden rounded border bg-card">
        <div className="bg-navy" />
        <div className="space-y-1.5 p-1.5">
          <div className="h-1.5 rounded-full bg-navy" />
          <div className={line} />
          <div className={line} />
          <div className={line} />
        </div>
      </div>
    );
  }
  const centered = id === "classic";
  return (
    <div className="h-16 w-12 shrink-0 space-y-1.5 rounded border bg-card p-1.5">
      <div
        className={cn(
          "h-1.5 w-2/3 rounded-full",
          centered ? "mx-auto bg-foreground" : "bg-primary",
        )}
      />
      <div className={line} />
      <div
        className={cn("h-1 w-1/2 rounded-full", centered ? "mx-auto bg-foreground" : "bg-primary")}
      />
      <div className={line} />
      <div className={line} />
    </div>
  );
}

export function TemplatePicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-lg font-semibold">Template</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {RESUME_TEMPLATES.map((template) => (
          <label
            key={template.id}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              value === template.id ? "border-primary bg-secondary" : "hover:border-input",
            )}
          >
            <input
              type="radio"
              name="resume-template"
              className="sr-only"
              checked={value === template.id}
              onChange={() => onChange(template.id)}
            />
            <Thumbnail id={template.id} />
            <span>
              <span className="block font-semibold">{template.label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {template.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
