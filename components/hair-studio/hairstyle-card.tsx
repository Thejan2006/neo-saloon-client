"use client";

import { Check, Scissors } from "lucide-react";
import { cn } from "cn";
import type { Hairstyle } from "@/components/hair-studio/types";

type HairstyleCardProps = {
  hairstyle: Hairstyle;
  selected: boolean;
  onSelect: (id: string) => void;
};

export function HairstyleCard({
  hairstyle,
  selected,
  onSelect,
}: HairstyleCardProps) {
  return (
    <button
      type="button"
      className={cn(
        "group relative grid min-h-28 grid-cols-[88px_1fr] overflow-hidden rounded-2xl border text-left transition",
        selected
          ? "border-primary bg-primary/[0.04] shadow-sm"
          : "border-border bg-background hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm",
      )}
      aria-pressed={selected}
      onClick={() => onSelect(hairstyle.id)}
    >
      <span
        className={cn(
          "grid min-h-28 place-items-center bg-gradient-to-br",
          hairstyle.thumbnail,
        )}
        aria-hidden="true"
      >
        <Scissors className="size-7 text-white/80 transition group-hover:scale-105" />
      </span>
      <span className="grid content-center gap-1 px-4 py-3">
        <span className="font-medium tracking-tight">{hairstyle.name}</span>
        <span className="text-xs leading-5 text-muted-foreground">
          {hairstyle.description}
        </span>
      </span>
      {selected ? (
        <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3.5" aria-hidden="true" />
        </span>
      ) : null}
    </button>
  );
}
