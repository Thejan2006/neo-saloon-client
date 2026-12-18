"use client";

import { useEffect, useState } from "react";
import { ImageIcon, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Hairstyle } from "@/components/hair-studio/types";

type BeforeAfterComparisonProps = {
  file: File | null;
  hairstyle: Hairstyle | null;
  generated: boolean;
};

export function BeforeAfterComparison({
  file,
  hairstyle,
  generated,
}: BeforeAfterComparisonProps) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Preview</CardTitle>
            <CardDescription>
              Compare your original photo with the mock hairstyle preview.
            </CardDescription>
          </div>
          {generated ? (
            <Badge variant="secondary">
              <Sparkles aria-hidden="true" />
              Mock preview
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        {previewUrl ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                BEFORE
              </p>
              <div className="overflow-hidden rounded-2xl border bg-muted">
                <img
                  src={previewUrl}
                  alt="Original uploaded photo"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                AFTER
              </p>
              <div className="relative overflow-hidden rounded-2xl border bg-muted">
                {generated ? (
                  <>
                    <img
                      src={previewUrl}
                      alt={`Mock ${hairstyle?.name ?? "hairstyle"} preview`}
                      className="aspect-[4/5] w-full object-cover saturate-[0.88] contrast-[1.08]"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-xl bg-background/90 px-3 py-2 text-center shadow-sm backdrop-blur">
                      <p className="text-xs font-medium">{hairstyle?.name}</p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        Mock visual treatment
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="grid aspect-[4/5] place-items-center px-6 text-center">
                    <div>
                      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-background shadow-sm">
                        <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground" />
                      </span>
                      <p className="mt-3 text-sm font-medium">Result preview</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Upload a photo and select a style to generate a mock preview.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid min-h-72 place-items-center rounded-2xl border border-dashed bg-muted/30 px-6 text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-background shadow-sm">
                <ImageIcon aria-hidden="true" className="size-6 text-muted-foreground" />
              </span>
              <p className="mt-4 text-sm font-medium">Your preview will appear here</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Add a photo to begin.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
