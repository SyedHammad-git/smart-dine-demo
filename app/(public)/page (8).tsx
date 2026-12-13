"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion as fm } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChefHat,
  ChevronUp,
  ClipboardList,
  Crown,
  Grid2X2,
  Menu,
  Monitor,
  Plus,
  QrCode,
  Receipt,
  Smartphone,
  Star,
  Store,
  UserCog,
  Users,
  UtensilsCrossed,
  Utensils,
  X,
  Minus,
  PlayCircle,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Social icons (inline SVG — lucide-react removed brand icons)        */
/* ------------------------------------------------------------------ */

type IconProps = { size?: number; strokeWidth?: number };

const svgBase = (size: number, strokeWidth: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

function Facebook({ size = 16, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...svgBase(size, strokeWidth)}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function Instagram({ size = 16, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...svgBase(size, strokeWidth)}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function Linkedin({ size = 16, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...svgBase(size, strokeWidth)}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function Twitter({ size = 16, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...svgBase(size, strokeWidth)}>
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  );
}

function Youtube({ size = 16, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...svgBase(size, strokeWidth)}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */

const C = {
  brown: "#6B4A32",
  deep: "#4A3222",
  dark: "#2B211B",
  beige: "#A8896F",
  muted: "#766B63",
  border: "#E8E1DB",
  cream: "#FCFBFA",
};

const IMG = {
  hero: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2200&q=85",
  standard:
    "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=85",
  kitchenA:
    "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1400&q=82",
  kitchenB:
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=80",
  bar: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1800&q=80",
  table:
    "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=82",
  cta: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=80",
  food: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1400&q=82",
  cafe: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1400&q=80",
  people:
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1000&q=82",
  flowA:
    "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1500&q=80",
  flowB:
    "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1200&q=82",
};

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const navLinks = [
  { label: "Home", href: "#top" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#operations" },
  { label: "Contact", href: "mailto:hello@smartdine.app" },
];

const strip = [
  {
    icon: QrCode,
    title: "QR Ordering",
    text: "Fast & contactless menu.\nGuests scan, browse and order from their own phone.",
  },
  {
    icon: Grid2X2,
    title: "Table Management",
    text: "Track, manage & optimize table flow.\nSee free, busy and reserved tables live.",
  },
  {
    icon: Monitor,
    title: "Kitchen Display",
    text: "Real-time orders & coordination.\nTickets appear instantly with live status.",
  },
  {
    icon: Users,
    title: "Staff Management",
    text: "Roles, permissions & team control.\nEveryone sees exactly what they need.",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    text: "Make data-driven decisions.\nSales, peak hours and best-selling dishes.",
  },
];

const roles = [
  {
    icon: Crown,
    title: "Super Admin",
    text: "Manage the platform, tenants, subscriptions and global settings from one control panel.",
    href: "/dashboard",
  },
  {
    icon: Store,
    title: "Restaurant Owner",
    text: "Control your restaurant, branches, menus and team with a full view of performance.",
    href: "/dashboard",
  },
  {
    icon: ClipboardList,
    title: "Manager",
    text: "Handle daily operations, live floor activity, staff shifts and end-of-day reports.",
    href: "/manager",
  },
  {
    icon: ChefHat,
    title: "Kitchen (KDS)",
    text: "View incoming orders, manage production and mark dishes ready in a single tap.",
    href: "/dashboard",
  },
  {
    icon: UserCog,
    title: "Runner / Waiter",
    text: "Get instant tasks, serve guests faster and close orders without any paperwork.",
    href: "/dashboard",
  },
  {
    icon: Smartphone,
    title: "Customer (PWA)",
    text: "Scan, order, pay and enjoy — a fast web app with nothing to download or install.",
    href: "/dashboard",
  },
];

const guestFlow = [
  {
    title: "Scan",
    text: "Guests scan the QR code on their table and open the live menu instantly.",
  },
  {
    title: "Order",
    text: "Items go straight to the kitchen display — no waiting, no missed orders.",
  },
  {
    title: "Pay & enjoy",
    text: "Bills are generated automatically and tracked for managers in real time.",
  },
];

const kds1Points = [
  {
    title: "Live order updates",
    text: "New orders reach the kitchen the moment a guest confirms them.",
  },
  {
    title: "Custom KDS views",
    text: "Filter by station, course or order type to see only what matters.",
  },
  {
    title: "Multi-kitchen support",
    text: "Route items to grill, bar or pastry while sharing one live queue.",
  },
  {
    title: "Faster service, happier guests",
    text: "Prep timers and delay alerts keep every table on schedule.",
  },
];

const kds2Points = [
  {
    title: "Station-based routing",
    text: "Send items automatically to the right screen — grill, fry, bar or dessert.",
  },
  {
    title: "Prep timers & delay alerts",
    text: "Colour-coded timers highlight tickets that are running late.",
  },
  {
    title: "One-tap status updates",
    text: "Preparing, Ready, Delivered — updated in seconds on every device.",
  },
  {
    title: "Runner notifications",
    text: "Servers are alerted the moment a dish is ready to leave the pass.",
  },
];

const stats = [
  {
    value: "1000+",
    label: "Active Restaurants",
    note: "Cafés, diners and food courts",
  },
  {
    value: "50K+",
    label: "Daily Orders",
    note: "From QR scan to final bill",
  },
  {
    value: "99.9%",
    label: "Uptime Reliability",
    note: "Dependable through every rush",
  },
  {
    value: "4.8/5",
    label: "Customer Satisfaction",
    note: "Rated by owners and teams",
  },
];

const testimonials = [
  {
    quote:
      "Smart Dine changed the way we operate. Our staff is more efficient and our customers love the QR ordering! Table turnaround improved within the first month, and we no longer lose orders during the dinner rush.",
    name: "Ahmed Khan",
    role: "Owner",
    place: "Cafe Aroma, Lahore",
    photo:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "The KDS is a game changer. Kitchen runs smoothly and orders are always on time. Our cooks see every ticket instantly, and mistakes on the pass have almost disappeared.",
    name: "Sara Malik",
    role: "Operations Manager",
    place: "The Grill House, Faisalabad",
    photo:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "Simple, powerful and reliable. Exactly what we needed to take our restaurant to the next level. Managing every counter and the daily reports from one dashboard saves us hours each week.",
    name: "Usman Raza",
    role: "Founder",
    place: "Food Court, Islamabad",
    photo:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
  },
];

const plans = [
  {
    name: "Starter",
    tag: "Perfect for small restaurants",
    blurb:
      "Everything a single-location restaurant needs to go digital and start taking QR orders.",
    price: "Rs. 8,500",
    priceNote: "/month",
    features: [
      "1 Branch",
      "Digital Menu",
      "QR Ordering",
      "Basic Order Management",
      "Email support",
    ],
    cta: "Start Free Trial",
    href: "/dashboard",
    featured: false,
  },
  {
    name: "Professional",
    tag: "For growing businesses",
    blurb:
      "The complete toolkit for busy kitchens and teams, across one or many branches.",
    price: "Rs. 18,000",
    priceNote: "/month",
    features: [
      "Multiple Branches",
      "QR Ordering & Digital Menu",
      "Kitchen Display System (KDS)",
      "Team Management & Roles",
      "Billing & Reports",
      "Priority support",
    ],
    cta: "Start Free Trial",
    href: "/dashboard",
    featured: true,
  },
  {
    name: "Enterprise",
    tag: "For large restaurant groups",
    blurb:
      "Tailored setup, integrations and support for restaurant groups and franchises.",
    price: "Custom",
    priceNote: "tailored to your group",
    features: [
      "Unlimited branches",
      "Custom integrations",
      "Advanced management & reports",
      "Dedicated account support",
      "Onboarding for your team",
    ],
    cta: "Contact Sales",
    href: "mailto:hello@smartdine.app",
    featured: false,
  },
];

const planIncludes = [
  "Secure cloud hosting",
  "Regular product updates",
  "Guided onboarding",
  "Email support",
];

const faqs = [
  {
    q: "Is there a free trial available?",
    a: "Yes. You can start on any plan with a free trial — set up your menu, tables and QR codes, and test the full ordering flow with your team before you pay anything.",
  },
  {
    q: "Do you charge per branch or per restaurant?",
    a: "Pricing is per restaurant. Starter covers one branch, while Professional supports multiple branches under a single account. Enterprise plans are tailored to larger restaurant groups.",
  },
  {
    q: "Can I manage multiple restaurants?",
    a: "Yes. With the Professional and Enterprise plans you can manage multiple branches from one dashboard, each with its own menu, floors, tables and team, while still seeing combined reports.",
  },
  {
    q: "Is there a setup fee?",
    a: "There is no setup fee on Starter or Professional. Enterprise onboarding is scoped together with our team based on the size and needs of your group.",
  },
  {
    q: "Is customer support available 24/7?",
    a: "Our team responds by email at hello@smartdine.app, with priority response for Professional and Enterprise customers. Enterprise plans include a dedicated support contact for round-the-clock needs.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Plans are billed monthly and you can cancel whenever you like. You keep access until the end of your current billing period.",
  },
  {
    q: "Do my guests need to download an app?",
    a: "No. Guests scan the table QR code and order from a fast web app (PWA) right in their phone’s browser — there is nothing to download or install.",
  },
  {
    q: "Can I update my menu and prices myself?",
    a: "Yes. Edit items, categories, photos, prices and availability at any time. Changes appear instantly on every QR menu, so your guests always see the latest version.",
  },
];

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6 },
};

/* ------------------------------------------------------------------ */
/* Fail-safe scroll reveal                                             */
/*                                                                     */
/* Content is ALWAYS visible in the server HTML. Only after the page   */
/* has hydrated in the browser are sections that sit below the fold    */
/* hidden and then revealed as they scroll into view. If JavaScript    */
/* is slow, blocked or fails, nothing is ever left invisible.          */
/* ------------------------------------------------------------------ */

/* eslint-disable @typescript-eslint/no-explicit-any */
function makeSafe(tag: "div" | "figure" | "article") {
  const Comp = fm[tag] as any;

  return function SafeMotion({
    initial,
    whileInView,
    animate,
    viewport,
    transition,
    ...rest
  }: any) {
    const ref = useRef<HTMLElement | null>(null);
    const [phase, setPhase] = useState<"ssr" | "hidden" | "shown">("ssr");

    const from =
      initial && typeof initial === "object" ? initial : { opacity: 0, y: 18 };
    const to = whileInView || animate || { opacity: 1, y: 0 };
    const amount: number = viewport?.amount ?? 0.15;

    useEffect(() => {
      const el = ref.current;
      if (!el || typeof IntersectionObserver === "undefined") return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

      // Already on screen (or scrolled past): leave it visible.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

      setPhase("hidden");
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setPhase("shown");
            io.disconnect();
          }
        },
        { threshold: amount }
      );
      io.observe(el);
      return () => io.disconnect();
    }, [amount]);

    return (
      <Comp
        ref={ref}
        {...rest}
        initial={false}
        animate={phase === "hidden" ? from : to}
        transition={
          phase === "hidden" ? { duration: 0 } : transition ?? { duration: 0.6 }
        }
      />
    );
  };
}

