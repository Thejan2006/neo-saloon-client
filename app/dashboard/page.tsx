"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  LogOut,
  Mail,
  MessageCircle,
  Scissors,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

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
      <main className="grid min-h-screen place-items-center bg-[#f8f5ef] px-5 py-12 text-[#1f1f1c]">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-[#1f1f1c] text-white">
            <Scissors className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm text-[#69665f]" role={error ? "alert" : "status"}>
            {error || "Preparing your Neo Saloon space…"}
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f5ef] text-[#1f1f1c]">
      <header className="sticky top-0 z-40 border-b border-black/5 bg-[#f7f3ec]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Neo Saloon home">
            <span className="grid size-10 place-items-center rounded-full bg-[#1f1f1c] text-white">
              <Scissors className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-[0.22em]">NEO SALOON</span>
              <span className="block text-[9px] uppercase tracking-[0.22em] text-[#77736b]">
                Beauty, beautifully yours
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-[#54514b] transition hover:bg-black/5 hover:text-[#1f1f1c] sm:inline-flex"
            >
              Homepage
            </Link>
            <Link
              href="/dashboard/hair-studio"
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-[#1f1f1c] transition hover:border-[#9a6a28]/40 hover:bg-[#fbf9f5]"
              aria-label="Open Hair Studio"
            >
              <Scissors aria-hidden="true" className="size-4 text-[#9a6a28]" />
              <span>Hair Studio</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full bg-[#1f1f1c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3b3934] sm:px-5"
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-5 py-8 sm:px-8 sm:py-12">
        <section className="relative overflow-hidden rounded-[32px] bg-[#171714] px-7 py-10 text-white shadow-xl sm:px-12 sm:py-14">
          <div
            className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full border border-[#ddb36e]/20 bg-[#ddb36e]/5"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-24 size-64 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div className="relative max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur">
              <Sparkles className="size-4 text-[#ddb36e]" aria-hidden="true" />
              Your personal salon space
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Good to have you here, {data.client.firstname}.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              Explore our curated services, request your next appointment, or preview a new look in the Hair Studio.
            </p>
          </div>
        </section>

        {data.welcomeMessage ? (
          <section className="rounded-[28px] border border-[#9a6a28]/20 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1f1f1c] text-[#ddb36e]">
                <MessageCircle aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9a6a28]">
                  Studio Note
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em]">
                  A note from the Neo Saloon team
                </h2>
                <p className="mt-1 text-xs text-[#716d65]">
                  From {data.welcomeMessage.sender.firstname} {data.welcomeMessage.sender.lastname} ·{" "}
                  {new Date(data.welcomeMessage.createdAt).toLocaleDateString()}
                </p>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#54514b]">
                  {data.welcomeMessage.content}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <section className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-black/5 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9a6a28]">
              Services &amp; Prices
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              Services we offer
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#69665f]">
              Choose from our most popular salon services. Click any service to select it for booking.
            </p>

            <div className="mt-6">
              {servicesError ? (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {servicesError}
                </p>
              ) : (
                <div className="grid gap-3">
                  {services.map((service) => {
                    const isSelected = selectedServiceId === service.id;
                    return (
                      <article
                        key={service.id}
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`cursor-pointer rounded-2xl border p-4 transition sm:p-5 ${
                          isSelected
                            ? "border-[#9a6a28] bg-[#f8f5ef]"
                            : "border-black/10 bg-[#fbf9f5] hover:border-[#9a6a28]/40"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h3 className="font-semibold tracking-[-0.02em] text-[#1f1f1c]">
                              {service.name}
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-[#69665f]">
                              {service.description}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#1f1f1c] px-3 py-1 text-xs font-semibold text-white">
                            {`Rs ${Number(service.price).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`}
                          </span>
                        </div>
                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#716d65]">
                          <Clock3 className="size-3.5 text-[#9a6a28]" aria-hidden="true" />
                          {service.category ?? "Salon"} · {service.durationMinutes} minutes
                        </p>
                      </article>
                    );
                  })}
                  {!services.length ? (
                    <p className="text-sm text-[#69665f]">Loading services…</p>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          <div className="h-fit rounded-[28px] border border-black/5 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9a6a28]">
              Reservations
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              Book an appointment
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#69665f]">
              Request a time for your selected service.
            </p>

            <form className="mt-6 grid gap-5" onSubmit={handleAppointment}>
              <label className="grid min-w-0 gap-2 text-sm font-medium" htmlFor="appointment-service">
                Service
                <select
                  id="appointment-service"
                  className="h-12 w-full min-w-0 rounded-xl border border-black/10 bg-[#fbf9f5] px-4 text-sm outline-none transition focus:border-[#9a6a28]"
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

              <label className="grid min-w-0 gap-2 text-sm font-medium" htmlFor="appointment-start">
                Date and time
                <input
                  id="appointment-start"
                  type="datetime-local"
                  className="h-12 w-full min-w-0 rounded-xl border border-black/10 bg-[#fbf9f5] px-4 text-sm outline-none transition focus:border-[#9a6a28]"
                  value={appointmentStart}
                  onChange={(event) => setAppointmentStart(event.target.value)}
                  required
                />
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-medium" htmlFor="appointment-notes">
                Notes
                <textarea
                  id="appointment-notes"
                  rows={4}
                  className="w-full min-w-0 rounded-xl border border-black/10 bg-[#fbf9f5] p-4 text-sm outline-none transition placeholder:text-[#8c877e] focus:border-[#9a6a28]"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Tell us anything we should know"
                  maxLength={1000}
                />
              </label>

              {appointmentError ? (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {appointmentError}
                </p>
              ) : null}
              {appointmentSuccess ? (
                <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
                  {appointmentSuccess}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting || !services.length}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f1f1c] px-6 text-sm font-bold text-white transition hover:bg-[#3b3934] disabled:opacity-60"
              >
                {submitting ? "Submitting…" : "Request appointment"}
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-[24px] border border-black/5 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[#f8f5ef] text-[#9a6a28]">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.02em]">Your account</h3>
                <p className="text-xs text-[#716d65]">Signed in securely</p>
              </div>
            </div>
            <p className="mt-4 truncate text-sm text-[#54514b]">{data.client.email}</p>
          </div>

          <div className="rounded-[24px] border border-black/5 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[#f8f5ef] text-[#9a6a28]">
                <CalendarDays aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.02em]">Member since</h3>
                <p className="text-xs text-[#716d65]">Your Neo Saloon journey</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#54514b]">
              {new Date(data.client.CreatedAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          <Link
            href="/dashboard/hair-studio"
            className="group rounded-[24px] border border-black/5 bg-white p-6 shadow-sm transition hover:border-[#9a6a28]/40"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-[#1f1f1c] text-[#ddb36e]">
                  <Scissors aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-[-0.02em]">AI Hair Studio</h3>
                  <p className="text-xs text-[#716d65]">Preview your next look</p>
                </div>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 shrink-0 text-[#9a6a28] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
            <p className="mt-4 text-sm leading-6 text-[#54514b]">
              Upload a photo and try curated hairstyles before your visit.
            </p>
          </Link>
        </section>
      </main>

      <footer className="bg-[#171714] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-white text-[#1f1f1c]">
              <Scissors className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-[0.19em]">NEO SALOON</span>
          </div>
          <p className="text-xs text-white/45">© 2026 Neo Saloon. Beauty, beautifully yours.</p>
          <div className="flex gap-5 text-xs text-white/55">
            <a href="mailto:hello@neosaloon.com" className="flex items-center gap-2 hover:text-white">
              <Mail className="size-4" aria-hidden="true" /> hello@neosaloon.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
