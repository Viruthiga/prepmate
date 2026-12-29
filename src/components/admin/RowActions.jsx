import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";

export function EditButton({ name, onClick }) {
  return (
    <Button variant="ghost" size="icon" aria-label={`Edit ${name}`} onClick={onClick}>
      <Pencil />
    </Button>
  );
}

export function DeleteButton({ name, warning, onConfirm }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="text-destructive hover:text-destructive"
        aria-label={`Delete ${name}`}
        onClick={() => setOpen(true)}
      >
        <Trash2 />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Delete “${name}”?`}
        description={warning}
        confirmLabel="Delete"
        destructive
        onConfirm={onConfirm}
      />
    </>
  );
}
