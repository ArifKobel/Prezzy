import { Button } from "@Prezzy/ui/components/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@Prezzy/ui/components/dialog";

import { useClearAllResponses } from "@/lib/api/interact";

export function ClearResponsesDialog({
  presentationId,
  open,
  onOpenChange,
}: {
  presentationId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const clearAllResponses = useClearAllResponses();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Clear audience responses?</DialogTitle>
          <DialogDescription>Every vote, word and quiz score in this presentation is deleted. This cannot be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { clearAllResponses({ presentationId }); onOpenChange(false); }}>Clear responses</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
