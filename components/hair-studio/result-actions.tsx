import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ResultActionsProps = {
  onDownload: () => void;
  onStartOver: () => void;
};

export function ResultActions({
  onDownload,
  onStartOver,
}: ResultActionsProps) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Button type="button" onClick={onDownload}>
        <Download aria-hidden="true" />
        Download photo
      </Button>
      <Button type="button" variant="outline" onClick={onStartOver}>
        <RotateCcw aria-hidden="true" />
        Start over
      </Button>
    </div>
  );
}
