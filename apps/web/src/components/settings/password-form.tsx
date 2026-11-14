import { Button } from "@Prezzy/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@Prezzy/ui/components/dialog";
import { Field, FieldLabel } from "@Prezzy/ui/components/field";
import { Input } from "@Prezzy/ui/components/input";
import { useState } from "react";
import { toast } from "sonner";
import { useChangePassword } from "@/lib/api/auth";

export function ChangePasswordDialog() {
  const changePassword = useChangePassword();
  const [open, setOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [saving, setSaving] = useState(false);

  function reset() {
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPw.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (newPw !== confirmPw) {
      toast.error("Passwords don't match");
      return;
    }
    setSaving(true);
    try {
      await changePassword({ currentPassword: currentPw, newPassword: newPw });
      toast.success("Password updated");
      reset();
      setOpen(false);
    } catch {
      toast.error("Could not update password. Check your current password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={<Button variant="secondary" size="sm" />}>Change</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>Use at least 8 characters.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <Field>
              <FieldLabel>Current password</FieldLabel>
              <Input type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} autoFocus />
            </Field>
            <Field>
              <FieldLabel>New password</FieldLabel>
              <Input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>Confirm new password</FieldLabel>
              <Input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit" loading={saving} disabled={!currentPw || !newPw || !confirmPw}>
              Update password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
