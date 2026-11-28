import type { Metadata } from "next";
import Image from "next/image";
import { BadgeCheck, DraftingCompass, GraduationCap, Handshake, House, ShieldCheck, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Eyebrow, gutter } from "@/components/ui/primitives";
import { site } from "@/lib/content";
import siteImg from "@/public/images/expertise/structural.webp";
import interiorImg from "@/public/images/expertise/interior-finishing.webp";
import founderPhoto from "@/public/images/owner-rushikesh-bhapkar.jpg";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Bhairav Group is a construction company in Maharashtra, India, working across residential, commercial and civil construction with a focus on quality, design and long-term value.",
};

/** Shared small mono chip for stock photographs. */
const photoChip =
  "absolute bottom-3 left-3 rounded-full bg-black/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/20";

const steps = [
  { t: "Brief & survey", d: "Your needs, plot, budget and timeline, agreed in writing." },
  { t: "Design & estimate", d: "Plans, elevations, structure and costs settled on paper." },
  { t: "Stage-wise build", d: "Each stage inspected before the next one begins." },
  { t: "Clean handover", d: "Joint walk-through, closed snag list, every document handed over." },
];

const differentiators: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: DraftingCompass, title: "Thoughtful Planning", text: "Practical designs and smart space planning for better living." },
  { icon: ShieldCheck, title: "Quality-Focused Construction", text: "Reliable materials and construction standards." },
  { icon: Handshake, title: "Client-Centred Approach", text: "Clear communication and solutions tailored to your needs." },
  { icon: House, title: "Personalised Architecture", text: "Functional, modern and region-appropriate designs." },
];

/** Founder & Owner. Facts as supplied by the company; do not add unverified claims. */
const founder = {
  name: "Rushikesh Vasantrao Bhapkar",
  credentials: [
    { icon: GraduationCap, label: "BE – Civil Engineer" },
    { icon: BadgeCheck, label: "Government Registered Civil Works Contractor" },
  ] as { icon: LucideIcon; label: string }[],
  intro: [
    "Bhairav Group was founded by Rushikesh Vasantrao Bhapkar, a Civil Engineering professional and Government Registered Civil Works Contractor, with a vision to deliver reliable, quality-driven and professionally managed construction solutions.",
    "As the Founder & Owner of Bhairav Group, he leads the company with a strong focus on engineering quality, practical planning, transparent communication and dependable execution.",
    "His vision is to build lasting relationships through quality construction work, responsible project management and a commitment to turning every client's vision into reality.",
  ],
};

