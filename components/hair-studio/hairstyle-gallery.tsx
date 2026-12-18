"use client";

import { Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HairstyleCard } from "@/components/hair-studio/hairstyle-card";
import { mockHairstyles } from "@/components/hair-studio/mock-hairstyles";

type HairstyleGalleryProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

export function HairstyleGallery({
  selectedId,
  onSelect,
}: HairstyleGalleryProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
            <Sparkles aria-hidden="true" className="size-5" />
          </span>
          <div>
            <CardTitle>Choose a hairstyle</CardTitle>
            <CardDescription>
              Select one of the ten mock styles for your preview.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {mockHairstyles.map((hairstyle) => (
            <HairstyleCard
              key={hairstyle.id}
              hairstyle={hairstyle}
              selected={selectedId === hairstyle.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
