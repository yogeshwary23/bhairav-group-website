import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CircleCheck,
  DraftingCompass,
  HardHat,
  House,
  Layers,
  PaintRoller,
  Route,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { gutter } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Complete construction solutions by Bhairav Group: residential and commercial construction, civil engineering works, RCC and structural works, architectural planning, and interior and exterior finishing in Maharashtra.",
};

type Service = { slug: string; icon: LucideIcon; title: string; text: string; items: string[] };

/** Slugs match lib/content `expertise` so footer links (/expertise#slug) keep working. */
const services: Service[] = [
  {
    slug: "residential",
    icon: House,
    title: "Residential Construction",
    text: "Homes built for comfort, safety and long-lasting value.",
    items: ["Independent Houses & Bungalows", "Row Houses", "G+1 / G+2 Constructions", "Turnkey Home Construction"],
  },
  {
    slug: "commercial",
    icon: Building2,
    title: "Commercial Construction",
    text: "Functional and durable spaces for business and commercial requirements.",
    items: ["Shops & Showrooms", "Office Buildings", "Commercial Complexes", "Warehouses / Godowns"],
  },
  {
    slug: "civil",
    icon: Route,
    title: "Civil Engineering Works",
    text: "Infrastructure and site development for reliable construction.",
    items: ["Site Development & Land Levelling", "Road & Drainage Works", "Compound Walls & Gates", "Water Tanks & Utility Structures"],
  },
  {
    slug: "structural",
    icon: Layers,
    title: "RCC & Structural Works",
    text: "Strong and reliable structural foundations for every project.",
    items: ["Excavation & Foundation", "RCC Columns, Beams & Slabs", "Steel Reinforcement", "Structural Repairs & Strengthening"],
  },
  {
    slug: "planning",
    icon: DraftingCompass,
    title: "Architectural Planning",
    text: "Smart and practical planning for better living and working spaces.",
    items: ["House Plans & Layouts", "Elevation Design", "2D & 3D Architectural Design", "Working Drawings & Execution Support"],
  },
  {
    slug: "finishing",
    icon: PaintRoller,
    title: "Interior & Exterior Finishing",
    text: "Complete finishing that brings design, style and durability together.",
    items: ["Flooring & Tiling", "Painting & Plastering", "False Ceiling & Lighting", "Doors, Windows & Exterior Finishing"],
  },
];

function ServiceCard({ n, s }: { n: number; s: Service }) {
  const Icon = s.icon;
  return (
    <article
      id={s.slug}
      aria-labelledby={`${s.slug}-title`}
      className="group relative isolate flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-[#2a1830] via-[#1b1420] to-[#141217] p-6 ring-1 ring-magenta/20 transition-[translate,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_24px_70px_-28px_rgba(202,14,223,0.6)] hover:ring-magenta/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:p-7"
    >
      {/* corner highlight */}
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px -z-10 size-24 rounded-br-[1.25rem] border-b-2 border-r-2 border-magenta/70 opacity-70 transition-opacity duration-500 group-hover:opacity-100 [mask-image:linear-gradient(135deg,transparent_45%,#000)]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-16 -z-10 size-40 rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.28),transparent)]" />

      <div className="flex items-start justify-between gap-4">
        <span className="grid size-14 place-items-center rounded-xl bg-magenta/[0.12] text-magenta ring-1 ring-magenta/50 shadow-[0_0_24px_-6px_rgba(202,14,223,0.6)]">
          <Icon aria-hidden="true" className="size-7" strokeWidth={1.5} />
        </span>
        <span className="text-[2.4rem] font-semibold leading-none tracking-[-0.03em] text-magenta">{String(n).padStart(2, "0")}</span>
      </div>

      <h3 id={`${s.slug}-title`} className="mt-5 text-[1.35rem] font-semibold leading-tight tracking-[-0.015em] text-white">
        {s.title}
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-paper/75">{s.text}</p>

      <ul className="mt-5 space-y-2.5">
        {s.items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[15px] leading-snug text-paper/90">
            <CircleCheck aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-magenta" strokeWidth={2} />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function ServicesPage() {
  return (
    <main className="bg-charcoal text-paper">
      {/* What we do */}
      <Reveal as="section" tone="dark" label="What we do" className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[30vw] -left-[20vw] size-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.12),transparent)]" />
        <div className={`relative ${gutter} pb-16 pt-32 sm:pt-36 lg:pb-24 lg:pt-36`}>
          <div className="flex items-center gap-6">
            <h1 data-split className="text-[clamp(2.1rem,3.6vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">
              What We Do
            </h1>
            <span data-reveal aria-hidden="true" className="h-0.5 w-16 rounded-full bg-magenta" />
          </div>
          <p data-reveal className="mt-3 max-w-xl text-[16px] leading-relaxed text-paper/75">
            A complete range of construction services to turn your vision into reality.
          </p>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
            {services.map((s, i) => (
              <li key={s.slug} data-reveal>
                <ServiceCard n={i + 1} s={s} />
              </li>
            ))}
          </ul>

          {/* Closing banner */}
          <div
            data-reveal
            className="mt-14 flex flex-col gap-6 rounded-[1.25rem] bg-gradient-to-r from-white/[0.06] to-magenta/[0.08] p-6 ring-1 ring-white/15 sm:p-8 md:flex-row md:items-center md:gap-8 lg:mt-20 lg:px-12"
          >
            <HardHat aria-hidden="true" className="size-14 shrink-0 text-magenta" strokeWidth={1.25} />
            <span aria-hidden="true" className="hidden h-14 w-px bg-magenta/60 md:block" />
            <div className="flex-1">
              <h2 className="text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold leading-tight tracking-[-0.02em] text-white">Planning a Construction Project?</h2>
              <p className="mt-1.5 text-[16px] leading-relaxed text-paper/80 lg:text-[17px]">Let&apos;s discuss your requirements and build it together.</p>
            </div>
            <Link
              href="/contact"
              className="group inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-magenta px-6 text-[15px] font-medium tracking-wide text-white shadow-[0_12px_40px_-12px_rgba(202,14,223,0.9)] transition-colors duration-300 hover:bg-magenta-deep"
            >
              Contact Bhairav Group
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </Reveal>
    </main>
  );
}
