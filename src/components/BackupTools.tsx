import { useRef, useState } from "react";
import { Download, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadBackup, parseBackup, restoreBackup } from "@/lib/backup";

export function BackupTools({ ready }: { ready: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={!ready || busy}
        onClick={() => {
          void downloadBackup().catch(() =>
            toast.error("Couldn't download your backup. Please try again."),
          );
        }}
      >
        <Download /> Export backup
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={!ready || busy}
        onClick={() => input.current?.click()}
      >
        {busy ? <Loader2 className="animate-spin" /> : <Upload />} Restore backup
      </Button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="Choose BrainFigure backup"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            const backup = parseBackup(await file.text());
            if (
              !confirm(
                `Restore ${backup.decks.length} deck${backup.decks.length === 1 ? "" : "s"} and study progress? Matching decks will be replaced with the backup version. Other decks stay unchanged. Study days will be combined.`,
              )
            )
              return;
            restoreBackup(backup);
            toast.success(
              `Backup restored: ${backup.decks.length} deck${backup.decks.length === 1 ? "" : "s"}.`,
            );
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Couldn't restore this backup.");
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
