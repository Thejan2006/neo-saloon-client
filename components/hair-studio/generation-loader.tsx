import { LoaderCircle, Sparkles } from "lucide-react";

export function GenerationLoader() {
  return (
    <div
      className="grid min-h-72 place-items-center rounded-2xl border bg-muted/30 px-6 text-center"
      role="status"
    >
      <div>
        <span className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <Sparkles aria-hidden="true" className="size-6" />
          <LoaderCircle
            aria-hidden="true"
            className="absolute -inset-2 size-20 animate-spin text-primary/30"
          />
        </span>
        <p className="mt-5 font-medium">Creating your preview</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Matching the selected hairstyle to your photo…
        </p>
      </div>
    </div>
  );
}
