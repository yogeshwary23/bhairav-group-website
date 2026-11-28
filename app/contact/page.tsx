import type { Metadata } from "next";
import { ArrowUpRight, Building2, FilePenLine, GraduationCap, HardHat, Layers, Mail, MapPin, MessageCircle, MessagesSquare, Phone, User, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { gutter } from "@/components/ui/primitives";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Contact Bhairav Group, Govt Registered Civil Works Contractor, Loni Bhapkar, Baramati, Pune – 413110. Send a project inquiry or email contact@bhairavgroup.com.",
};

/** Contact values stay white; the underline marks them as links. */
const valueLink = "text-white underline decoration-white/35 underline-offset-4 transition-colors hover:decoration-magenta";

const iconTile = "grid shrink-0 place-items-center rounded-xl bg-magenta/[0.14] text-magenta ring-1 ring-magenta/25";

function InfoRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center gap-4 border-t border-white/10 py-2.5">
      <span className={`${iconTile} size-10`}>
        <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper/60">{label}</p>
        <div className="mt-0.5 text-[15.5px] leading-snug text-white">{children}</div>
      </div>
    </div>
  );
}

const reasons: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: MessageCircle, title: "Direct Communication", text: "Discuss your construction requirements directly with our team." },
  { icon: Layers, title: "Practical Project Understanding", text: "Share your plot, plans, requirements and expectations." },
  { icon: HardHat, title: "Construction-Focused Approach", text: "Discuss residential, commercial and civil construction needs." },
];

export default function ContactPage() {
  const { contact } = site;
  return (
    <main className="relative bg-[linear-gradient(180deg,#131115_0%,#191220_50%,#131115_100%)] text-paper">
      <div aria-hidden="true" className="sheet-grid pointer-events-none absolute inset-x-0 top-0 h-[900px] text-white/[0.03] [mask-image:linear-gradient(180deg,#000_40%,transparent)]" />

      {/* Details + form: two equal-height panels directly below the header */}
      <Reveal as="section" tone="dark" label="Contact Bhairav Group" className="relative">
        <h1 className="sr-only">Contact Bhairav Group</h1>
        <div className={`${gutter} grid gap-6 pb-16 pt-28 sm:pt-30 lg:grid-cols-12 lg:items-stretch lg:gap-6 lg:pb-20 lg:pt-30`}>
          <aside
            data-reveal
            aria-labelledby="get-in-touch"
            className="relative flex flex-col overflow-hidden rounded-[1.25rem] bg-gradient-to-b from-[#24152b] to-[#17111b] p-5 ring-1 ring-magenta/35 sm:p-6 lg:col-span-5 lg:px-7 lg:py-6"
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-magenta via-magenta/60 to-transparent" />
            <div className="flex items-center gap-4 pb-4">
              <span className={`${iconTile} size-12`}>
                <MessagesSquare className="size-6" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h2 id="get-in-touch" className="text-[1.6rem] font-semibold tracking-[-0.02em] text-white">
                Get in Touch
              </h2>
            </div>
            <div className="flex flex-1 flex-col">
              <InfoRow icon={Building2} label="Company">
                <span className="font-semibold">{contact.company}</span>
              </InfoRow>
              <InfoRow icon={User} label="Contact person">
                {contact.owner}
              </InfoRow>
              <InfoRow icon={Phone} label="Contact number">
                <a href={`tel:${contact.phone}`} className={valueLink}>
                  {contact.phone}
                </a>
              </InfoRow>
              <InfoRow icon={GraduationCap} label="Qualification">
                {contact.qualification}
              </InfoRow>
              <InfoRow icon={HardHat} label="Professional details">
                {contact.registrationShort}
              </InfoRow>
              <InfoRow icon={Mail} label="Email">
                <a href={`mailto:${contact.email}`} className={`${valueLink} break-all`}>
                  {contact.email}
                </a>
              </InfoRow>
              <InfoRow icon={MapPin} label="Address">
                <address className="not-italic">
                  House No 283/1, Loni Bhapkar,
                  <br />
                  Baramati, Pune – 413110,
                  <br />
                  Maharashtra, India.
                </address>
              </InfoRow>
            </div>
          </aside>

          <div data-reveal className="flex flex-col rounded-[1.25rem] bg-[#f5f1ea] p-5 text-ink shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] sm:p-7 lg:col-span-7 lg:px-8 lg:py-6">
            <div className="mb-4 flex items-center gap-4 border-b border-ink/10 pb-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-magenta/10 text-magenta ring-1 ring-magenta/20">
                <FilePenLine className="size-6" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[clamp(1.35rem,1.9vw,1.7rem)] font-semibold leading-tight tracking-[-0.02em]">Tell Us About Your Project</h2>
                <p className="mt-1 text-[14.5px] leading-snug text-ink/70">Share a few details about your project so we can understand your requirements.</p>
              </div>
            </div>
            <EnquiryForm />
          </div>
        </div>
      </Reveal>

      {/* Why connect */}
      <Reveal as="section" tone="dark" label="Why connect with Bhairav Group">
        <div className={`${gutter} pb-14 lg:pb-20`}>
          <div className="flex items-center justify-center gap-5">
            <span data-reveal aria-hidden="true" className="hidden h-0.5 w-14 rounded-full bg-magenta sm:block" />
            <h2 data-reveal className="text-center text-[clamp(1.8rem,3.2vw,2.75rem)] font-semibold leading-tight tracking-[-0.025em] text-white">
              Why Connect With Bhairav Group?
            </h2>
            <span data-reveal aria-hidden="true" className="hidden h-0.5 w-14 rounded-full bg-magenta sm:block" />
          </div>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }, i) => (
              <li
                key={title}
                data-reveal
                className="flex gap-5 rounded-[1.25rem] bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-6 ring-1 ring-white/10 transition-[box-shadow,translate] duration-500 hover:-translate-y-0.5 hover:ring-magenta/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className={`${iconTile} size-14`}>
                  <Icon className="size-7" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <span className="text-[1.6rem] font-semibold leading-none text-magenta">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1.5 text-[1.2rem] font-semibold leading-snug tracking-[-0.01em] text-white">{title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-paper/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      {/* Location */}
      <Reveal as="section" tone="dark" label="Our location">
        <div className={`${gutter} pb-20 lg:pb-28`}>
          <div data-reveal className="grid overflow-hidden rounded-[1.25rem] bg-gradient-to-r from-[#22152a] to-[#1a1220] ring-1 ring-white/10 lg:grid-cols-12">
            <div className="flex items-center gap-6 p-7 sm:p-9 lg:col-span-5 lg:p-12">
              <MapPin className="size-14 shrink-0 text-magenta" strokeWidth={1.25} aria-hidden="true" />
              <span aria-hidden="true" className="h-20 w-px shrink-0 bg-magenta/50" />
              <div>
                <p className="text-[16px] text-paper/85">Our Location</p>
                <h2 className="mt-1 text-[clamp(1.6rem,2.4vw,2.2rem)] font-semibold leading-tight tracking-[-0.02em] text-white">{contact.company}</h2>
                <p className="mt-2 text-[17px] leading-relaxed text-paper/85">
                  Loni Bhapkar, Baramati, Pune,
                  <br />
                  Maharashtra, India.
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] text-paper/75 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-magenta"
                >
                  Open in Google Maps
                  <ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="relative min-h-[280px] lg:col-span-7">
              <iframe
                title={`Map: ${contact.mapQuery}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&z=14&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0 opacity-90 [filter:grayscale(0.35)_contrast(1.05)]"
              />
            </div>
          </div>
        </div>
      </Reveal>
    </main>
  );
}
