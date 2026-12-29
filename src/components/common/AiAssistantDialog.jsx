import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/context/SessionContext";

/**
 * Reusable Gemini AI assistant modal that strictly matches PrepMate's existing design system.
 */
export function AiAssistantDialog({
  open,
  onOpenChange,
  title,
  description,
  promptLabel,
  promptPlaceholder,
  initialPrompt = "",
  allowPrompt = true,
  actionLabel = "Ask AI assistant",
  onSubmit,
}) {
  const { user } = useSession();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setError("");
    setLoading(true);
    try {
      const response = await onSubmit(prompt.trim());
      setReply(response?.reply ?? "");
    } catch (err) {
      setError(err?.message ?? "Could not reach the AI assistant. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setError("");
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" aria-hidden="true" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {!user ? (
          <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
            Log in with your PrepMate student account to use the AI Career Assistant.
          </p>
        ) : (
          <div className="space-y-4">
            {allowPrompt && (
              <div className="space-y-2">
                {promptLabel && <label className="text-sm font-medium">{promptLabel}</label>}
                <Textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={promptPlaceholder}
                />
              </div>
            )}

            <Button onClick={run} disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {loading ? "Thinking…" : actionLabel}
            </Button>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive-soft p-3 text-sm font-medium text-destructive"
              >
                {error}
              </p>
            )}

            {reply && (
              <div className="whitespace-pre-line rounded-lg border bg-secondary/50 p-4 text-sm leading-relaxed text-foreground">
                {reply}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
