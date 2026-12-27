"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ServiceCategory = {
  id: string;
  name: string;
};

type CategoryList = {
  categories?: ServiceCategory[];
  message?: string;
};

type ServiceResponse = {
  service?: { name?: string };
  message?: string;
};

const initialForm = {
  name: "",
  description: "",
  durationMinutes: "",
  price: "",
  imageUrl: "",
  categoryId: "",
};

export default function AddServicesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setLoadError("");
      try {
        const response = await fetch("/api/service-categories?pageSize=100", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 401) {
          router.replace("/");
          return;
        }

        const result = (await response.json()) as CategoryList;
        if (!response.ok) {
          throw new Error(result.message ?? "Could not load service categories.");
        }
        setCategories(result.categories ?? []);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setLoadError(error.message);
        }
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, [router]);

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setFeedback("");
    setIsSubmitting(true);

    try {
      const durationMinutes = Number(form.durationMinutes);
      const price = Number(form.price);
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          durationMinutes,
          price,
          imageUrl: form.imageUrl || undefined,
          categoryId: form.categoryId,
        }),
      });
      if (response.status === 401) {
        router.replace("/");
        return;
      }

      const result = (await response.json()) as ServiceResponse;
      if (!response.ok) {
        throw new Error(result.message ?? "Could not add the service.");
      }

      setFeedback(`${result.service?.name ?? form.name} was added successfully.`);
      setForm(initialForm);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not add the service.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-muted/40 px-5 py-9 md:py-12">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Add a service</CardTitle>
            <CardDescription>
              Create a service that clients can select when booking.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-5" onSubmit={handleSubmit}>
              <label className="grid gap-2 text-sm font-medium" htmlFor="service-name">
                Name
                <Input
                  id="service-name"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  maxLength={100}
                  required
                />
              </label>

              <label className="grid gap-2 text-sm font-medium" htmlFor="service-description">
                Description
                <Textarea
                  id="service-description"
                  value={form.description}
                  onChange={(event) => updateField("description", event.target.value)}
                  maxLength={500}
                  rows={4}
                  required
                />
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium" htmlFor="service-duration">
                  Duration (minutes)
                  <Input
                    id="service-duration"
                    type="number"
                    value={form.durationMinutes}
                    onChange={(event) =>
                      updateField("durationMinutes", event.target.value)
                    }
                    min={1}
                    max={480}
                    required
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium" htmlFor="service-price">
                  Price
                  <Input
                    id="service-price"
                    type="number"
                    value={form.price}
                    onChange={(event) => updateField("price", event.target.value)}
                    min={0.01}
                    step="0.01"
                    required
                  />
                </label>
              </div>

              <label className="grid gap-2 text-sm font-medium" htmlFor="service-category">
                Category
                <select
                  id="service-category"
                  className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  value={form.categoryId}
                  onChange={(event) => updateField("categoryId", event.target.value)}
                  disabled={!categories.length}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-medium" htmlFor="service-image">
                Image URL (optional)
                <Input
                  id="service-image"
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) => updateField("imageUrl", event.target.value)}
                  placeholder="https://example.com/service.jpg"
                />
              </label>

              {loadError ? (
                <p className="text-sm text-destructive" role="alert">
                  {loadError}
                </p>
              ) : null}
              {submitError ? (
                <p className="text-sm text-destructive" role="alert">
                  {submitError}
                </p>
              ) : null}
              {feedback ? (
                <p className="text-sm text-muted-foreground" role="status">
                  {feedback}
                </p>
              ) : null}

              <Button type="submit" disabled={isSubmitting || !categories.length}>
                <Plus aria-hidden="true" />
                {isSubmitting ? "Adding…" : "Add service"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
