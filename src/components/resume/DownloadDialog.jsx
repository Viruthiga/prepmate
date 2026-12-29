import { Download, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RESUME_TEMPLATES } from "@/data/resume";
import { labelFor } from "@/data/constants";
import { deliverFile } from "@/lib/downloadFile";
import { resumeFileName } from "@/lib/resumeDocument";
import { createResumePdf, unsupportedCharacters } from "@/lib/resumePdf";

/** Prepares the PDF as it opens, so the download starts the moment the button is pressed. */
export function DownloadDialog({ resume, onClose }) {
  const [file, setFile] = useState({ status: "loading" });
  const fileName = resumeFileName(resume.personal.fullName);
  const missing = unsupportedCharacters(resume);
  const needsPrint = missing.length > 0;

  useEffect(() => {
    let active = true;
    createResumePdf(resume).then(
      (blob) => active && setFile({ status: "ready", blob }),
      () => active && setFile({ status: "failed" }),
    );
    return () => {
      active = false;
    };
  }, [resume]);

  const print = () => {
    onClose();
    // The dialog must be gone before the browser takes its picture of the page.
    setTimeout(() => window.print(), 300);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Download your resume</DialogTitle>
          <DialogDescription>
            {labelFor(RESUME_TEMPLATES, resume.template)} template, A4 size. The text stays
            selectable, so hiring software can read it.
          </DialogDescription>
        </DialogHeader>
        <p className="truncate rounded-lg bg-muted px-4 py-3 font-medium">{fileName}</p>
        {needsPrint && (
          <p role="alert" className="rounded-lg bg-warning-soft p-4 text-sm">
            The direct download can't include these characters: {missing.slice(0, 8).join(" ")}. Use
            Print and choose “Save as PDF” to keep them.
          </p>
        )}
        {file.status === "failed" && (
          <p role="alert" className="rounded-lg bg-destructive-soft p-4 text-sm text-destructive">
            The PDF could not be made. Use Print and choose “Save as PDF”.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            size="lg"
            className="flex-1"
            disabled={file.status !== "ready" || needsPrint}
            onClick={() => deliverFile(file.blob, fileName)}
          >
            <Download aria-hidden="true" />
            {file.status === "loading" ? "Preparing…" : "Download PDF"}
          </Button>
          <Button size="lg" variant="outline" onClick={print}>
            <Printer aria-hidden="true" />
            Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
