import { useState } from "react";
import { FormField } from "@/components/common/FormField";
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
import { useSession } from "@/context/SessionContext";
import { DEGREES } from "@/data/constants";
import { useUpdateProfile } from "@/hooks/useApi";

export function ProfileEditDialog({ user, open, onOpenChange }) {
  const { updateUser } = useSession();
  const updateProfile = useUpdateProfile();
  const [form, setForm] = useState({
    fullName: user.fullName ?? "",
    college: user.college ?? "",
    degree: user.degree ?? "",
    department: user.department ?? "",
    graduationYear: user.graduationYear ? String(user.graduationYear) : "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile.mutate(
      {
        fullName: form.fullName,
        college: form.college,
        degree: form.degree,
        department: form.department,
        ...(form.graduationYear ? { graduationYear: Number(form.graduationYear) } : {}),
      },
      {
        onSuccess: (updated) => {
          updateUser(updated);
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Keep your academic details up to date.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Full name">
            {(aria) => (
              <Input
                {...aria}
                required
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              />
            )}
          </FormField>
          <FormField label="College name">
            {(aria) => (
              <Input
                {...aria}
                required
                value={form.college}
                onChange={(e) => setForm((f) => ({ ...f, college: e.target.value }))}
              />
            )}
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Degree">
              {(aria) => (
                <select
                  {...aria}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.degree}
                  onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))}
                >
                  <option value="">Choose a degree</option>
                  {DEGREES.map((degree) => (
                    <option key={degree} value={degree}>
                      {degree}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField label="Graduation year">
              {(aria) => (
                <Input
                  {...aria}
                  type="number"
                  min={1990}
                  max={2100}
                  value={form.graduationYear}
                  onChange={(e) => setForm((f) => ({ ...f, graduationYear: e.target.value }))}
                />
              )}
            </FormField>
          </div>
          <FormField label="Department (optional)">
            {(aria) => (
              <Input
                {...aria}
                placeholder="Computer Science and Engineering"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              />
            )}
          </FormField>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
