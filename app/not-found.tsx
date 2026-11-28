import { ButtonLink, Eyebrow } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <main data-tone="dark" className="grid min-h-svh place-items-center bg-charcoal px-4 text-paper">
      <div className="text-center">
        <Eyebrow n="404" reveal={false}>page not found</Eyebrow>
        <h1 className="mt-6 text-[clamp(2.5rem,7vw,6rem)] font-light leading-[0.95] tracking-[-0.045em] text-white">This page isn&apos;t built yet</h1>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/contact" variant="ghost-dark">Contact us</ButtonLink>
        </div>
      </div>
    </main>
  );
}