const vision = [
  {
    k: "Our vision",
    h: "To be the name Maharashtra trusts to build the home it actually asked for.",
    d: "Buildings designed around the people who use them, built to last for generations, and delivered with complete transparency.",
  },
  {
    k: "Our mission",
    h: "To plan carefully, build honestly and finish beautifully, on every project, at every scale.",
    d: "By listening first, settling decisions on paper, inspecting every stage on site, and keeping clients informed from survey to keys.",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-charcoal text-paper">
      {/* 01 — Meet the founder (first section, directly under the header) */}
      <Reveal as="section" tone="dark" label="Meet the founder" className="relative overflow-hidden">
        <div aria-hidden="true" className="sheet-grid pointer-events-none absolute inset-0 text-white/[0.03]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-[25vw] top-1/2 size-[70vw] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.14),transparent)] lg:size-[50vw]" />
        <div className={`relative ${gutter} grid items-center gap-12 pb-16 pt-32 sm:pt-36 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-36 xl:gap-16`}>
          {/* Portrait: above the fold now, so it loads first and eases in with CSS (no JS wait). */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[420px]">
              <div aria-hidden="true" className="absolute inset-0 -translate-x-3 translate-y-4 -rotate-2 rounded-[1.75rem] bg-gradient-to-br from-magenta/25 to-magenta/5 ring-1 ring-magenta/50 sm:-translate-x-4 sm:translate-y-5" />
              <figure className="photo-in relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-graphite shadow-[0_30px_80px_-35px_rgba(0,0,0,0.9)] ring-1 ring-magenta/60">
                <Image
                  src={founderPhoto}
                  alt={`${founder.name}, Founder & Owner of Bhairav Group`}
                  fill
                  preload
                  quality={72}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 420px, (min-width: 640px) 340px, 300px"
                  className="object-cover object-[50%_22%]"
                />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" />
                <figcaption className="absolute bottom-4 left-4 rounded-full bg-black/55 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/90 ring-1 ring-white/20">
                  Founder &amp; Owner
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Introduction */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <Eyebrow n="01" className="opacity-90">
                Meet the founder
              </Eyebrow>
              <span data-reveal aria-hidden="true" className="h-px w-10 bg-magenta" />
            </div>
            <h1 data-split className="mt-5 text-[clamp(2.4rem,4.2vw,4rem)] font-light leading-[1.02] tracking-[-0.04em] text-white">
              The Vision Behind <span className="font-semibold text-magenta">Bhairav Group</span>
            </h1>

            <div data-reveal className="mt-8">
              <h2 className="text-[clamp(1.4rem,2vw,1.75rem)] font-medium leading-tight tracking-[-0.015em] text-white">{founder.name}</h2>
              <p className="mt-1.5 text-[15px] font-medium text-magenta lg:text-[16px]">Founder &amp; Owner</p>
            </div>

            <ul data-reveal className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
              {founder.credentials.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 rounded-full bg-white/[0.04] py-1.5 pl-1.5 pr-4 ring-1 ring-white/12">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-magenta/15 text-magenta ring-1 ring-magenta/35">
                    <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="text-[14px] leading-snug text-paper/85">{label}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 max-w-2xl space-y-4 text-[16px] leading-relaxed text-paper/75 lg:text-[17px]">
              {founder.intro.map((para) => (
                <p key={para.slice(0, 24)} data-reveal>
                  {para}
                </p>
              ))}
            </div>

            <p data-reveal className="mt-8 border-l-2 border-magenta pl-5 text-[clamp(1.25rem,1.8vw,1.5rem)] font-medium tracking-[-0.015em] text-white">
              Building with Purpose. <span className="text-magenta">Delivering with Trust.</span>
            </p>
          </div>
        </div>
      </Reveal>

      <div className={gutter}>
        <hr className="border-white/10" />
      </div>

      {/* 02 — Our approach */}
      <Reveal as="section" tone="dark" label="Our approach">
        <div className={`${gutter} py-16 lg:py-24`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-4">
              <Eyebrow n="02">Our approach</Eyebrow>
              <h2 data-split className="mt-5 text-[clamp(2.25rem,3.6vw,3.5rem)] font-light leading-[1] tracking-[-0.035em] text-white">
                Our approach
              </h2>
              <p data-reveal className="mt-5 max-w-sm text-[16px] leading-relaxed text-paper/75">
                A transparent, step-by-step process from planning to handover, with focus on safety, quality and timely execution.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:gap-5">
              {[
                { img: siteImg, alt: "Workers tying steel reinforcement for RCC columns on a slab of rebar mesh at an Indian construction site" },
                { img: interiorImg, alt: "A finished Indian living room with a panelled TV wall, false-ceiling lighting and tiled floor" },
              ].map((p) => (
                <figure key={p.alt} data-reveal className="group relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-graphite ring-1 ring-white/10">
                  <Image
                    src={p.img}
                    alt={p.alt}
                    fill
                    quality={72}
                    placeholder="blur"
                    sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <figcaption className={photoChip}>illustrative photograph</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} data-reveal className="bg-charcoal p-6 lg:p-7">
                <span className="font-mono text-[11px] tracking-[0.18em] text-magenta">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-[1.2rem] font-light tracking-[-0.01em] text-white">{s.t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-paper/65">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <div className={gutter}>
        <hr className="border-white/10" />
      </div>

      {/* 03 — What makes us different */}
      <Reveal as="section" tone="dark" label="What makes us different" className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[35vw] -right-[20vw] size-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.14),transparent)]" />
        <div className={`relative ${gutter} py-16 lg:py-24`}>
          <Eyebrow n="03">Why Bhairav Group</Eyebrow>
          <div className="mt-5 flex items-center gap-6">
            <h2 data-split className="text-[clamp(2.25rem,3.6vw,3.5rem)] font-light leading-[1] tracking-[-0.035em] text-white">
              What makes us different?
            </h2>
            <span data-reveal aria-hidden="true" className="hidden h-px w-12 bg-magenta sm:block" />
          </div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-5">
            {differentiators.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                data-reveal
                className="group rounded-[1.25rem] bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 ring-1 ring-white/10 transition-[box-shadow,transform] duration-500 ease-out hover:-translate-y-1 hover:ring-magenta/40 motion-reduce:transition-none lg:p-7"
              >
                <Icon aria-hidden="true" className="size-10 text-magenta" strokeWidth={1.4} />
                <h3 className="mt-8 text-[1.3rem] font-medium leading-tight tracking-[-0.015em] text-white">{title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-paper/70">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      {/* 04 — Vision & mission */}
      <Reveal as="section" tone="dark" label="Vision and mission">
        <div className={`${gutter} pb-16 lg:pb-24`}>
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
            {vision.map((b, i) => (
              <div key={b.k} data-reveal className="rounded-[1.25rem] p-7 ring-1 ring-white/10 lg:p-10">
                <Eyebrow n={`0${i + 4}`} reveal={false}>
                  {b.k}
                </Eyebrow>
                <h2 className="mt-6 max-w-[24ch] text-[clamp(1.6rem,2.4vw,2.3rem)] font-light leading-[1.12] tracking-[-0.025em] text-white">{b.h}</h2>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-paper/65">{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Closing brand statement */}
      <Reveal as="section" tone="dark" label="Our promise" className="relative overflow-hidden border-t border-white/10">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[45vw] left-1/2 size-[95vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.22),transparent)]" />
        <div className={`relative ${gutter} flex flex-col items-center py-24 text-center lg:py-36`}>
          <Eyebrow>Our promise</Eyebrow>
          <p data-split className="mt-6 text-[clamp(2.6rem,8vw,8rem)] font-light capitalize leading-[0.95] tracking-[-0.045em] text-white">
            {site.tagline}
            <span className="text-magenta">.</span>
          </p>
          <p data-reveal className="mt-8 max-w-lg text-[16px] leading-relaxed text-paper/70">
            Tell us about your plot, your plans and your budget. We&apos;ll take it from the first survey to the final key.
          </p>
        </div>
      </Reveal>
    </main>
  );
}
