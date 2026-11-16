import { Spinner } from "@Prezzy/ui/components/spinner";

export function PresentLoading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black text-white/50">
      <Spinner />
    </div>
  );
}
