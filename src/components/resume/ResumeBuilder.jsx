import { Download, FileCheck, Sparkles, Trash2, WandSparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AiAssistantDialog } from "@/components/common/AiAssistantDialog";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { emptyResume, exampleResume } from "@/data/resume";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { validateResume } from "@/lib/validation";
import { aiService } from "@/services/aiService";
import { isBackendConnected } from "@/services/config";
import { resumeService } from "@/services/resumeService";
import { DownloadDialog } from "./DownloadDialog";
import { ResumeForm } from "./ResumeForm";
import { ResumeSheet } from "./ResumeSheet";
import { TemplatePicker } from "./TemplatePicker";

/** Saves changes a moment after typing stops. Returns "idle", "saving", "saved" or "failed". */
function useAutosave(resume) {
  const [status, setStatus] = useState("idle");
  const settled = useDebouncedValue(resume, 700);
  const lastSaved = useRef(resume);

  useEffect(() => {
    if (settled === lastSaved.current) return;
    lastSaved.current = settled;
    setStatus("saving");
    resumeService.saveResume(settled).then(
      () => setStatus("saved"),
      () => setStatus("failed"),
    );
  }, [settled]);

  return status;
}

const saveMessages = {
  idle: "Your changes are saved as you type.",
  saving: "Saving…",
  saved: "All changes saved.",
  failed: "Your last change wasn't saved. Keep typing to try again.",
};

export function ResumeBuilder({ initial }) {
  const [resume, setResume] = useState(() => ({ ...emptyResume(), ...initial }));
  const [errors, setErrors] = useState({});
  const [openSections, setOpenSections] = useState(["personal"]);
  const [dialog, setDialog] = useState(null);
  const saveStatus = useAutosave(resume);
  const isEmpty =
    JSON.stringify({ ...resume, template: "" }) ===
    JSON.stringify({ ...emptyResume(), template: "" });

  const change = (next) => {
    setResume(next);
    // Errors shown after a failed download go away as they are fixed.
    if (Object.keys(errors).length > 0) setErrors(validateResume(next));
  };

  const loadExample = () => {
    change({ ...exampleResume, template: resume.template });
    toast.success("Example loaded. Replace it with your own details.");
  };

  const openDownload = () => {
    const found = validateResume(resume);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setOpenSections((open) => [...new Set([...open, "personal"])]);
      toast.error("Add your name, email and phone number first.");
      return;
    }
    setDialog("download");
  };

  return (
    <>
      <PageHeader
        title="Resume builder"
        description="Fill in the sections you need. Empty sections stay off the page."
      >
        <Button variant="outline" onClick={() => (isEmpty ? loadExample() : setDialog("example"))}>
          <WandSparkles aria-hidden="true" />
          Load example
        </Button>
        {isBackendConnected && (
          <Button variant="outline" onClick={() => setDialog("ai")}>
            <Sparkles aria-hidden="true" />
            AI review
          </Button>
        )}
        <Button onClick={openDownload}>
          <Download aria-hidden="true" />
          Download PDF
        </Button>
      </PageHeader>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <TemplatePicker
            value={resume.template}
            onChange={(template) => change({ ...resume, template })}
          />
          <ResumeForm
            resume={resume}
            errors={errors}
            onChange={change}
            openSections={openSections}
            onOpenSections={setOpenSections}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              role="status"
              className={`flex items-center gap-2 text-sm ${saveStatus === "failed" ? "text-destructive" : "text-muted-foreground"}`}
            >
              <FileCheck className="size-4" aria-hidden="true" />
              {saveMessages[saveStatus]}
            </p>
            {!isEmpty && (
              <Button variant="ghost" onClick={() => setDialog("clear")}>
                <Trash2 aria-hidden="true" />
                Clear everything
              </Button>
            )}
          </div>
        </div>
        <section aria-label="Live preview" className="xl:sticky xl:top-20">
          <h2 className="mb-3 text-lg font-semibold">Live preview</h2>
          <div className="rounded-lg shadow-card">
            <ResumeSheet resume={resume} />
          </div>
        </section>
      </div>

      {dialog === "download" && <DownloadDialog resume={resume} onClose={() => setDialog(null)} />}
      {dialog === "ai" && (
        <AiAssistantDialog
          open
          onOpenChange={() => setDialog(null)}
          title="AI resume analysis"
          description="Feedback based strictly on your actual resume details—never invented qualifications."
          promptLabel="Target job role"
          promptPlaceholder="e.g., Graduate Software Engineer, Data Analyst"
          initialPrompt="Graduate Software Engineer"
          actionLabel="Analyze my resume"
          onSubmit={(targetRole) =>
            aiService.reviewResume({ resume, targetRole: targetRole || "Graduate Software Engineer" })
          }
        />
      )}
      <ConfirmDialog
        open={dialog === "example"}
        onOpenChange={() => setDialog(null)}
        title="Replace your details with the example?"
        description="Everything you have typed will be replaced. This can't be undone."
        confirmLabel="Load example"
        destructive
        onConfirm={loadExample}
      />
      <ConfirmDialog
        open={dialog === "clear"}
        onOpenChange={() => setDialog(null)}
        title="Clear the whole resume?"
        description="Everything you have typed will be removed. This can't be undone."
        confirmLabel="Clear everything"
        destructive
        onConfirm={() => change({ ...emptyResume(), template: resume.template })}
      />
    </>
  );
}
