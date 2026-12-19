"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Scissors, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BeforeAfterComparison } from "@/components/hair-studio/before-after-comparison";
import { GenerationLoader } from "@/components/hair-studio/generation-loader";
import { HairstyleGallery } from "@/components/hair-studio/hairstyle-gallery";
import { mockHairstyles } from "@/components/hair-studio/mock-hairstyles";
import { PhotoUploader } from "@/components/hair-studio/photo-uploader";
import { ResultActions } from "@/components/hair-studio/result-actions";

export function HairStudio() {
  const router = useRouter();
  const generationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [authStatus, setAuthStatus] = useState<"loading" | "authorized" | "error">("loading");
  const [authError, setAuthError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const selectedHairstyle =
    mockHairstyles.find((hairstyle) => hairstyle.id === selectedId) ?? null;

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/dashboard", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          router.replace("/");
          return;
        }
        if (!response.ok) {
          throw new Error("Could not verify your Neo Saloon account.");
        }
        setAuthStatus("authorized");
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setAuthError(
          error instanceof Error
            ? error.message
            : "Could not verify your Neo Saloon account.",
        );
        setAuthStatus("error");
      });

    return () => controller.abort();
  }, [router]);

  useEffect(() => {
    if (generationTimer.current) {
      clearTimeout(generationTimer.current);
      generationTimer.current = null;
    }
    setIsGenerating(false);
    setHasGenerated(false);
  }, [file, selectedId]);

  useEffect(() => {
    return () => {
      if (generationTimer.current) clearTimeout(generationTimer.current);
    };
  }, []);

  function handleGenerate() {
    if (!file || !selectedHairstyle || isGenerating) return;

    if (generationTimer.current) clearTimeout(generationTimer.current);
    setIsGenerating(true);
    setHasGenerated(false);
    generationTimer.current = setTimeout(() => {
      setIsGenerating(false);
      setHasGenerated(true);
      generationTimer.current = null;
    }, 1800);
  }

  function handleDownload() {
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    const name = selectedHairstyle?.name.toLowerCase().replace(/\s+/g, "-") ?? "preview";
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    link.href = objectUrl;
    link.download = `neo-saloon-${name}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  function handleStartOver() {
    if (generationTimer.current) {
      clearTimeout(generationTimer.current);
      generationTimer.current = null;
    }
    setFile(null);
    setSelectedId("");
    setIsGenerating(false);
    setHasGenerated(false);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  if (authStatus === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-muted/40 px-5">
        <p className="text-sm text-muted-foreground" role="status">
          Preparing your Hair Studio…
        </p>
      </main>
    );
  }

  if (authStatus === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-muted/40 px-5">
        <p className="text-sm text-destructive" role="alert">
          {authError}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f0f0ee]">
      <header className="border-b bg-background/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link
            className="flex items-center gap-3 font-semibold tracking-[0.16em]"
            href="/dashboard"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              N
            </span>
            <span className="text-xs">NEO SALOON</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground sm:flex"
              href="/dashboard"
            >
              Dashboard
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-7 px-5 py-9 md:py-12">
        <section className="relative overflow-hidden rounded-3xl bg-[#191918] px-7 py-9 text-white md:px-10 md:py-12">
          <div
            className="absolute -right-10 -top-20 size-72 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div className="relative max-w-3xl">
            <Badge
              variant="outline"
              className="mb-5 border-white/25 bg-white/5 text-white"
            >
              <Sparkles aria-hidden="true" />
              AI VIRTUAL HAIR TRY-ON
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Find your next look before your next visit.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65 md:text-base">
              Upload a clear photo, choose a hairstyle, and explore a premium
              mock preview in one focused workspace.
            </p>
          </div>
        </section>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.92fr)]">
          <div className="grid gap-7">
            <PhotoUploader file={file} onFileChange={setFile} />
            <HairstyleGallery selectedId={selectedId} onSelect={setSelectedId} />
          </div>

          <div className="grid gap-5 lg:sticky lg:top-5">
            {isGenerating ? (
              <GenerationLoader />
            ) : (
              <BeforeAfterComparison
                file={file}
                hairstyle={selectedHairstyle}
                generated={hasGenerated}
              />
            )}

            <Button
              type="button"
              size="lg"
              className="h-12 rounded-xl"
              disabled={!file || !selectedHairstyle || isGenerating}
              onClick={handleGenerate}
            >
              <Scissors aria-hidden="true" />
              {isGenerating ? "Generating…" : "Generate Hairstyle"}
            </Button>

            {hasGenerated ? (
              <ResultActions
                onDownload={handleDownload}
                onStartOver={handleStartOver}
              />
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
