import { Reveal } from "@/components/motion/Reveal";
import { site } from "@/lib/content";
import { Eyebrow, gutter } from "./primitives";

/** Closing call to action (used on the Projects page). */
export function CtaBand({ title = "Let's build what you asked for", note }: { title?: string; note?: string }) {
  return (
    <Reveal as="section" tone="dark" label="Start your project" className="relative overflow-hidden bg-charcoal text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-[40vw] left-1/2 size-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(202,14,223,0.22),transparent)]" />
      <div className={`relative ${gutter} py-28 lg:py-40`}>
        <Eyebrow>{site.tagline}</Eyebrow>
        <h2 data-split className="mt-6 max-w-[14ch] text-[clamp(2.75rem,8vw,8.5rem)] font-light leading-[0.92] tracking-[-0.045em] text-white">
          {title}
        </h2>
        <p data-reveal className="mt-12 max-w-md text-[16px] leading-relaxed text-paper/75">
          {note ?? "Tell us about your plot, your plans and your budget. We'll take it from the first survey to the final key."}
        </p>
      </div>
    </Reveal>
  );
}
