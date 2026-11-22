import { Trash2 } from "lucide-react";
import { useState } from "react";

import { useClearAllResponses } from "@/lib/api/interact";

export function ClearResponsesButton({ presentationId }: { presentationId: string }) {
  const clearAll = useClearAllResponses();
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={() => { clearAll({ presentationId }); setConfirming(false); }}
          className="h-6 rounded-md bg-danger px-2 text-2xs font-medium text-white transition-colors hover:bg-danger/90"
        >
          Confirm
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="h-6 rounded-md px-2 text-2xs font-medium text-fg-subtle transition-colors hover:bg-tint hover:text-fg"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex items-center gap-1 text-2xs text-fg-muted transition-colors hover:text-danger-fg"
      title="Clear all audience responses"
    >
      <Trash2 className="size-3" />
      Clear responses
    </button>
  );
}
