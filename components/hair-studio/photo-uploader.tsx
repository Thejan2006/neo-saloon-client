"use client";

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PhotoUploaderProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
};

const supportedExtensions = /\.(jpg|jpeg|png|webp)$/i;
const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function PhotoUploader({
  file,
  onFileChange,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function acceptFile(nextFile: File) {
    const hasSupportedExtension = supportedExtensions.test(nextFile.name);
    const hasSupportedMimeType =
      nextFile.type === "" || supportedMimeTypes.has(nextFile.type);

    if (!hasSupportedExtension || !hasSupportedMimeType) {
      setError("Please upload a JPG, JPEG, PNG, or WebP image.");
      return;
    }

    setError("");
    onFileChange(nextFile);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const droppedFile = event.dataTransfer.files.item(0);
    if (droppedFile) acceptFile(droppedFile);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
            <ImagePlus aria-hidden="true" className="size-5" />
          </span>
          <div>
            <CardTitle>Upload your photo</CardTitle>
            <CardDescription>
              Use a clear, front-facing photo for the best preview.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <input
          ref={inputRef}
          className="sr-only"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const nextFile = event.target.files?.item(0);
            if (nextFile) acceptFile(nextFile);
            event.target.value = "";
          }}
        />

        {previewUrl ? (
          <div className="relative overflow-hidden rounded-2xl border bg-muted">
            <img
              src={previewUrl}
              alt="Uploaded hairstyle photo preview"
              className="aspect-[4/3] w-full object-cover"
            />
            <button
              type="button"
              className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur hover:bg-background"
              aria-label="Remove uploaded photo"
              onClick={() => {
                setError("");
                onFileChange(null);
              }}
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            className={cn(
              "grid min-h-64 cursor-pointer place-items-center rounded-2xl border border-dashed px-6 py-10 text-center transition outline-none",
              dragActive
                ? "border-primary bg-primary/[0.05]"
                : "border-border bg-muted/30 hover:border-foreground/25 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50",
            )}
            onClick={() => inputRef.current?.click()}
            onKeyDown={handleKeyDown}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <div className="grid justify-items-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-background shadow-sm">
                <UploadCloud aria-hidden="true" className="size-6" />
              </span>
              <p className="mt-5 text-sm font-medium">
                Drag and drop your photo here
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                or click to browse · JPG, JPEG, PNG, WebP
              </p>
            </div>
          </div>
        )}

        {error ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
