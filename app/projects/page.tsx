import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { gutter } from "@/components/ui/primitives";
import { CtaBand } from "@/components/ui/sections";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Photographs from Bhairav Group construction sites: residential buildings, roads, water tanks, community structures, and drainage and culvert works.",
};

export default function ProjectsPage() {
  return (
    <main>
      <Reveal as="section" tone="dark" label="Our projects" className="relative bg-[linear-gradient(180deg,#131115_0%,#1a1220_50%,#131115_100%)] text-paper">
        <div aria-hidden="true" className="sheet-grid pointer-events-none absolute inset-x-0 top-0 h-[520px] text-white/[0.03] [mask-image:linear-gradient(180deg,#000_30%,transparent)]" />
        <div className={`relative ${gutter} pb-16 pt-28 sm:pt-32 lg:pb-24`}>
          <header className="max-w-3xl">
            <p data-reveal className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.24em] text-paper/90">
              <span aria-hidden="true" className="h-px w-6 bg-magenta" />
              Our Projects
            </p>
            <h1 data-reveal className="mt-3 text-[clamp(2rem,3.8vw,3.25rem)] font-light leading-[1.05] tracking-[-0.035em] text-white">
              Built Work. <span className="font-semibold text-magenta">Real Results.</span>
            </h1>
            <p data-reveal className="mt-3 text-[16px] leading-relaxed text-paper/80 lg:text-[17px]">
              Explore Bhairav Group&apos;s residential, road and civil construction work.
            </p>
          </header>

          <div className="mt-8">
            <ProjectGallery />
          </div>
        </div>
      </Reveal>

      <CtaBand title="Your project, built as you asked" />
    </main>
  );
}
