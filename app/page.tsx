"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Camera,
  Check,
  ChevronRight,
  Clock3,
  ExternalLink,
  Heart,
  Mail,
  MapPin,
  Menu,
  Phone,
  Scissors,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

const SALON_IMAGES = {
  // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/hero-salon.jpg"
  hero: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1800&q=85",
  // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/about-salon.jpg"
  about: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=85",
  owner: {
    // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/salon-owner.jpg"
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85",
  },
  management: [
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/management-lead.jpg"
      photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/management-stylist.jpg"
      photo: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=700&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/management-operations.jpg"
      photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85",
    },
  ],
  gallery: [
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/gallery-balayage.jpg"
      photo: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/gallery-cut.jpg"
      photo: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=900&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/gallery-color.jpg"
      photo: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=900&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/gallery-styling.jpg"
      photo: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/gallery-treatment.jpg"
      photo: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/gallery-bridal.jpg"
      photo: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=900&q=85",
    },
  ],
  clientPhotos: [
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/client-after-cut-1.jpg"
      photo: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/client-after-cut-2.jpg"
      photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85",
    },
    {
      // 👉 REPLACE THIS IMAGE WITH YOUR OWN: "/images/client-after-cut-3.jpg"
      photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85",
    },
  ],
};

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Services & Prices", href: "#services" },
  { label: "Gallery", href: "#gallery" },
  { label: "Client Feedback", href: "#feedback" },
  { label: "Outlets & Contact", href: "#contact" },
];

const SERVICES = [
  {
    title: "Haircuts & Styling",
    description: "Precision cuts and finishing tailored to your face, lifestyle, and texture.",
    items: [
      { name: "Signature Haircut", duration: "45 min", price: "$55" },
      { name: "Blowout & Style", duration: "45 min", price: "$48" },
      { name: "Curly Hair Shape", duration: "60 min", price: "$72" },
      { name: "Event Updo", duration: "75 min", price: "$95" },
    ],
  },
  {
    title: "Color & Treatments",
    description: "Dimensional color, restorative care, and healthy shine from root to tip.",
    items: [
      { name: "Global Color", duration: "120 min", price: "$110" },
      { name: "Balayage / Highlights", duration: "150 min", price: "$165" },
      { name: "Gloss & Tone", duration: "45 min", price: "$58" },
      { name: "Bond Repair Treatment", duration: "50 min", price: "$65" },
    ],
  },
  {
    title: "Skin & Nail Care",
    description: "Polished essentials and restorative rituals for a complete salon experience.",
    items: [
      { name: "Express Facial", duration: "40 min", price: "$60" },
      { name: "Classic Manicure", duration: "35 min", price: "$32" },
      { name: "Spa Pedicure", duration: "55 min", price: "$48" },
      { name: "Brow Shape & Tint", duration: "30 min", price: "$38" },
    ],
  },
];

const GALLERY = [
  { title: "Sunlit Balayage", stylist: "Maya", photo: SALON_IMAGES.gallery[0].photo },
  { title: "Modern Sculpted Cut", stylist: "Nina", photo: SALON_IMAGES.gallery[1].photo },
  { title: "Copper Dimension", stylist: "Ariana", photo: SALON_IMAGES.gallery[2].photo },
  { title: "Editorial Finish", stylist: "Sofia", photo: SALON_IMAGES.gallery[3].photo },
  { title: "Glass Skin Ritual", stylist: "Leah", photo: SALON_IMAGES.gallery[4].photo },
  { title: "Bridal Glow", stylist: "Camila", photo: SALON_IMAGES.gallery[5].photo },
];

const TESTIMONIALS = [
  {
    name: "Olivia R.",
    service: "Balayage & Gloss",
    review: "My hair has never felt this healthy. Maya listened to every detail and gave me the softest dimensional color.",
    photo: SALON_IMAGES.clientPhotos[0].photo,
  },
  {
    name: "Samira K.",
    service: "Curly Hair Shape",
    review: "The cut finally works with my natural texture. The consultation was thoughtful and the finish was beautiful.",
    photo: SALON_IMAGES.clientPhotos[1].photo,
  },
  {
    name: "Emma L.",
    service: "Signature Haircut",
    review: "A calm, polished experience from start to finish. I left with a cut that is effortless to style at home.",
    photo: SALON_IMAGES.clientPhotos[2].photo,
  },
];

