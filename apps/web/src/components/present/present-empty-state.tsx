export function PresentEmptyState({ message, onExit }: { message: string; onExit: () => void }) {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-4 bg-black">
      <p className="text-sm text-white/55">{message}</p>
      <button
        type="button"
        onClick={onExit}
        className="h-9 rounded-lg border border-white/10 px-3.5 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        Back to editor
      </button>
    </div>
  );
}
