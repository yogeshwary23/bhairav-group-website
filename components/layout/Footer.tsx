import Link from "next/link";
import { MapPin } from "lucide-react";
import { LogoPlate } from "@/components/brand/Logo";
import { BackToTop } from "@/components/layout/BackToTop";
import { expertise, site } from "@/lib/content";

function Column({ title, children, className = "", listClassName = "flex flex-col gap-2" }: { title: string; children: React.ReactNode; className?: string; listClassName?: string }) {
  return (
    <div className={className}>
      <h3 className="text-[15px] font-semibold leading-snug text-ink">{title}</h3>
      <div className={`mt-4 text-[14px] font-normal leading-relaxed text-ink/75 ${listClassName}`}>{children}</div>
    </div>
  );
}

const linkCls = "w-fit transition-colors duration-300 hover:text-magenta";

function InstagramIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Compact site footer: brand, navigation, services and contact in one band. */
export function Footer() {
  const { contact } = site;
  return (
    <footer data-tone="light" className="relative border-t border-ink/10 bg-paper text-ink">
      <div className="px-4 pb-6 pt-14 sm:px-6 lg:px-10 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label={`${site.name} — home`} className="block w-fit rounded-2xl">
              <LogoPlate className="w-[clamp(170px,15vw,210px)] rounded-2xl shadow-[0_0_0_1px_rgba(14,14,14,0.06)]" />
            </Link>
            <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-ink/75">
              Luxury architecture and civil construction — from the first survey to the final handover.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-[14px] leading-relaxed text-ink/75">
              <MapPin className="size-4 text-magenta" strokeWidth={1.5} aria-hidden="true" />
              <span className="capitalize">{site.region}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            <Column title="Navigate" className="col-span-2 sm:col-span-1" listClassName="grid grid-cols-2 gap-x-10 gap-y-2 sm:flex sm:flex-col">
              {site.nav.map((item) => (
                <Link key={item.href} href={item.href} className={`${linkCls} capitalize`}>
                  {item.label}
                </Link>
              ))}
            </Column>
            <Column title="Services" className="hidden sm:block">
              {expertise.map((e) => (
                <Link key={e.slug} href={`/expertise#${e.slug}`} className={`${linkCls} first-letter:uppercase`}>
                  {e.title}
                </Link>
              ))}
            </Column>
            <Column title={contact.company} className="col-span-2 sm:col-span-1" listClassName="flex flex-col gap-1">
              <p>{contact.owner}</p>
              <p>({contact.qualificationShort}) {contact.registrationShort}</p>
              <address className="not-italic">{contact.addressShort}</address>
              <p>
                Email:{" "}
                <a href={`mailto:${contact.email}`} className={`${linkCls} underline decoration-ink/25 underline-offset-4 hover:decoration-magenta`}>
                  {contact.email}
                </a>
              </p>
              <p>
                Contact:{" "}
                <a href={`tel:${contact.phone}`} className={`${linkCls} underline decoration-ink/25 underline-offset-4 hover:decoration-magenta`}>
                  {contact.phone}
                </a>
              </p>
              <p>GSTIN: {contact.gstin}</p>
              <p>PAN: {contact.pan}</p>
              {site.social.length > 0 && (
                <div className="flex gap-4 pt-1">
                  {site.social.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="group inline-flex w-fit items-center gap-2 transition-colors duration-300 hover:text-magenta"
                    >
                      <span className="grid size-9 place-items-center rounded-full bg-magenta text-white ring-1 ring-magenta/30 transition-transform duration-300 group-hover:scale-105">
                        <InstagramIcon />
                      </span>
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </Column>
          </div>
        </div>

        <div className="mt-12 grid items-center gap-3 border-t border-ink/10 pt-5 text-[12px] leading-relaxed text-ink/70 sm:grid-cols-[1fr_auto_1fr]">
          <span aria-hidden="true" className="hidden sm:block" />
          <div className="text-center">
            <p>
              © {site.year} {contact.company}. All Rights Reserved.
            </p>
            <p className="mt-1">
              Design &amp; Development by <a href="https://www.yodynix.it.com/" target="_blank" rel="noopener noreferrer" className="text-inherit no-underline hover:text-inherit">YODYNIX</a>. All Rights Reserved.
            </p>
          </div>
          <div className="flex justify-center sm:justify-end">
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
