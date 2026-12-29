import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { FormField } from "@/components/common/FormField";
import { SelectField } from "@/components/common/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { categoryLabel, DIFFICULTIES, TEST_CATEGORIES } from "@/data/constants";
import { useAdminAction } from "@/hooks/useApi";
import { testSchema } from "@/lib/validation";
import { adminService } from "@/services/adminService";

function QuestionPicker({ questions, value, onChange, error }) {
  return (
    <fieldset aria-describedby={error ? "question-picker-error" : undefined}>
      <legend className="mb-2 text-sm font-medium">Questions ({value.length} chosen)</legend>
      <div className="max-h-60 divide-y overflow-y-auto rounded-lg border">
        {questions.map((question) => (
          <label
            key={question.id}
            className="flex cursor-pointer items-start gap-3 px-3 py-3 text-sm hover:bg-muted"
          >
            <Checkbox
              className="mt-0.5"
              checked={value.includes(question.id)}
              onCheckedChange={(checked) =>
                onChange(
                  checked === true
                    ? [...value, question.id]
                    : value.filter((id) => id !== question.id),
                )
              }
            />
            <span className="min-w-0">
              <span className="line-clamp-2">{question.text}</span>
              <span className="text-muted-foreground">{categoryLabel(question.category)}</span>
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id="question-picker-error" className="mt-1.5 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function TestFormDialog({ test, questions, onClose }) {
  const isNew = !test.id;
  const save = useAdminAction(adminService.saveTest, isNew ? "Mock test added" : "Mock test saved");
  const form = useForm({
    resolver: zodResolver(testSchema),
    defaultValues: {
      title: test.title ?? "",
      category: test.category ?? "",
      difficulty: test.difficulty ?? "",
      durationMinutes: test.durationMinutes ? String(test.durationMinutes) : "",
      description: test.description ?? "",
      questionIds: test.questionIds ?? [],
    },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) =>
    save.mutate(
      { ...test, ...values, durationMinutes: Number(values.durationMinutes) },
      { onSuccess: onClose },
    ),
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isNew ? "Add a mock test" : "Edit mock test"}</DialogTitle>
          <DialogDescription>Questions appear in the order you choose them.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-5">
          <FormField label="Title" error={errors.title?.message}>
            {(aria) => <Input {...aria} {...form.register("title")} />}
          </FormField>
          <div className="grid items-start gap-4 sm:grid-cols-3">
            <SelectField
              control={form.control}
              name="category"
              label="Category"
              placeholder="Choose"
              options={TEST_CATEGORIES}
              error={errors.category?.message}
            />
            <SelectField
              control={form.control}
              name="difficulty"
              label="Difficulty"
              placeholder="Choose"
              options={DIFFICULTIES}
              error={errors.difficulty?.message}
            />
            <FormField label="Time in minutes" error={errors.durationMinutes?.message}>
              {(aria) => (
                <Input {...aria} inputMode="numeric" {...form.register("durationMinutes")} />
              )}
            </FormField>
          </div>
          <FormField label="Description" error={errors.description?.message}>
            {(aria) => <Textarea {...aria} rows={2} {...form.register("description")} />}
          </FormField>
          <Controller
            control={form.control}
            name="questionIds"
            render={({ field }) => (
              <QuestionPicker
                questions={questions}
                value={field.value}
                onChange={field.onChange}
                error={errors.questionIds?.message}
              />
            )}
          />
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : isNew ? "Add mock test" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
