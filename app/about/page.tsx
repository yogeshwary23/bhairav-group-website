import type { Metadata } from "next";
import Image from "next/image";
import { Building2, DraftingCompass, Handshake, HardHat, House, ShieldCheck, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Eyebrow, gutter } from "@/components/ui/primitives";
import { site } from "@/lib/content";
import type { StaticImageData } from "next/image";
import aboutPhoto from "@/public/images/about.png";
import siteImg from "@/public/images/expertise/structural.webp";
import interiorImg from "@/public/images/expertise/interior-finishing.webp";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Bhairav Group is a construction company in Maharashtra, India, working across residential, commercial and civil construction with a focus on quality, design and long-term value.",
};

/**
 * Hero photograph: a real, completed Bhairav Group project. None has been supplied yet,
 * so the frame shows a placeholder. To add one, import it and set e.g.
 *   { src: photo, alt: "Completed residence by Bhairav Group in …" }
 */
const projectPhoto: { src: StaticImageData; alt: string } | null = {
  src: aboutPhoto,
  alt: "A modern two-storey house at dusk with stone-clad walls, timber accents, a glass-railed balcony and a landscaped front garden",
};

const highlights: { icon: LucideIcon; label: string }[] = [
  { icon: House, label: "Residential Construction" },
  { icon: Building2, label: "Commercial Construction" },
  { icon: HardHat, label: "Civil Engineering" },
];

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
      {/* 01 — Hero */}
      <Reveal as="section" tone="dark" label="About Bhairav Group" className="relative overflow-hidden">
        <div aria-hidden="true" className="sheet-grid pointer-events-none absolute inset-0 text-white/[0.03]" />
        <div className={`relative ${gutter} grid items-center gap-12 pb-16 pt-32 sm:pt-36 lg:grid-cols-12 lg:gap-8 lg:pb-20 lg:pt-36 xl:gap-12`}>
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <Eyebrow n="01" className="opacity-90">
                About Bhairav Group
              </Eyebrow>
              <span data-reveal aria-hidden="true" className="h-px w-10 bg-magenta" />
            </div>
            <h1 data-split className="mt-6 text-[clamp(2.75rem,5vw,5.25rem)] font-light leading-[0.98] tracking-[-0.045em] text-white">
              Built with vision.
              <br />
              Created for <span className="font-semibold text-magenta">generations.</span>
            </h1>
            <p data-reveal className="mt-7 max-w-xl text-[17px] leading-relaxed text-paper/80 lg:text-[18px]">
              Bhairav Group is a construction company in Maharashtra, India, working across residential, commercial and civil construction with a focus on quality, design and long-term value.
            </p>
            <div data-reveal className="mt-8 border-l-2 border-magenta pl-5">
              <p className="text-[16px] text-paper/80 lg:text-[17px]">Our tagline and our promise —</p>
              <p className="mt-1 text-[clamp(1.35rem,1.9vw,1.6rem)] font-medium capitalize tracking-[-0.015em] text-magenta">{site.tagline}.</p>
            </div>
          </div>

          <div className="relative lg:col-span-7">
            {/* Layered, slightly angled frame */}
            <div className="relative mx-auto max-w-[640px] lg:mr-[clamp(5rem,13vw,12rem)] lg:max-w-none">
              <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.35),transparent)] blur-3xl" />
              <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-4 -rotate-3 rounded-[2rem] bg-gradient-to-br from-magenta/25 to-magenta/5 ring-1 ring-magenta/50 sm:translate-x-5 sm:translate-y-6" />
              <figure className="photo-in relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-graphite shadow-[0_30px_80px_-35px_rgba(0,0,0,0.9)] ring-1 ring-magenta/70">
                {projectPhoto ? (
                  <Image src={projectPhoto.src} alt={projectPhoto.alt} fill preload quality={72} placeholder="blur" sizes="(min-width: 1024px) 46vw, (min-width: 640px) 640px, 100vw" className="object-cover" />
                ) : (
                  /* Slot for a real Bhairav Group project photograph (none supplied yet). */
                  <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(160deg,#2a1631_0%,#17111b_70%)]">
                    <div aria-hidden="true" className="sheet-grid absolute inset-0 text-white/[0.05]" />
                    <div className="relative flex flex-col items-center gap-3 px-6 text-center">
                      <span className="grid size-16 place-items-center rounded-2xl bg-magenta/15 text-magenta ring-1 ring-magenta/40">
                        <House className="size-8" strokeWidth={1.25} aria-hidden="true" />
                      </span>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/60">Project photograph coming soon</p>
                    </div>
                  </div>
                )}
              </figure>
            </div>

            {/* Floating service highlights */}
            <ul className="relative mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:w-[clamp(13rem,17vw,15.5rem)] lg:-translate-y-[40%] lg:grid-cols-1">
              {highlights.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  data-reveal
                  className="flex items-center gap-3.5 rounded-2xl bg-[#1b1220]/80 p-3 pr-4 ring-1 ring-white/12 backdrop-blur-md transition-[translate,box-shadow] duration-300 hover:-translate-x-1 hover:ring-magenta/60 hover:shadow-[0_10px_30px_-12px_rgba(202,14,223,0.6)] motion-reduce:transition-none motion-reduce:hover:translate-x-0"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-magenta/20 text-magenta ring-1 ring-magenta/40">
                    <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="text-[15px] font-medium leading-snug text-white">{label}</span>
                </li>
              ))}
            </ul>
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
