import Image, { type StaticImageData } from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink, DemoTag, Eyebrow, gutter } from "@/components/ui/primitives";
import { principles, site } from "@/lib/content";
import residentialImg from "@/public/images/expertise/residential.webp";
import commercialImg from "@/public/images/expertise/commercial.webp";
import civilImg from "@/public/images/expertise/civil-engineering.webp";
import structuralImg from "@/public/images/expertise/structural.webp";
import planningImg from "@/public/images/expertise/architectural-planning.webp";
import finishingImg from "@/public/images/expertise/interior-finishing.webp";

type CardData = { title: string; text: string; image: StaticImageData; alt: string };

/**
 * Display-only photographic card for the Expertise grid: no link, no button affordance — just a slow, subtle zoom
 * on hover. Fixed heights per breakpoint keep every card identical and
 * prevent layout shift while the (lazy-loaded) photograph arrives.
 */
function PhotoCard({ n, card }: { n: number; card: CardData }) {
  return (
    <article className="group relative isolate h-[240px] overflow-hidden rounded-2xl bg-graphite sm:h-[260px] lg:h-[280px] 2xl:h-[300px]">
      <Image
        src={card.image}
        alt={card.alt}
        fill
        quality={72}
        placeholder="blur"
        sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
        className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 from-10% via-black/45 via-45% to-black/0 to-75%" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col p-5">
        <span className="font-mono text-[11px] tracking-[0.18em] text-magenta">{String(n).padStart(2, "0")}</span>
        <h3 className="mt-1.5 text-[1.35rem] font-light leading-tight tracking-[-0.02em] text-white lg:text-[1.45rem]">{card.title}</h3>
        <p className="mt-1.5 line-clamp-2 max-w-[36ch] text-[14px] leading-snug text-white/80">{card.text}</p>
      </div>
    </article>
  );
}

function CardGrid({ cards }: { cards: CardData[] }) {
  return (
    <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
      {cards.map((c, i) => (
        <li key={c.title}>
          <PhotoCard n={i + 1} card={c} />
        </li>
      ))}
    </ul>
  );
}

/** Home-page service cards (stock photography; sources in public/images/expertise/CREDITS.md). */
const services: CardData[] = [
  {
    title: "Residential Construction",
    text: "Modern homes, independent houses and residential buildings designed for your family.",
    image: residentialImg,
    alt: "The stone-clad entrance of a modern Indian home at dusk, with a teak door, warm lighting and wide granite steps",
  },
  {
    title: "Commercial Construction",
    text: "Shops, commercial complexes and business spaces built with quality and precision.",
    image: commercialImg,
    alt: "A modern commercial building facade with blue glazing, grey cladding and a projecting roof edge against a clear sky",
  },
  {
    title: "Civil Engineering",
    text: "Reliable civil engineering and infrastructure solutions for developing communities.",
    image: civilImg,
    alt: "Concrete piers and deck of a road bridge over a river in India, seen from below",
  },
  {
    title: "Structural Construction",
    text: "Strong foundations, RCC structures, columns and slabs built for long-term durability.",
    image: structuralImg,
    alt: "Workers tying steel reinforcement for RCC columns on a slab of rebar mesh at a construction site",
  },
  {
    title: "Architectural Planning",
    text: "House layouts, elevations and 3D designs planned before construction begins.",
    image: planningImg,
    alt: "An architect drawing a floor plan with a ruler, surrounded by layouts and elevation drawings",
  },
  {
    title: "Interior & Exterior Finishing",
    text: "Beautiful finishing, modern interiors and exterior details completed with care.",
    image: finishingImg,
    alt: "A finished Indian living room with a panelled TV wall, false-ceiling lighting and tiled floor",
  },
];

/** Expertise overview: six compact, display-only photographic service cards. */
export function ExpertiseOverview() {
  return (
    <Reveal as="section" tone="dark" label="Our expertise" className="bg-charcoal text-paper">
      <div className={`${gutter} py-20 lg:py-28`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div>
            <Eyebrow className="text-paper">Our expertise</Eyebrow>
            <h2 data-split className="mt-5 text-[clamp(2.6rem,6vw,6rem)] font-light leading-[0.92] tracking-[-0.045em] text-white">
              what we build
            </h2>
          </div>
          <div data-reveal className="flex flex-col items-start gap-4 lg:items-end">
            <DemoTag tone="dark">proposed service categories</DemoTag>
            <p className="max-w-md text-[15px] leading-relaxed text-paper/80 lg:text-right">
              Six areas of work, from a single home to a complete commercial building, tailored for Maharashtra&apos;s growing towns and villages.
            </p>
          </div>
        </div>

        <CardGrid cards={services} />

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-[12px] leading-relaxed text-paper/60">
            Illustrative stock photographs from Pexels, not {site.name} projects.
          </p>
          <ButtonLink href="/expertise" variant="ghost-dark" className="shrink-0 self-start sm:self-auto">
            All services
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  );
}

/** Why choose us. */
export function WhyUs() {
  return (
    <Reveal as="section" tone="light" label="Why choose us" className="border-t border-ink/10 bg-[#ece8e1] text-ink">
      <div className={`${gutter} py-24 lg:py-32`}>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Why choose us</Eyebrow>
            <h2 data-split className="mt-6 text-[clamp(2.5rem,5.5vw,5.5rem)] font-light leading-[0.95] tracking-[-0.04em]">
              how we work, and why it matters
            </h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-3xl bg-ink/10 sm:grid-cols-2 lg:col-span-7">
            {principles.map((p, i) => (
              <div key={p.title} data-reveal className="bg-[#ece8e1] p-7 lg:p-10">
                <span className="font-mono text-[11px] tracking-[0.18em] text-magenta">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-[clamp(1.4rem,2vw,1.9rem)] font-light leading-tight tracking-[-0.02em]">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
