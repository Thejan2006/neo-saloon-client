"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, LogOut, MessageCircle, Scissors, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type DashboardData = {
  client: {
    firstname: string;
    lastname: string;
    email: string;
    CreatedAt: string;
  };

  welcomeMessage: {
    content: string;
    createdAt: string;
    sender: { firstname: string; lastname: string };
  } | null;
};

type Service = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: string;
  category: string | null;
};

export default function ClientDashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [services, setServices] = useState<Service[]>([]);
  const [servicesError, setServicesError] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [appointmentStart, setAppointmentStart] = useState("");
  const [notes, setNotes] = useState("");
  const [appointmentError, setAppointmentError] = useState("");
  const [appointmentSuccess, setAppointmentSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/dashboard", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/");
          return;
        }
        const result = (await response.json()) as DashboardData & { message?: string };
        if (!response.ok) throw new Error(result.message ?? "Could not load your dashboard.");
        setData(result);
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name !== "AbortError") {
          setError(loadError.message);
        }
      });

    return () => controller.abort();
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/services", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/");
          return;
        }
        const result = (await response.json()) as { services?: Service[]; message?: string };
        if (!response.ok) throw new Error(result.message ?? "Could not load services.");
        setServices(result.services ?? []);
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name !== "AbortError") {
          setServicesError(loadError.message);
        }
      });

    return () => controller.abort();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  async function handleAppointment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppointmentError("");
    setAppointmentSuccess("");

    const startAt = new Date(appointmentStart);
    if (!selectedServiceId || Number.isNaN(startAt.getTime())) {
      setAppointmentError("Choose a service and appointment date.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          startAt: startAt.toISOString(),
          notes: notes.trim() || undefined,
        }),
      });
      const result = (await response.json()) as { message?: string };
      if (response.status === 401) {
        router.replace("/");
        return;
      }
      if (!response.ok) {
        throw new Error(result.message ?? "Could not create your appointment.");
      }

      setAppointmentSuccess("Your appointment request has been submitted.");
      setAppointmentStart("");
      setNotes("");
    } catch (submitError: unknown) {
      setAppointmentError(
        submitError instanceof Error ? submitError.message : "Could not create your appointment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-muted/40 px-5 py-12">
        <p className="mx-auto max-w-3xl text-sm text-muted-foreground" role={error ? "alert" : "status"}>
          {error || "Preparing your Neo Saloon space…"}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/40">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a className="flex items-center gap-3 font-semibold tracking-[0.16em]" href="/dashboard">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">N</span>
            <span className="text-xs">NEO SALOON</span>
          </a>
          <div className="flex items-center gap-2">
            <a
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              href="/dashboard/hair-studio"
              aria-label="Open Hair Studio"
            >
              <Scissors aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Hair Studio</span>
            </a>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-7 px-5 py-9 md:py-12">
        <section className="relative overflow-hidden rounded-3xl bg-[#191918] px-7 py-9 text-white md:px-10 md:py-12">
          <div className="absolute -right-10 -top-20 size-72 rounded-full border border-white/10" aria-hidden="true" />
          <div className="relative max-w-2xl">
            <Badge variant="outline" className="mb-5 border-white/25 bg-white/5 text-white">
              <Sparkles aria-hidden="true" />
              YOUR PERSONAL SALON SPACE
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Good to have you here, {data.client.firstname}.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 md:text-base">
              Your Neo Saloon account is ready. This is your place to keep up with messages and get to know the experience.
            </p>
          </div>
        </section>

        {data.welcomeMessage ? (
          <Card className="border-primary/15 shadow-sm">
            <CardHeader>
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <MessageCircle aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <CardTitle>A note from the Neo Saloon team</CardTitle>
                  <CardDescription>
                    From {data.welcomeMessage.sender.firstname} {data.welcomeMessage.sender.lastname} ·{" "}
                    {new Date(data.welcomeMessage.createdAt).toLocaleDateString()}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-7 text-foreground/80">
                {data.welcomeMessage.content}
              </p>
            </CardContent>
          </Card>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Services we offer</CardTitle>
              <CardDescription>Choose from our most popular salon services.</CardDescription>
            </CardHeader>
            <CardContent>
              {servicesError ? (
                <p className="text-sm text-destructive" role="alert">{servicesError}</p>
              ) : (
                <div className="grid gap-3">
                  {services.map((service) => (
                    <article key={service.id} className="rounded-xl border p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-medium">{service.name}</h3>
                          <p className="mt-1 text-sm leading-6 text-muted-foreground">
                            {service.description}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold">
                          {`Rs ${Number(service.price).toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`}
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        {service.category ?? "Salon"} · {service.durationMinutes} minutes
                      </p>
                    </article>
                  ))}
                  {!services.length ? <p className="text-sm text-muted-foreground">Loading services…</p> : null}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Book an appointment</CardTitle>
              <CardDescription>Request a time for your selected service.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={handleAppointment}>
                <label className="grid gap-2 text-sm font-medium" htmlFor="appointment-service">
                  Service
                  <select
                    id="appointment-service"
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={selectedServiceId}
                    onChange={(event) => setSelectedServiceId(event.target.value)}
                    required
                  >
                    <option value="">Select a service</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} · {service.durationMinutes} min
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium" htmlFor="appointment-start">
                  Date and time
                  <Input
                    id="appointment-start"
                    type="datetime-local"
                    value={appointmentStart}
                    onChange={(event) => setAppointmentStart(event.target.value)}
                    required
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium" htmlFor="appointment-notes">
                  Notes
                  <Textarea
                    id="appointment-notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Tell us anything we should know"
                    maxLength={1000}
                  />
                </label>

                {appointmentError ? (
                  <p className="text-sm text-destructive" role="alert">{appointmentError}</p>
                ) : null}
                {appointmentSuccess ? (
                  <p className="text-sm text-emerald-700" role="status">{appointmentSuccess}</p>
                ) : null}

                <Button type="submit" disabled={submitting || !services.length}>
                  {submitting ? "Submitting…" : "Request appointment"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center gap-3 space-y-0">
              <span className="grid size-10 place-items-center rounded-xl bg-muted">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <div>
                <CardTitle className="text-base">Your account</CardTitle>
                <CardDescription>Signed in securely</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{data.client.email}</CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-3 space-y-0">
              <span className="grid size-10 place-items-center rounded-xl bg-muted">
                <CalendarDays aria-hidden="true" className="size-5" />
              </span>
              <div>
                <CardTitle className="text-base">Member since</CardTitle>
                <CardDescription>Your Neo Saloon journey</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {new Date(data.client.CreatedAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-3 space-y-0">
              <span className="grid size-10 place-items-center rounded-xl bg-muted">
                <Scissors aria-hidden="true" className="size-5" />
              </span>
              <div>
                <CardTitle className="text-base">A little introduction</CardTitle>
                <CardDescription>Make yourself at home</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
              Explore Neo Saloon and reach out to the team when you’re ready to plan a visit.
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