const motion = {
  div: makeSafe("div"),
  figure: makeSafe("figure"),
  article: makeSafe("article"),
};
/* eslint-enable @typescript-eslint/no-explicit-any */

function Eyebrow({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p
      className={`text-[10px] font-semibold uppercase tracking-[0.24em] text-[#6B4A32] ${
        center ? "text-center" : ""
      }`}
    >
      {children}
    </p>
  );
}

function PrimaryButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const inner = (
    <>
      {children}
      <ArrowRight
        size={15}
        strokeWidth={1.8}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </>
  );
  const cls = `group inline-flex h-11 items-center justify-center gap-3 rounded-[8px] bg-[#6B4A32] px-6 text-[12px] font-semibold tracking-[0.02em] text-white shadow-[0_10px_24px_rgba(107,74,50,0.25)] transition-all duration-300 hover:bg-[#4A3222] ${className}`;
  return href.startsWith("mailto:") || href.startsWith("#") ? (
    <a href={href} className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-2.5">
      <span
        className={`flex h-9 w-9 items-center justify-center ${
          light ? "text-white" : "text-[#6B4A32]"
        }`}
      >
        <UtensilsCrossed size={24} strokeWidth={1.6} />
      </span>
      <span
        className={`font-display text-[17px] font-medium tracking-[0.1em] ${
          light ? "text-white" : "text-[#2B211B]"
        }`}
      >
        SMART DINE
      </span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main
      id="top"
      className="min-h-screen overflow-x-hidden bg-[#FCFBFA] text-[#2B211B]"
    >
      <style>{`
        @keyframes sd-rise { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
        @keyframes sd-slide { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
        .sd-rise { animation: sd-rise 0.7s ease both; }
        .sd-slide { animation: sd-slide 0.8s ease 0.12s both; }
        @media (prefers-reduced-motion: reduce) { .sd-rise, .sd-slide { animation: none; } }
      `}</style>

      {/* ------------------------------ NAV ------------------------------ */}
      <nav className="sticky top-0 z-50 border-b border-[#E8E1DB]/80 bg-[#FCFBFA]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-5 sm:px-6 lg:px-10">
          <Logo />

          <div className="hidden items-center gap-9 text-[12px] font-medium text-[#2B211B] md:flex">
            {navLinks.map((l, i) => (
              <a
                key={l.label}
                href={l.href}
                className={`relative pb-1 transition-colors hover:text-[#6B4A32] ${
                  i === 0 ? "text-[#2B211B]" : "text-[#4A3222]"
                }`}
              >
                {l.label}
                {i === 0 && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-[#6B4A32]" />
                )}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-6 md:flex">
            <Link
              href="/dashboard"
              className="text-[12px] font-medium text-[#2B211B] transition-colors hover:text-[#6B4A32]"
            >
              Login
            </Link>
            <Link
              href="/manager"
              className="text-[12px] font-medium text-[#2B211B] transition-colors hover:text-[#6B4A32]"
            >
              Manager
            </Link>
            <Link
              href="/dashboard"
              className="group inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#6B4A32] px-5 text-[12px] font-semibold text-white transition-colors duration-300 hover:bg-[#4A3222]"
            >
              Get Started
              <ArrowRight
                size={13}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#E8E1DB] text-[#6B4A32] md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E8E1DB] bg-[#FCFBFA] px-5 py-4 md:hidden">
            <div className="flex flex-col">
              {navLinks.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-[#E8E1DB]/70 px-1 py-3.5 text-[13px] font-medium text-[#2B211B]"
                >
                  {l.label}
                </a>
              ))}
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#E8E1DB]/70 px-1 py-3.5 text-[13px] font-medium text-[#2B211B]"
              >
                Login
              </Link>
              <Link
                href="/manager"
                onClick={() => setMenuOpen(false)}
                className="px-1 py-3.5 text-[13px] font-medium text-[#2B211B]"
              >
                Manager
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex h-12 items-center justify-center gap-2 rounded-[8px] bg-[#6B4A32] text-[12px] font-semibold text-white"
              >
                Get Started
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* ------------------------------ HERO ----------------------------- */}
      <section className="relative overflow-hidden border-b border-[#E8E1DB]">
        {/* Restaurant photo occupying the right ~60% with warm fade to cream */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-full bg-cover bg-center lg:w-[68%]"
          style={{ backgroundImage: `url('${IMG.hero}')` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FCFBFA] via-[#FCFBFA]/92 to-[#FCFBFA]/40 lg:via-[#FCFBFA]/70 lg:to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-r from-[#FCFBFA] from-[28%] via-[#FCFBFA]/60 via-[46%] to-transparent to-[66%] lg:block"
        />

        <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-5 pb-16 pt-14 sm:px-6 lg:min-h-[560px] lg:grid-cols-[0.82fr_1.18fr] lg:gap-6 lg:px-10 lg:pb-20 lg:pt-16">
          <div className="sd-rise">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#6B4A32]">
              The Complete Restaurant Operations Platform
            </p>

            <h1 className="mt-5 font-display text-[42px] font-medium leading-[1.05] tracking-[-0.02em] text-[#2B211B] sm:text-[54px] lg:text-[58px]">
              Smarter Operations.
              <br />
              Better Dining.
            </h1>

            <p className="mt-6 max-w-[440px] text-[14px] leading-[1.75] text-[#4A3222]">
              Smart Dine is a modern SaaS platform that helps restaurants
              manage orders, tables, kitchen, staff and customers — all in one
              place. Built for efficiency. Designed for growth.
            </p>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {[
                "No app download for guests",
                "Live kitchen sync",
                "Multi-branch ready",
              ].map((t) => (
                <li
                  key={t}
                  className="flex items-center gap-1.5 text-[11px] font-medium text-[#4A3222]"
                >
                  <Check size={12} strokeWidth={2.5} className="text-[#6B4A32]" />
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PrimaryButton href="/dashboard">Get Started Free</PrimaryButton>

              <Link
                href="/manager"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#6B4A32]/40 bg-white/70 px-6 text-[12px] font-medium text-[#4A3222] backdrop-blur-sm transition-colors duration-300 hover:border-[#6B4A32]"
              >
                Watch Demo
                <PlayCircle size={14} strokeWidth={1.6} />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-2">
                {testimonials.map((t) => (
                  <span
                    key={t.name}
                    className="h-9 w-9 rounded-full border-2 border-white bg-cover bg-center"
                    style={{ backgroundImage: `url('${t.photo}')` }}
                  />
                ))}
                <span
                  className="h-9 w-9 rounded-full border-2 border-white bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url('https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80')",
                  }}
                />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#2B211B]">
                  Trusted by 1000+ Restaurants
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <div className="flex text-[#D2691E]">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} size={11} fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#766B63]">4.9/5</span>
                </div>
              </div>
            </div>
          </div>

          <div className="sd-slide relative">
            <span className="absolute right-0 top-0 z-20 hidden rounded-full bg-white px-4 py-2 text-[10px] font-medium text-[#2B211B] shadow-[0_10px_30px_rgba(43,33,27,0.18)] sm:inline-block lg:-top-6">
              QR Menu • Orders • KDS • Billing • Analytics
            </span>
            <DeviceMockup />
          </div>
        </div>
      </section>

      {/* --------------------------- FEATURE STRIP ----------------------- */}
      <section className="border-b border-[#E8E1DB] bg-[#FCFBFA]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-y-8 px-5 py-10 sm:px-6 md:grid-cols-3 lg:grid-cols-5 lg:px-10">
          {strip.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.title}
                {...reveal}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className={`flex flex-col items-center px-3 text-center ${
                  i < strip.length - 1 ? "lg:border-r lg:border-[#E8E1DB]" : ""
                }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4EEE8] text-[#6B4A32]">
                  <Icon size={20} strokeWidth={1.5} />
                </span>
                <p className="mt-3 text-[13px] font-semibold text-[#2B211B]">
                  {s.title}
                </p>
                <p className="mt-1 whitespace-pre-line text-[10.5px] leading-[1.6] text-[#766B63]">
                  {s.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ------------------------ EVERYTHING YOU NEED -------------------- */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-5 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10 lg:py-24">
          <motion.div {...reveal}>
            <Eyebrow>Powering Modern Restaurants</Eyebrow>

            <h2 className="mt-4 font-display text-[36px] font-medium leading-[1.12] tracking-[-0.015em] text-[#2B211B] sm:text-[44px]">
              Everything You Need
              <br />
              in One Platform
            </h2>

            <p className="mt-6 max-w-[430px] text-[13.5px] leading-[1.8] text-[#4A3222]">
              From the moment a guest scans a QR code to the final bill, Smart
              Dine keeps your restaurant running smoothly.
              <br />
              Our all-in-one solution connects your front and back of house
              operations, so you can focus on what matters most — great food and
              happy customers.
            </p>

            <ol className="mt-7 max-w-[470px] space-y-4">
              {guestFlow.map((g, i) => (
                <li key={g.title} className="flex items-start gap-4">
                  <span className="mt-0.5 font-display text-[18px] leading-none text-[#A8896F]">
                    0{i + 1}
                  </span>
                  <span>
                    <span className="block text-[13px] font-semibold text-[#2B211B]">
                      {g.title}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-[1.6] text-[#766B63]">
                      {g.text}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-8">
              <PrimaryButton href="#features">Explore Features</PrimaryButton>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="relative mx-auto w-full max-w-[560px] lg:max-w-none"
          >
            <div className="relative overflow-hidden rounded-[16px] shadow-[0_30px_70px_rgba(43,33,27,0.18)]">
              <div
                role="img"
                aria-label="Guest scanning a table QR code at a restaurant"
                className="aspect-[4/3] w-full bg-cover bg-center"
                style={{ backgroundImage: `url('${IMG.standard}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B211B]/35 via-transparent to-transparent" />

              {/* table tent + phone overlay */}
              <div className="absolute bottom-5 left-5 flex items-end gap-3 sm:bottom-7 sm:left-7">
                <div className="rounded-[6px] border border-[#A8896F]/50 bg-[#F4EEE8] p-3 shadow-lg">
                  <p className="text-center font-display text-[28px] leading-none text-[#4A3222] sm:text-[36px]">
                    12
                  </p>
                  <QrCode
                    size={56}
                    strokeWidth={1.2}
                    className="mt-2 text-[#2B211B]"
                  />
                </div>
              </div>

              <div className="absolute bottom-4 right-6 hidden w-[130px] rounded-[18px] border-[3px] border-[#2B211B] bg-white p-2 shadow-xl sm:block">
                <div className="rounded-[10px] bg-[#F4EEE8] p-2 text-center">
                  <Utensils size={14} className="mx-auto text-[#6B4A32]" />
                  <p className="mt-1 text-[8px] font-semibold text-[#2B211B]">
                    Table 12
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1">
                    {[IMG.food, IMG.table, IMG.cafe, IMG.kitchenA].map((src) => (
                      <span
                        key={src}
                        className="aspect-square rounded-[4px] bg-cover bg-center"
                        style={{ backgroundImage: `url('${src}')` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <p className="absolute -right-2 -top-8 hidden rotate-[8deg] font-script text-[22px] italic leading-[1.05] text-[#6B4A32] lg:block xl:-right-10">
              Scan
              <br />
              Order
              <br />
              Enjoy
            </p>
          </motion.div>
        </div>
      </section>

      {/* --------------------------- BUILT FOR EVERY ROLE ---------------- */}
      <section
        id="features"
        className="relative overflow-hidden border-y border-[#E8E1DB] bg-[#FCFBFA]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-24 h-[420px] w-[520px] rounded-[40%] bg-cover bg-center opacity-[0.10] blur-[8px]"
          style={{ backgroundImage: `url('${IMG.food}')` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-0 h-[380px] w-[480px] rounded-[42%] bg-cover bg-center opacity-[0.10] blur-[8px]"
          style={{ backgroundImage: `url('${IMG.cafe}')` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-[240px] w-[280px] rounded-[40%] bg-cover bg-center opacity-[0.08] blur-[8px]"
          style={{ backgroundImage: `url('${IMG.people}')` }}
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 py-16 sm:px-6 lg:px-10 lg:py-20">
          <motion.div {...reveal} className="mx-auto max-w-[620px] text-center">
            <Eyebrow center>Our Features</Eyebrow>
            <h2 className="mt-3 font-display text-[34px] font-medium leading-tight text-[#2B211B] sm:text-[40px]">
              Built for Every Role
            </h2>
            <p className="mt-4 text-[12.5px] leading-[1.75] text-[#766B63]">
              Different roles, different needs. Smart Dine gives everyone the
              right tools, information and access — nothing more, nothing less.
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {roles.map((r, i) => {
              const Icon = r.icon;
              return (
                <motion.div
                  key={r.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                  className="group flex flex-col items-center rounded-[10px] border border-[#E8E1DB] bg-white/90 px-4 pb-6 pt-7 text-center shadow-[0_8px_24px_rgba(43,33,27,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A8896F]"
                >
                  <Icon size={30} strokeWidth={1.4} className="text-[#4A3222]" />
                  <h3 className="mt-4 text-[13px] font-semibold text-[#2B211B]">
                    {r.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[10.5px] leading-[1.6] text-[#766B63]">
                    {r.text}
                  </p>
                  <Link
                    href={r.href}
                    aria-label={`Open ${r.title}`}
                    className="mt-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#4A3222] text-white transition-colors duration-300 hover:bg-[#6B4A32]"
                  >
                    <ArrowRight size={13} strokeWidth={2} />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------ KDS #1 -------------------------- */}
      <section id="operations" className="bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-5 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:px-10 lg:py-20">
          <motion.div {...reveal}>
            <KdsPhoto image={IMG.kitchenA} />
          </motion.div>

          <motion.div {...reveal} transition={{ duration: 0.6, delay: 0.08 }}>
            <Eyebrow>Kitchen Operations</Eyebrow>
            <h2 className="mt-3 font-display text-[34px] font-medium leading-tight text-[#2B211B] sm:text-[40px]">
              Real-Time KDS
            </h2>
            <p className="mt-2 font-display text-[16px] italic text-[#6B4A32]">
              Your kitchen, always in sync.
            </p>
            <p className="mt-4 max-w-[460px] text-[13px] leading-[1.75] text-[#4A3222]">
              Keep your kitchen always in sync. Orders appear instantly, status
              updates in real-time, and your team works faster with zero
              confusion. No more paper tickets, shouted orders or lost slips —
              every dish is tracked from the first tap to the table.
            </p>
            <KdsList points={kds1Points} />
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ KDS #2 -------------------------- */}
      <section className="relative overflow-hidden border-t border-[#E8E1DB] bg-[#FCFBFA]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 bottom-0 hidden h-[260px] w-[300px] bg-cover bg-center opacity-50 lg:block"
          style={{
            backgroundImage: `url('${IMG.table}')`,
            maskImage: "linear-gradient(to left, black 30%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, black 30%, transparent 100%)",
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-5 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:px-10 lg:py-20">
          <motion.div {...reveal}>
            <KdsPhoto image={IMG.kitchenB} />
          </motion.div>

          <motion.div {...reveal} transition={{ duration: 0.6, delay: 0.08 }}>
            <Eyebrow>Kitchen Operations</Eyebrow>
            <h2 className="mt-3 font-display text-[34px] font-medium leading-tight text-[#2B211B] sm:text-[40px]">
              Every Station, Perfectly in Sync
            </h2>
            <p className="mt-2 font-display text-[16px] italic text-[#6B4A32]">
              From first fire to the final plate.
            </p>
            <p className="mt-4 max-w-[460px] text-[13px] leading-[1.75] text-[#4A3222]">
              Every station sees the same live ticket. Cooks bump items as they
              finish, the pass gets a clear signal, and runners know exactly
              when to serve — so tables are never left waiting.
            </p>
            <KdsList points={kds2Points} small />
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ STATS --------------------------- */}
      <section className="relative overflow-hidden bg-[#4A2C1B] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[45%] bg-cover bg-center opacity-60"
          style={{
            backgroundImage: `url('${IMG.bar}')`,
            maskImage: "linear-gradient(to left, black 35%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, black 35%, transparent 100%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-5 py-12 sm:px-6 lg:px-10 lg:py-14">
          <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-white/60">
            Trusted by Restaurants Worldwide
          </p>
          <h2 className="mt-2 font-display text-[30px] font-medium sm:text-[34px]">
            Real Results. Real Growth.
          </h2>
          <p className="mt-3 max-w-[520px] text-[12px] leading-[1.7] text-white/70">
            Restaurants of every size rely on Smart Dine to serve faster, waste
            less and keep every shift running smoothly.
          </p>

          <div className="mt-8 grid max-w-[900px] grid-cols-2 gap-y-8 md:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                {...reveal}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className={`px-1 md:px-6 ${
                  i > 0 ? "md:border-l md:border-white/25" : "md:pl-0"
                }`}
              >
                <p className="font-display text-[28px] sm:text-[32px]">{s.value}</p>
                <p className="mt-1 text-[10.5px] font-medium text-white/85">
                  {s.label}
                </p>
                <p className="mt-0.5 text-[9.5px] leading-[1.5] text-white/55">
                  {s.note}
                </p>
              </motion.div>
            ))}
          </div>

          <p className="absolute bottom-8 right-10 hidden -rotate-6 text-right font-script text-[20px] italic leading-tight text-white/90 lg:block">
            Built for
            <br />
            your success
            <ArrowRight size={22} className="ml-auto mt-1 rotate-45" />
          </p>
        </div>
      </section>

      {/* --------------------------- TESTIMONIALS ------------------------ */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-6 lg:px-10 lg:py-20">
          <motion.div {...reveal}>
            <Eyebrow>What Our Customers Say</Eyebrow>
            <h2 className="mt-3 font-display text-[32px] font-medium leading-tight text-[#2B211B] sm:text-[38px]">
              Loved by Restaurant Owners
            </h2>
            <p className="mt-3 max-w-[560px] text-[12px] leading-[1.7] text-[#766B63]">
              Real stories from real people who are growing with Smart Dine —
              from neighbourhood cafés to busy food courts.
            </p>
          </motion.div>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.figure
                key={t.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex gap-4 rounded-[10px] border border-[#E8E1DB] bg-white p-5 shadow-[0_10px_30px_rgba(43,33,27,0.06)]"
              >
                <span
                  className="h-12 w-12 shrink-0 rounded-full bg-cover bg-center"
                  style={{ backgroundImage: `url('${t.photo}')` }}
                />
                <div className="flex flex-col">
                  <blockquote className="flex-1 text-[12px] leading-[1.7] text-[#4A3222]">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-4">
                    <p className="text-[11.5px] font-semibold text-[#2B211B]">
                      {t.name}
                    </p>
                    <p className="text-[10px] text-[#766B63]">
                      {t.role}, {t.place}
                    </p>
                  </figcaption>
                  <div className="mt-2 flex text-[#F0A020]">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} size={11} fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                </div>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ PRICING -------------------------- */}
      <section
        id="pricing"
        className="relative overflow-hidden border-t border-[#E8E1DB] bg-[#FCFBFA]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-10%] h-[420px] bg-cover bg-center opacity-[0.07] blur-[8px]"
          style={{ backgroundImage: `url('${IMG.bar}')` }}
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-5 py-16 sm:px-6 lg:px-10 lg:py-20">
          <motion.div {...reveal} className="text-center">
            <Eyebrow center>Simple, Transparent Pricing</Eyebrow>
            <h2 className="mt-3 font-display text-[32px] font-medium leading-tight text-[#2B211B] sm:text-[38px]">
              Choose the Plan That Fits You
            </h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[12px] leading-[1.7] text-[#766B63]">
              Whether you run a single café or a group of restaurants, there is
              a plan that grows with you. Start with a free trial and upgrade
              anytime.
            </p>
          </motion.div>

          <div className="mx-auto mt-10 grid max-w-[1080px] grid-cols-1 gap-5 md:grid-cols-3">
            {plans.map((p, i) => (
              <motion.article
                key={p.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`relative flex flex-col rounded-[10px] bg-white p-6 ${
                  p.featured
                    ? "border-[1.5px] border-[#6B4A32] shadow-[0_24px_60px_rgba(43,33,27,0.14)]"
                    : "border border-[#E8E1DB] shadow-[0_10px_30px_rgba(43,33,27,0.05)]"
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-px right-5 rounded-b-[6px] bg-[#4A3222] px-3 py-1 text-[9px] font-semibold tracking-[0.06em] text-white">
                    Most Popular
                  </span>
                )}
                <h3 className="text-[13px] font-semibold text-[#2B211B]">{p.name}</h3>
                <p className="mt-0.5 text-[10px] text-[#766B63]">{p.tag}</p>

                <p className="mt-5 font-display text-[30px] text-[#2B211B]">
                  {p.price}
                  <span className="ml-1.5 font-body text-[10px] text-[#766B63]">
                    {p.priceNote}
                  </span>
                </p>

                <p className="mt-3 border-b border-[#E8E1DB] pb-4 text-[11px] leading-[1.65] text-[#766B63]">
                  {p.blurb}
                </p>

                <ul className="mt-4 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-[11px] text-[#4A3222]">
                      <Check size={12} strokeWidth={2.5} className="shrink-0 text-[#4A3222]" />
                      {f}
                    </li>
                  ))}
                </ul>

                {p.href.startsWith("mailto:") ? (
                  <a
                    href={p.href}
                    className="mt-7 flex h-10 items-center justify-center rounded-[6px] border border-[#6B4A32] text-[11px] font-semibold text-[#6B4A32] transition-colors duration-300 hover:bg-[#6B4A32] hover:text-white"
                  >
                    {p.cta}
                  </a>
                ) : (
                  <Link
                    href={p.href}
                    className={`mt-7 flex h-10 items-center justify-center rounded-[6px] text-[11px] font-semibold transition-colors duration-300 ${
                      p.featured
                        ? "bg-[#4A3222] text-white hover:bg-[#2B211B]"
                        : "border border-[#6B4A32] text-[#6B4A32] hover:bg-[#6B4A32] hover:text-white"
                    }`}
                  >
                    {p.cta}
                  </Link>
                )}
              </motion.article>
            ))}
          </div>

          <motion.div
            {...reveal}
            className="mx-auto mt-8 flex max-w-[1080px] flex-col items-center justify-center gap-x-6 gap-y-2 text-center sm:flex-row sm:flex-wrap"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B4A32]">
              All plans include
            </span>
            {planIncludes.map((item) => (
              <span
                key={item}
                className="flex items-center gap-1.5 text-[11px] text-[#4A3222]"
              >
                <Check size={11} strokeWidth={2.5} className="text-[#6B4A32]" />
                {item}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* -------------------------------- FAQ ---------------------------- */}
      <section id="faq" className="border-t border-[#E8E1DB] bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <Eyebrow>Frequently Asked Questions</Eyebrow>
              <h2 className="mt-2 font-display text-[28px] font-medium text-[#2B211B] sm:text-[32px]">
                Got Questions? We’ve Got Answers.
              </h2>
              <p className="mt-2 max-w-[520px] text-[12px] leading-[1.7] text-[#766B63]">
                Everything you need to know about plans, branches, setup and
                support. Can’t find what you’re looking for? Write to us at
                hello@smartdine.app.
              </p>
            </div>
            <a
              href="mailto:hello@smartdine.app"
              className="hidden shrink-0 rounded-full border border-[#E8E1DB] px-4 py-1.5 text-[10px] font-medium text-[#4A3222] transition-colors hover:border-[#6B4A32] sm:block"
            >
              View All FAQs
            </a>
          </div>

          <div className="mt-7 grid grid-cols-1 items-start gap-x-8 gap-y-3 md:grid-cols-2">
            {faqs.map((item, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={item.q}
                  className={`rounded-[6px] border bg-white transition-colors duration-300 ${
                    open ? "border-[#A8896F]" : "border-[#E8E1DB]"
                  }`}
                >
                  <button
                    type="button"
                    id={`faq-btn-${i}`}
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${i}`}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-[11.5px] font-medium text-[#2B211B]"
                  >
                    {item.q}
                    {open ? (
                      <Minus size={13} className="shrink-0 text-[#4A3222]" />
                    ) : (
                      <Plus size={13} className="shrink-0 text-[#4A3222]" />
                    )}
                  </button>

                  <fm.div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-btn-${i}`}
                    initial={false}
                    animate={{
                      height: open ? "auto" : 0,
                      opacity: open ? 1 : 0,
                    }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <p className="border-t border-[#E8E1DB] px-4 py-3 text-[11.5px] leading-[1.75] text-[#766B63]">
                      {item.a}
                    </p>
                  </fm.div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------ FOOTER --------------------------- */}
      <footer className="relative bg-[#4A2C1B] text-white">
        <div className="mx-auto max-w-[1280px] px-5 py-9 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Logo light />
              <p className="mt-2 text-[10px] text-white/60">
                Smarter Operations, Better Dining.
              </p>
              <p className="mt-3 max-w-[300px] text-[10px] leading-[1.7] text-white/55">
                Digital restaurant operations for modern hospitality teams — QR
                ordering, kitchen display, tables, billing and reports in one
                platform.
              </p>
              <a
                href="mailto:hello@smartdine.app"
                className="mt-3 inline-block text-[10.5px] text-white/80 transition-colors hover:text-white"
              >
                hello@smartdine.app
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-9 gap-y-3 text-[11px] text-white/85">
              {navLinks.map((l) => (
                <a key={l.label} href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </a>
              ))}
              <Link href="/manager" className="transition-colors hover:text-white">
                Manager
              </Link>
            </div>

            <div className="flex items-center gap-4 text-white/80">
              {[Facebook, Linkedin, Youtube, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#top"
                  aria-label="Social link"
                  className="transition-colors hover:text-white"
                >
                  <Icon size={14} strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-5 text-[9.5px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Smart Dine. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="mailto:hello@smartdine.app" className="hover:text-white">
                Privacy Policy
              </a>
              <a href="mailto:hello@smartdine.app" className="hover:text-white">
                Terms of Service
              </a>
            </div>
          </div>
        </div>

        <a
          href="#top"
          aria-label="Back to top"
          className="absolute -top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#6B4A32] text-white shadow-lg transition-colors hover:bg-[#2B211B] sm:right-8"
        >
          <ChevronUp size={16} />
        </a>
      </footer>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Hero device mockup (laptop + phone) — pure React / Tailwind          */
/* ------------------------------------------------------------------ */

function DeviceMockup() {
  const bars = [30, 45, 38, 60, 52, 70, 64, 82, 74, 92];

  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      {/* Laptop */}
      <div className="relative ml-auto w-[88%] sm:w-[82%]">
        <div className="rounded-[10px] border-[6px] border-[#1c1512] bg-white shadow-[0_30px_70px_rgba(0,0,0,0.35)]">
          <div className="flex">
            {/* sidebar */}
            <div className="hidden w-[68px] shrink-0 bg-[#2B211B] p-2 sm:block">
              <p className="text-[6px] font-semibold tracking-[0.1em] text-white/90">
                SMART DINE
              </p>
              <div className="mt-3 space-y-1.5">
                {["Dashboard", "Orders", "Menu", "Tables", "KDS", "Staff"].map((n, i) => (
                  <div
                    key={n}
                    className={`rounded-[2px] px-1 py-[3px] text-[5.5px] ${
                      i === 0 ? "bg-[#6B4A32] text-white" : "text-white/60"
                    }`}
                  >
                    {n}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 p-2.5 sm:p-3">
              <p className="font-display text-[10px] text-[#2B211B] sm:text-[11px]">
                Dashboard
              </p>
              <p className="text-[5.5px] tracking-[0.12em] text-[#A8896F]">
                MAIN BRANCH · LIVE
              </p>

              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[
                  ["Orders", "64"],
                  ["Tables", "24"],
                  ["Prep", "14m"],
                  ["Revenue", "$2,480"],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-[3px] border border-[#E8E1DB] p-1.5">
                    <p className="text-[5px] uppercase tracking-[0.1em] text-[#A8896F]">
                      {l}
                    </p>
                    <p className="font-display text-[9px] text-[#2B211B]">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-1.5">
                <div className="rounded-[3px] border border-[#E8E1DB] p-1.5">
                  <p className="text-[5.5px] text-[#766B63]">Sales overview</p>
                  <div className="mt-1 flex h-[46px] items-end gap-[3px] sm:h-[58px]">
                    {bars.map((h, i) => (
                      <span
                        key={i}
                        className="flex-1 rounded-t-[1px] bg-[#A8896F]/70"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-[3px] border border-[#E8E1DB] p-1.5">
                  <p className="text-[5.5px] text-[#766B63]">Live orders</p>
                  <div className="mt-1 space-y-1">
                    {[
                      ["#1842", "Table 12", "Preparing"],
                      ["#1841", "Table 08", "Ready"],
                      ["#1840", "Table 03", "Delivered"],
                    ].map(([id, t, s]) => (
                      <div
                        key={id}
                        className="flex items-center justify-between border-b border-[#E8E1DB] pb-[2px] last:border-0"
                      >
                        <span className="text-[5.5px] text-[#2B211B]">
                          {id} · {t}
                        </span>
                        <span className="text-[5px] font-semibold text-[#6B4A32]">
                          {s}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto h-2 w-[108%] -translate-x-[4%] rounded-b-[10px] bg-gradient-to-b from-[#3a2f28] to-[#1c1512]" />
      </div>

      {/* Phone */}
      <div className="absolute -bottom-6 left-0 w-[30%] min-w-[110px] rounded-[20px] border-[4px] border-[#1c1512] bg-white p-1.5 shadow-[0_24px_50px_rgba(0,0,0,0.4)] sm:-bottom-10">
        <div className="rounded-[14px] bg-[#FCFBFA] p-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[6px] font-semibold tracking-[0.08em] text-[#4A3222]">
              SMART DINE
            </span>
            <Receipt size={8} className="text-[#6B4A32]" />
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1">
            {[IMG.food, IMG.table, IMG.cafe, IMG.kitchenA].map((src) => (
              <div key={src} className="overflow-hidden rounded-[5px] border border-[#E8E1DB] bg-white">
                <span
                  className="block aspect-square bg-cover bg-center"
                  style={{ backgroundImage: `url('${src}')` }}
                />
                <p className="px-1 py-[2px] text-[4.5px] text-[#2B211B]">Chef special</p>
              </div>
            ))}
          </div>
          <div className="mt-1.5 rounded-[4px] bg-[#6B4A32] py-1 text-center text-[5px] font-semibold text-white">
            View Cart
          </div>
        </div>
      </div>
    </div>
  );
}

function KdsList({
  points,
  small = false,
}: {
  points: { title: string; text: string }[];
  small?: boolean;
}) {
  return (
    <ul className={`mt-7 ${small ? "space-y-3.5" : "space-y-4"}`}>
      {points.map((p) => (
        <li key={p.title} className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex shrink-0 items-center justify-center rounded-full bg-[#4A3222] text-white ${
              small ? "h-4 w-4" : "h-5 w-5"
            }`}
          >
            <Check size={small ? 9 : 11} strokeWidth={3} />
          </span>
          <span>
            <span className="block text-[12.5px] font-semibold text-[#2B211B]">
              {p.title}
            </span>
            <span className="mt-0.5 block text-[11.5px] leading-[1.6] text-[#766B63]">
              {p.text}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* KDS photo + floating ticket card                                     */
/* ------------------------------------------------------------------ */

function KdsPhoto({ image }: { image: string }) {
  const tickets = [
    {
      table: "Table 5",
      status: "Preparing",
      tone: "bg-[#EFEAE5] text-[#4A3222]",
      items: ["Margherita Pizza", "Caesar Salad", "Iced Coffee"],
    },
    {
      table: "Table 8",
      status: "Ready",
      tone: "bg-[#3FA55B] text-white",
      items: ["Grilled Chicken", "French Fries", "Coke"],
    },
    {
      table: "Table 12",
      status: "Pending",
      tone: "bg-[#F5B942] text-[#4A3222]",
      items: ["Burger", "Milkshake"],
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-[14px] shadow-[0_24px_60px_rgba(43,33,27,0.18)]">
      <div
        role="img"
        aria-label="Restaurant kitchen team using a kitchen display system"
        className="aspect-[4/3] w-full bg-cover bg-center sm:aspect-[16/11]"
        style={{ backgroundImage: `url('${image}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#2B211B]/35 via-transparent to-transparent" />

      <div className="absolute bottom-4 right-4 top-4 flex w-[52%] max-w-[250px] flex-col justify-center rounded-[10px] bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.3)] sm:bottom-6 sm:right-6 sm:top-6">
        {tickets.map((t) => (
          <div
            key={t.table}
            className="border-b border-[#E8E1DB] py-1.5 last:border-0"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-semibold text-[#2B211B]">
                {t.table}
              </span>
              <span
                className={`rounded-[3px] px-1.5 py-[1px] text-[6.5px] font-semibold ${t.tone}`}
              >
                {t.status}
              </span>
            </div>
            <ul className="mt-1 space-y-[2px]">
              {t.items.map((it) => (
                <li
                  key={it}
                  className="flex items-center gap-1.5 text-[7.5px] text-[#766B63]"
                >
                  <span className="h-[5px] w-[5px] rounded-full border border-[#A8896F]" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
