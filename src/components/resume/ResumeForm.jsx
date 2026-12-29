import { Plus, Trash2 } from "lucide-react";
import { FormField } from "@/components/common/FormField";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { emptyEntry, LIST_SECTIONS, PERSONAL_FIELDS } from "@/data/resume";

function FieldGrid({ fields, values, errors = {}, onChange }) {
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      {fields.map(({ name, label, multiline, wide, ...input }) => (
        <FormField
          key={name}
          label={label}
          error={errors[name]}
          className={wide ? "sm:col-span-2" : ""}
        >
          {(aria) => {
            const shared = {
              ...aria,
              value: values[name],
              onChange: (event) => onChange({ ...values, [name]: event.target.value }),
            };
            return multiline ? <Textarea {...shared} rows={4} /> : <Input {...shared} {...input} />;
          }}
        </FormField>
      ))}
    </div>
  );
}

function ListSection({ section, entries, onChange }) {
  return (
    <div className="space-y-4">
      {entries.map((entry, index) => (
        <div key={index} className="rounded-lg bg-muted p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold first-letter:uppercase">
              {section.singular} {index + 1}
            </p>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${section.singular} ${index + 1}`}
              onClick={() => onChange(entries.filter((_, position) => position !== index))}
            >
              <Trash2 />
            </Button>
          </div>
          <FieldGrid
            fields={section.fields}
            values={entry}
            onChange={(next) =>
              onChange(entries.map((item, position) => (position === index ? next : item)))
            }
          />
        </div>
      ))}
      <Button variant="outline" onClick={() => onChange([...entries, emptyEntry(section)])}>
        <Plus aria-hidden="true" />
        Add {section.singular}
      </Button>
    </div>
  );
}

function FormSection({ id, title, count, children }) {
  return (
    <AccordionItem value={id} className="rounded-xl border bg-card px-5 shadow-card">
      <AccordionTrigger className="font-display text-lg font-semibold hover:no-underline">
        <span className="flex flex-1 items-center justify-between pr-3">
          {title}
          {count > 0 && (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-sans text-xs text-secondary-foreground">
              {count}
            </span>
          )}
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-0.5 pb-5 pt-1">{children}</AccordionContent>
    </AccordionItem>
  );
}

export function ResumeForm({ resume, errors, onChange, openSections, onOpenSections }) {
  return (
    <Accordion
      type="multiple"
      value={openSections}
      onValueChange={onOpenSections}
      className="space-y-3"
    >
      <FormSection id="personal" title="Personal information">
        <FieldGrid
          fields={PERSONAL_FIELDS}
          values={resume.personal}
          errors={errors}
          onChange={(personal) => onChange({ ...resume, personal })}
        />
      </FormSection>
      {LIST_SECTIONS.map((section) => (
        <FormSection
          key={section.key}
          id={section.key}
          title={section.title}
          count={resume[section.key].length}
        >
          <ListSection
            section={section}
            entries={resume[section.key]}
            onChange={(entries) => onChange({ ...resume, [section.key]: entries })}
          />
        </FormSection>
      ))}
    </Accordion>
  );
}
