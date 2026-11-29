import { NextResponse, type NextRequest } from "next/server";
import { COMING_SOON_PREVIEW_PATH, comingSoonActive, comingSoonHtml } from "@/lib/coming-soon";

/**
 * TEMPORARY — pre-launch "Coming Soon" mode. It ends by itself at the launch time in
 * lib/coming-soon.ts; remove this file (and lib/coming-soon.ts) after launch.
 *
 * In production, until launch, every page URL is answered with the Coming Soon page.
 * The contact form API, Next.js assets and public files (logo, images, favicon) are
 * excluded by the matcher and keep working. The local dev server keeps the full site;
 * the page can be previewed there at /coming-soon.
 */
export function proxy(request: NextRequest) {
  const production = process.env.NODE_ENV === "production";
  const preview = !production && request.nextUrl.pathname === COMING_SOON_PREVIEW_PATH;
  const active = production && comingSoonActive();

  if (!active && !preview) return NextResponse.next();
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  return new NextResponse(comingSoonHtml, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export const config = {
  // Everything except the API, Next.js internals and files with an extension.
  matcher: ["/((?!api/|_next/|.*\\.[A-Za-z0-9]+$).*)"],
};
