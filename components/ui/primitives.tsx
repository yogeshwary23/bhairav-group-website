import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

/** Mono eyebrow: "02 — the build". */
export function Eyebrow({ n, children, className = "", reveal = true }: { n?: string; children: ReactNode; className?: string; reveal?: boolean }) {
  return (
    <p data-reveal={reveal || undefined} className={`font-mono text-[11px] uppercase tracking-[0.18em] opacity-70 ${className}`}>
      {n && <span className="text-magenta opacity-100">{n}</span>}
      {n && " — "}
      {children}
    </p>
  );
}

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "ghost-dark" | "ghost-light";
  className?: string;
};

/** Pill link. Internal routes use next/link; tel:, mailto: and external links use <a>. */
export function ButtonLink({ href, children, variant = "solid", className = "" }: ButtonProps) {
  const styles = {
    solid: "bg-magenta text-white hover:bg-magenta-deep",
    "ghost-dark": "text-paper ring-1 ring-white/25 hover:bg-white/10",
    "ghost-light": "text-ink ring-1 ring-ink/20 hover:bg-ink/[0.05]",
  }[variant];
  const cls = `group inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-6 text-[14px] tracking-wide transition-colors duration-300 ${styles} ${className}`;
  const inner = (
    <>
      {children}
      <ArrowUpRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
    </>
  );
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {inner}
    </a>
  );
}

/** A value that may still be a [placeholder]; placeholders render greyed. */
/** Small tag that marks demonstration / proposed content. */
export function DemoTag({ children = "demonstration", tone = "light" }: { children?: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ring-1 ${
        tone === "dark" ? "bg-black/40 text-white/90 ring-white/20 backdrop-blur-md" : "bg-white text-ink/75 ring-ink/12"
      }`}
    >
      <span className="size-1 rounded-full bg-magenta" />
      {children}
    </span>
  );
}

/** Horizontal page gutter used everywhere. */
export const gutter = "px-4 sm:px-6 lg:px-10";
