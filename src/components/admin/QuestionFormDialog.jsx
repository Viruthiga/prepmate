import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/common/FormField";
import { SelectField } from "@/components/common/SelectField";
import { Button } from "@/components/ui/button";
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
import { ALL_CATEGORIES, DIFFICULTIES } from "@/data/constants";
import { useAdminAction } from "@/hooks/useApi";
import { questionSchema } from "@/lib/validation";
import { adminService } from "@/services/adminService";

const letters = ["A", "B", "C", "D"];

export function QuestionFormDialog({ question, onClose }) {
  const isNew = !question.id;
  const save = useAdminAction(
    adminService.saveQuestion,
    isNew ? "Question added" : "Question saved",
  );
  const form = useForm({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      text: question.text ?? "",
      category: question.category ?? "",
      topic: question.topic ?? "",
      difficulty: question.difficulty ?? "",
      options: letters.map((_, index) => ({ value: question.options?.[index] ?? "" })),
      answer: question.answer === undefined ? "" : String(question.answer),
      explanation: question.explanation ?? "",
    },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) =>
    save.mutate(
      {
        // Keeps details this form does not edit, such as a table or company tags.
        ...question,
        ...values,
        options: values.options.map((option) => option.value),
        answer: Number(values.answer),
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isNew ? "Add a question" : "Edit question"}</DialogTitle>
          <DialogDescription>Students see the explanation after they answer.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-5">
          <FormField label="Question" error={errors.text?.message}>
            {(aria) => <Textarea {...aria} rows={3} {...form.register("text")} />}
          </FormField>
          <div className="grid items-start gap-4 sm:grid-cols-3">
            <SelectField
              control={form.control}
              name="category"
              label="Category"
              placeholder="Choose"
              options={ALL_CATEGORIES}
              error={errors.category?.message}
            />
            <FormField label="Topic" error={errors.topic?.message}>
              {(aria) => <Input {...aria} {...form.register("topic")} />}
            </FormField>
            <SelectField
              control={form.control}
              name="difficulty"
              label="Difficulty"
              placeholder="Choose"
              options={DIFFICULTIES}
              error={errors.difficulty?.message}
            />
          </div>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            {letters.map((letter, index) => (
              <FormField
                key={letter}
                label={`Option ${letter}`}
                error={errors.options?.[index]?.value?.message}
              >
                {(aria) => <Input {...aria} {...form.register(`options.${index}.value`)} />}
              </FormField>
            ))}
          </div>
          <SelectField
            control={form.control}
            name="answer"
            label="Correct option"
            placeholder="Choose the correct option"
            options={letters.map((letter, index) => ({
              id: String(index),
              label: `Option ${letter}`,
            }))}
            error={errors.answer?.message}
          />
          <FormField label="Explanation" error={errors.explanation?.message}>
            {(aria) => <Textarea {...aria} rows={3} {...form.register("explanation")} />}
          </FormField>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : isNew ? "Add question" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