const OUTLETS = [
  {
    name: "Downtown Studio",
    address: "128 Willow Avenue, Downtown",
    phone: "+1 (555) 014-2280",
    hours: "Mon–Sat: 9:00 AM–8:00 PM",
    mapHref: "https://maps.google.com/?q=128+Willow+Avenue",
  },
  {
    name: "Riverside Salon",
    address: "76 Riverwalk Boulevard, Riverside",
    phone: "+1 (555) 018-7742",
    hours: "Tue–Sun: 10:00 AM–7:00 PM",
    mapHref: "https://maps.google.com/?q=76+Riverwalk+Boulevard",
  },
];

type AuthView = "login" | "register";
type AuthStatus = "loading" | "guest" | "customer" | "admin";

type ApiResponse = {
  message?: string;
  error?: string;
  role?: string;
};

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  light?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p className={`mb-4 text-xs font-bold uppercase tracking-[0.28em] ${light ? "text-[#d5ad68]" : "text-[#9a6a28]"}`}>
        {eyebrow}
      </p>
      <h2 className={`text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl ${light ? "text-white" : "text-[#20201d]"}`}>
        {title}
      </h2>
      <p className={`mt-5 text-base leading-8 ${light ? "text-white/65" : "text-[#69665f]"}`}>
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");
  const [authError, setAuthError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [authFeedback, setAuthFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contactFeedback, setContactFeedback] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch("/api/dashboard", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.ok) {
          setAuthStatus("customer");
        } else if (response.status === 403) {
          setAuthStatus("admin");
        } else if (response.status === 401) {
          setAuthStatus("guest");
        } else {
          setAuthStatus("guest");
          setAuthError("We could not verify your session. Please sign in again.");
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setAuthStatus("guest");
        setAuthError("We could not verify your session. Please sign in again.");
      }
    }

    void checkSession();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!authModalOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setAuthModalOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [authModalOpen]);

  const isLoggedIn = authStatus === "customer" || authStatus === "admin";
  const dashboardHref = authStatus === "admin" ? "/admin" : "/dashboard";

  function openAuth(view: AuthView) {
    setAuthView(view);
    setAuthFeedback("");
    setAuthModalOpen(true);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setAuthFeedback("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      email: String(formData.get("email")).trim().toLowerCase(),
      password: String(formData.get("password")),
    };

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setAuthFeedback(result.error ?? result.message ?? "We could not sign you in.");
        return;
      }

      router.replace(result.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch {
      setAuthFeedback("We could not reach the server. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setAuthFeedback("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      firstName: String(formData.get("firstName")).trim(),
      lastName: String(formData.get("lastName")).trim(),
      email: String(formData.get("email")).trim().toLowerCase(),
      password: String(formData.get("password")),
    };

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setAuthFeedback(result.message ?? result.error ?? "We could not create your account.");
        return;
      }

      setAuthView("login");
      setAuthFeedback("Your account is ready. Sign in to continue.");
    } catch {
      setAuthFeedback("We could not reach the server. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setContactFeedback("Thank you. Our concierge will be in touch shortly.");
    form.reset();
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f3ec] text-[#20201d]">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-black/5 bg-[#f7f3ec]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="#home" className="flex items-center gap-3" aria-label="Neo Saloon home">
            <span className="grid size-10 place-items-center rounded-full bg-[#1f1f1c] text-white">
              <Scissors className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-[0.22em]">NEO SALOON</span>
              <span className="block text-[9px] uppercase tracking-[0.22em] text-[#77736b]">Beauty, beautifully yours</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 xl:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-[#54514b] transition hover:text-[#1f1f1c]">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {isLoggedIn ? (
              <Link href={dashboardHref} className="inline-flex items-center gap-2 rounded-full bg-[#1f1f1c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3b3934]">
                Go to Dashboard <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <button type="button" onClick={() => openAuth("login")} className="px-3 py-2 text-sm font-semibold">
                  Sign In
                </button>
                <button type="button" onClick={() => openAuth("register")} className="rounded-full bg-[#1f1f1c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3b3934]">
                  Create Account
                </button>
              </>
            )}
          </div>

          <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} className="grid size-11 place-items-center rounded-full border border-black/10 lg:hidden" aria-label="Toggle navigation" aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-black/5 bg-[#f7f3ec] px-5 py-5 lg:hidden">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-semibold hover:bg-black/5">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid gap-2 border-t border-black/10 pt-4">
              {isLoggedIn ? (
                <Link href={dashboardHref} onClick={() => setMobileMenuOpen(false)} className="rounded-full bg-[#1f1f1c] px-5 py-3 text-center text-sm font-semibold text-white">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <button type="button" onClick={() => { setMobileMenuOpen(false); openAuth("login"); }} className="rounded-full border border-black/15 px-5 py-3 text-sm font-semibold">Sign In</button>
                  <button type="button" onClick={() => { setMobileMenuOpen(false); openAuth("register"); }} className="rounded-full bg-[#1f1f1c] px-5 py-3 text-sm font-semibold text-white">Create Account</button>
                </>
              )}
            </div>
          </div>
        ) : null}
      </header>

      {authError ? <p className="fixed right-5 top-24 z-50 max-w-sm rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lg" role="status">{authError}</p> : null}

      <section id="home" className="relative min-h-[760px] scroll-mt-24 overflow-hidden pt-20">
        <img src={SALON_IMAGES.hero} alt="Elegant modern salon interior" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171714]/95 via-[#171714]/65 to-[#171714]/20" />
        <div className="relative mx-auto flex min-h-[680px] max-w-7xl items-center px-5 py-24 sm:px-8">
          <div className="max-w-3xl text-white">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur">
              <Sparkles className="size-4 text-[#ddb36e]" aria-hidden="true" />
              Where confidence begins
            </div>
            <h1 className="text-5xl font-semibold leading-[1.03] tracking-[-0.055em] sm:text-7xl lg:text-[92px]">
              Your beauty,
              <span className="block font-serif italic font-normal text-[#e1b66f]">considered.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Thoughtful hair, skin, and nail artistry in a calm, modern studio. Every visit is personal, precise, and entirely yours.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="#services" className="inline-flex items-center gap-2 rounded-full bg-[#d4a860] px-6 py-4 text-sm font-bold text-[#1f1f1c] transition hover:bg-[#e5c27f]">
                Explore Services <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              {isLoggedIn ? (
                <Link href={dashboardHref} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                  Go to Dashboard <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <button type="button" onClick={() => openAuth("register")} className="rounded-full border border-white/30 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                  Join Neo Saloon
                </button>
              )}
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70">
              <span className="flex items-center gap-2"><Check className="size-4 text-[#d4a860]" /> Expert artists</span>
              <span className="flex items-center gap-2"><Check className="size-4 text-[#d4a860]" /> Personal consultations</span>
              <span className="flex items-center gap-2"><Check className="size-4 text-[#d4a860]" /> Premium products</span>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative">
            <img src={SALON_IMAGES.about} alt="Neo Saloon stylist at work" className="h-[520px] w-full rounded-[32px] object-cover" />
            <div className="absolute -bottom-7 -right-2 rounded-2xl bg-[#1f1f1c] p-5 text-white shadow-2xl sm:right-8">
              <p className="text-3xl font-semibold">12+</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/60">Years of artistry</p>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Our Story" title="Beauty is personal. So is every appointment." description="Neo Saloon was created around one belief: exceptional beauty starts with listening. Our artists combine technical craft with a warm, unhurried approach to help you feel genuinely at home." />
            <div className="mt-9 grid gap-5 sm:grid-cols-3">
              {[
                { icon: Award, title: "Expert craft", text: "Ongoing education and meticulous technique." },
                { icon: Heart, title: "Care first", text: "Honest advice with your wellbeing in mind." },
                { icon: Users, title: "Community", text: "A welcoming studio for every identity." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-black/8 bg-white/55 p-5">
                  <Icon className="size-5 text-[#9a6a28]" aria-hidden="true" />
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#716d65]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-24 max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Owner & Management" title="Meet the people behind the experience." description="A dedicated leadership team committed to craft, care, and a consistently exceptional salon experience." />
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#69655e]"><Sparkles className="size-4 text-[#9a6a28]" /> People-first leadership</span>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <article className="overflow-hidden rounded-[28px] border border-[#d9b16f]/60 bg-[#1f1f1c] text-white md:col-span-2 lg:col-span-1">
              <img src={SALON_IMAGES.owner.photo} alt="Portrait of salon owner Elena Marlow" className="h-72 w-full object-cover" />
              <div className="p-6">
                <span className="rounded-full bg-[#d4a860] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1f1f1c]">Owner</span>
                <h3 className="mt-4 text-xl font-semibold">Elena Marlow</h3>
                <p className="mt-1 text-sm text-[#d4a860]">Founder & Creative Director</p>
                <p className="mt-4 text-sm leading-6 text-white/65">Elena built Neo Saloon to make expert beauty care feel calm, inclusive, and deeply personal.</p>
              </div>
            </article>
            {[
              { name: "Maya Chen", role: "Salon Director", bio: "Guides our artist team with an eye for detail and a passion for confident, wearable beauty.", photo: SALON_IMAGES.management[0].photo },
              { name: "Nina Patel", role: "Senior Stylist", bio: "Specializes in modern cuts and texture, creating shapes that grow out beautifully.", photo: SALON_IMAGES.management[1].photo },
              { name: "Jordan Ellis", role: "Studio Manager", bio: "Keeps every visit seamless, warm, and beautifully organized from booking to goodbye.", photo: SALON_IMAGES.management[2].photo },
            ].map((member) => (
              <article key={member.name} className="overflow-hidden rounded-[28px] border border-black/8 bg-white">
                <img src={member.photo} alt={`Portrait of ${member.name}`} className="h-72 w-full object-cover" />
                <div className="p-6">
                  <h3 className="text-xl font-semibold">{member.name}</h3>
                  <p className="mt-1 text-sm font-medium text-[#9a6a28]">{member.role}</p>
                  <p className="mt-4 text-sm leading-6 text-[#716d65]">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 bg-[#1f1f1c] px-5 py-24 text-white sm:px-8 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Services & Prices" title="Considered care, clearly priced." description="A focused menu of signature salon services. Each appointment begins with a consultation so every detail fits you." light />
            <p className="max-w-sm text-sm leading-6 text-white/55">Prices may vary by hair length, density, and the level of expertise required. Your artist will confirm before beginning.</p>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {SERVICES.map((category, categoryIndex) => (
              <article key={category.title} className={`rounded-[28px] border p-7 ${categoryIndex === 1 ? "border-[#d4a860]/50 bg-[#d4a860] text-[#1f1f1c]" : "border-white/10 bg-white/[0.045]"}`}>
                <div className="mb-7 flex items-start justify-between">
                  <span className={`grid size-11 place-items-center rounded-full ${categoryIndex === 1 ? "bg-[#1f1f1c] text-[#d4a860]" : "bg-white/10 text-[#d4a860]"}`}>
                    {categoryIndex === 0 ? <Scissors className="size-5" /> : categoryIndex === 1 ? <Sparkles className="size-5" /> : <Heart className="size-5" />}
                  </span>
                  <span className={`text-xs font-bold uppercase tracking-[0.17em] ${categoryIndex === 1 ? "text-[#1f1f1c]/55" : "text-white/40"}`}>0{categoryIndex + 1}</span>
                </div>
                <h3 className="text-2xl font-semibold">{category.title}</h3>
                <p className={`mt-3 text-sm leading-6 ${categoryIndex === 1 ? "text-[#1f1f1c]/65" : "text-white/55"}`}>{category.description}</p>
                <div className={`mt-7 border-t ${categoryIndex === 1 ? "border-[#1f1f1c]/15" : "border-white/10"}`}>
                  {category.items.map((item) => (
                    <div key={item.name} className={`flex items-center justify-between gap-4 border-b py-5 last:border-0 ${categoryIndex === 1 ? "border-[#1f1f1c]/15" : "border-white/10"}`}>
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className={`mt-1 flex items-center gap-1 text-xs ${categoryIndex === 1 ? "text-[#1f1f1c]/55" : "text-white/45"}`}><Clock3 className="size-3" /> {item.duration}</p>
                      </div>
                      <p className="text-lg font-semibold">{item.price}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="gallery" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Successful Client Projects" title="Real transformations, made personal." description="A glimpse at recent work by our artists. Every look begins with a conversation and ends with a finish that feels unmistakably you." />
            <div className="flex items-center gap-2 text-sm font-semibold text-[#716d65]"><Camera className="size-5" /> Follow @neosaloon</div>
          </div>
          <div className="mt-14 grid auto-rows-[260px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY.map((project, index) => (
              <article key={project.title} className={`group relative overflow-hidden rounded-[26px] ${index === 0 || index === 5 ? "sm:row-span-2" : ""}`}>
                <img src={project.photo} alt={`${project.title} by ${project.stylist}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/65">Stylist · {project.stylist}</p>
                  <h3 className="mt-2 text-xl font-semibold">{project.title}</h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="feedback" className="scroll-mt-24 bg-[#e9dfd1] px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Client Feedback" title="The after-photo says it all." description="Kind words and fresh looks from clients who trusted us with their beauty routine." />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <article key={testimonial.name} className="overflow-hidden rounded-[28px] bg-[#f8f5ef]">
                <div className="relative h-72">
                  <img src={testimonial.photo} alt={`${testimonial.name} after their haircut`} className="h-full w-full object-cover" />
                  <span className="absolute right-5 top-5 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-[#1f1f1c] shadow-sm">After photo</span>
                </div>
                <div className="p-7">
                  <div className="flex gap-1 text-[#c18b39]" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, index) => <Star key={index} className="size-4 fill-current" aria-hidden="true" />)}
                  </div>
                  <blockquote className="mt-5 text-base leading-7 text-[#4f4c46]">“{testimonial.review}”</blockquote>
                  <div className="mt-6 border-t border-black/8 pt-5">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#9a6a28]">{testimonial.service}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-14 lg:grid-cols-[1fr_0.82fr]">
            <div>
              <SectionHeading eyebrow="Outlets & Contact" title="Your nearest Neo Saloon." description="Visit one of our welcoming studios or send us a note. Our concierge team will help with appointments, services, and any questions." />
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {OUTLETS.map((outlet) => (
                  <article key={outlet.name} className="rounded-[24px] border border-black/8 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">{outlet.name}</h3>
                      <MapPin className="size-5 text-[#9a6a28]" aria-hidden="true" />
                    </div>
                    <div className="mt-6 grid gap-4 text-sm text-[#68645d]">
                      <p className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0" /> {outlet.address}</p>
                      <a href={`tel:${outlet.phone.replace(/[^\d+]/g, "")}`} className="flex gap-3 hover:text-[#1f1f1c]"><Phone className="mt-0.5 size-4 shrink-0" /> {outlet.phone}</a>
                      <p className="flex gap-3"><Clock3 className="mt-0.5 size-4 shrink-0" /> {outlet.hours}</p>
                    </div>
                    <a href={outlet.mapHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#9a6a28]">
                      Open in maps <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </article>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] bg-[#1f1f1c] p-7 text-white sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d4a860]">Contact Us</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">How can we help?</h2>
              <p className="mt-3 text-sm leading-6 text-white/55">Tell us what you are looking for and our concierge team will respond within one business day.</p>
              <form onSubmit={handleContact} className="mt-8 grid gap-5">
                <label className="grid gap-2 text-sm font-medium">
                  Name
                  <input name="name" required className="h-12 rounded-xl border border-white/15 bg-white/[0.07] px-4 outline-none transition placeholder:text-white/30 focus:border-[#d4a860]" placeholder="Your name" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Email
                  <input type="email" name="email" required className="h-12 rounded-xl border border-white/15 bg-white/[0.07] px-4 outline-none transition placeholder:text-white/30 focus:border-[#d4a860]" placeholder="you@example.com" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  How can we help?
                  <textarea name="message" required rows={4} className="resize-none rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 outline-none transition placeholder:text-white/30 focus:border-[#d4a860]" placeholder="Tell us about your visit..." />
                </label>
                <button type="submit" className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#d4a860] px-6 text-sm font-bold text-[#1f1f1c] transition hover:bg-[#e4bd78]">
                  Send Inquiry <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                {contactFeedback ? <p className="text-sm text-[#d4a860]" role="status">{contactFeedback}</p> : null}
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#171714] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-white text-[#1f1f1c]"><Scissors className="size-4" /></span>
            <span className="text-sm font-bold tracking-[0.19em]">NEO SALOON</span>
          </div>
          <p className="text-xs text-white/45">© 2026 Neo Saloon. Beauty, beautifully yours.</p>
          <div className="flex gap-5 text-xs text-white/55">
            <a href="mailto:hello@neosaloon.com" className="flex items-center gap-2 hover:text-white"><Mail className="size-4" /> hello@neosaloon.com</a>
          </div>
        </div>
      </footer>

      {authModalOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthModalOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="w-full max-w-md rounded-[28px] bg-[#f8f5ef] p-7 shadow-2xl sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9a6a28]">{authView === "login" ? "Welcome back" : "Join Neo Saloon"}</p>
                <h2 id="auth-title" className="mt-3 text-3xl font-semibold tracking-[-0.04em]">{authView === "login" ? "Sign in" : "Create your account"}</h2>
              </div>
              <button type="button" onClick={() => setAuthModalOpen(false)} className="grid size-10 place-items-center rounded-full border border-black/10" aria-label="Close authentication dialog"><X className="size-5" /></button>
            </div>

            <form onSubmit={authView === "login" ? handleLogin : handleRegister} className="mt-7 grid gap-5">
              {authView === "register" ? (
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-2 text-sm font-medium">First name<input name="firstName" required maxLength={50} className="h-12 rounded-xl border border-black/10 bg-white px-4 outline-none focus:border-[#9a6a28]" /></label>
                  <label className="grid gap-2 text-sm font-medium">Last name<input name="lastName" required className="h-12 rounded-xl border border-black/10 bg-white px-4 outline-none focus:border-[#9a6a28]" /></label>
                </div>
              ) : null}
              <label className="grid gap-2 text-sm font-medium">Email<input type="email" name="email" required autoComplete="email" className="h-12 rounded-xl border border-black/10 bg-white px-4 outline-none focus:border-[#9a6a28]" placeholder="you@example.com" /></label>
              <label className="grid gap-2 text-sm font-medium">Password<input type="password" name="password" required minLength={authView === "register" ? 8 : 1} autoComplete={authView === "login" ? "current-password" : "new-password"} className="h-12 rounded-xl border border-black/10 bg-white px-4 outline-none focus:border-[#9a6a28]" placeholder={authView === "register" ? "At least 8 characters" : "Your password"} /></label>
              {authFeedback ? <p className={`rounded-xl px-4 py-3 text-sm ${authFeedback.startsWith("Your account") ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`} role="status">{authFeedback}</p> : null}
              <button type="submit" disabled={isSubmitting} className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#1f1f1c] px-6 text-sm font-bold text-white disabled:opacity-60">
                {isSubmitting ? "Please wait…" : authView === "login" ? "Sign In" : "Create Account"} <ChevronRight className="size-4" />
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-[#716d65]">
              {authView === "login" ? "New to Neo Saloon?" : "Already have an account?"}
              <button type="button" onClick={() => { setAuthView(authView === "login" ? "register" : "login"); setAuthFeedback(""); }} className="ml-2 font-bold text-[#1f1f1c] underline underline-offset-4">
                {authView === "login" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </section>
        </div>
      ) : null}
    </main>
  );
}
