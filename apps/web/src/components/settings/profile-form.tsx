import { Button } from "@Prezzy/ui/components/button";
import { PanelRow } from "@Prezzy/ui/components/card";
import { Input } from "@Prezzy/ui/components/input";
import { useState } from "react";
import { toast } from "sonner";
import { useUpdateProfile } from "@/lib/api/auth";

export function ProfileNameRow({ name }: { name: string }) {
  const updateProfile = useUpdateProfile();
  const [draftName, setDraftName] = useState(name);
  const [saving, setSaving] = useState(false);
  const changed = draftName.trim() !== name && draftName.trim().length > 0;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!changed) return;
    setSaving(true);
    try {
      await updateProfile({ name: draftName.trim() });
      toast.success("Name updated");
    } catch {
      toast.error("Could not update name");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PanelRow label="Name" hint="Shown to collaborators and your audience">
        <form onSubmit={handleSave} className="flex items-center gap-2">
          <Input
            size="sm"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            className="w-56"
            aria-label="Name"
          />
          {changed && (
            <Button type="submit" size="sm" loading={saving}>
              Save
            </Button>
          )}
        </form>
    </PanelRow>
  );
}
