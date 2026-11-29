/**
 * TEMPORARY — pre-launch "Coming Soon" mode (see proxy.ts).
 *
 * While COMING_SOON_ENABLED is true, every public page URL in production is answered
 * with the self-contained page below. The full website (pages, components, assets,
 * /api/enquiry) stays in the codebase untouched and is served again as soon as this
 * is switched off.
 *
 * It switches off by itself at COMING_SOON_UNTIL (midnight IST on 1 December 2026):
 * from that moment every request gets the full website, with no deploy needed.
 * To launch earlier, set COMING_SOON_ENABLED to false (or delete this file and
 * proxy.ts), then build and deploy.
 */
export const COMING_SOON_ENABLED = true;

/** Official launch: 1 December 2026, 00:00 India Standard Time (UTC+05:30). */
export const COMING_SOON_UNTIL = Date.parse("2026-12-01T00:00:00+05:30");

/** True while the Coming Soon page should be shown instead of the website. */
export function comingSoonActive(now = Date.now()) {
  return COMING_SOON_ENABLED && now < COMING_SOON_UNTIL;
}

/** Local preview of this page while the dev server keeps serving the full site. */
export const COMING_SOON_PREVIEW_PATH = "/coming-soon";

const LOGO = { src: "/brand/bhairav-group-logo.png", width: 579, height: 377 };
const EMAIL = "contact@bhairavgroup.com";

export const comingSoonHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Bhairav Group — Coming Soon · 01 December 2026</title>
<meta name="description" content="Bhairav Group — Government Registered Civil Works Contractor. Our official website launches on 01 December 2026.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#111113">
<link rel="icon" href="/favicon.ico">
<link rel="preload" as="image" href="${LOGO.src}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap">
<style>
  :root {
    --charcoal: #111113;
    --graphite: #1c1c20;
    --magenta: #ca0edf;
    --paper: #f5f2ed;
    --ease: cubic-bezier(0.16, 1, 0.3, 1);
  }
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    min-height: 100svh;
    background: var(--charcoal);
    color: #fff;
    font-family: "Outfit", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* Backdrop: faint blueprint grid + slow magenta glow. */
  .bg { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
  .grid {
    position: absolute; inset: -2px;
    background-image:
      linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px);
    background-size: 64px 64px;
    -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 45%, #000 20%, transparent 75%);
            mask-image: radial-gradient(ellipse 70% 60% at 50% 45%, #000 20%, transparent 75%);
  }
  .glow {
    position: absolute; left: 50%; top: 42%;
    width: min(900px, 140vw); aspect-ratio: 1;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle, rgba(202,14,223,0.22) 0%, rgba(202,14,223,0.07) 38%, transparent 66%);
    animation: breathe 9s ease-in-out infinite;
  }
  .floor {
    position: absolute; inset: auto 0 0 0; height: 40%;
    background: linear-gradient(180deg, transparent, rgba(0,0,0,0.55));
  }

  main {
    position: relative;
    min-height: 100svh;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: max(28px, env(safe-area-inset-top)) 20px max(22px, env(safe-area-inset-bottom));
    text-align: center;
  }

  .logo {
    display: block; width: clamp(140px, 15vw, 190px);
    border-radius: 16px; overflow: hidden; background: #fff;
    box-shadow: 0 24px 60px -24px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.08);
  }
  .logo img { display: block; width: 100%; height: auto; }

  .eyebrow {
    margin: clamp(22px, 3.6vh, 38px) 0 0;
    display: inline-flex; align-items: center; gap: 12px;
    font-size: 12px; font-weight: 500; letter-spacing: 0.32em; text-transform: uppercase;
    color: var(--magenta);
  }
  .eyebrow::before, .eyebrow::after { content: ""; width: 28px; height: 1px; background: currentColor; opacity: 0.7; }

  h1 {
    margin: 18px 0 0;
    max-width: 14ch;
    font-size: clamp(2.5rem, 7.2vw, 5.6rem);
    font-weight: 300; line-height: 1.02; letter-spacing: -0.035em;
  }
  h1 .accent { color: var(--magenta); }

  .brand {
    margin: clamp(22px, 3.5vh, 30px) 0 0;
    font-size: clamp(0.95rem, 1.6vw, 1.15rem); font-weight: 600;
    letter-spacing: 0.42em; text-transform: uppercase;
    padding-left: 0.42em; /* balance the trailing letter-spacing */
  }
  .tagline {
    margin: 10px 0 0;
    max-width: 36rem;
    font-size: clamp(0.98rem, 1.7vw, 1.12rem); font-weight: 300; line-height: 1.6;
    text-wrap: balance;
    color: rgba(245,242,237,0.72);
  }

  .launch {
    margin: clamp(22px, 4vh, 40px) 0 0;
    position: relative;
    padding: 22px clamp(22px, 5vw, 44px) 20px;
    border-radius: 20px;
    background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1), 0 30px 80px -40px rgba(202,14,223,0.55);
    -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  }
  .launch::before {
    content: ""; position: absolute; left: 50%; top: -1px; width: 56%; height: 2px;
    transform: translateX(-50%);
    background: linear-gradient(90deg, transparent, var(--magenta), transparent);
  }
  .launch-label {
    margin: 0;
    font-size: 12px; font-weight: 500; letter-spacing: 0.28em; text-transform: uppercase;
    color: rgba(245,242,237,0.6);
  }
  .launch-date {
    margin: 10px 0 0;
    display: block;
    font-size: clamp(1.9rem, 5.4vw, 3.4rem); font-weight: 500;
    letter-spacing: 0.08em; line-height: 1.05; white-space: nowrap;
  }
  .launch-date span { color: var(--magenta); }

  .reg {
    margin: clamp(20px, 3.4vh, 30px) 0 0;
    display: inline-flex; align-items: center; gap: 10px;
    padding: 9px 16px; border-radius: 999px;
    font-size: 13px; font-weight: 400; letter-spacing: 0.04em;
    color: rgba(245,242,237,0.85);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.14);
  }
  .reg svg { flex: none; color: var(--magenta); }

  .email {
    margin: 18px 0 0;
    display: inline-flex; align-items: center; gap: 9px;
    font-size: clamp(1rem, 1.8vw, 1.1rem); color: #fff; text-decoration: none;
    padding-bottom: 3px;
    background: linear-gradient(var(--magenta), var(--magenta)) left bottom / 0 1px no-repeat,
                linear-gradient(rgba(255,255,255,0.25), rgba(255,255,255,0.25)) left bottom / 100% 1px no-repeat;
    transition: background-size 0.5s var(--ease), color 0.3s;
  }
  .email:hover, .email:focus-visible { background-size: 100% 1px, 100% 1px; color: #f3d2f8; }
  .email:focus-visible { outline: 2px solid var(--magenta); outline-offset: 6px; border-radius: 4px; }
  .email svg { color: var(--magenta); }

  footer {
    margin-top: clamp(22px, 4.5vh, 44px);
    font-size: 12px; letter-spacing: 0.06em; color: rgba(245,242,237,0.42);
  }

  /* Entrance: staggered rise. */
  .rise { opacity: 0; transform: translateY(18px); animation: rise 1.1s var(--ease) forwards; animation-delay: calc(var(--i, 0) * 110ms + 150ms); }
  .logo.rise { transform: translateY(12px) scale(0.96); }

  @keyframes rise { to { opacity: 1; transform: none; } }
  @keyframes breathe {
    0%, 100% { opacity: 0.85; transform: translate(-50%, -50%) scale(1); }
    50% { opacity: 1; transform: translate(-50%, -50%) scale(1.06); }
  }

  @media (max-width: 420px) {
    .eyebrow { font-size: 11px; letter-spacing: 0.24em; gap: 9px; }
    .eyebrow::before, .eyebrow::after { width: 18px; }
    .brand { letter-spacing: 0.34em; padding-left: 0.34em; }
    .launch-date { letter-spacing: 0.05em; }
    .reg { font-size: 12px; padding: 8px 13px; }
  }
  @media (max-width: 380px) {
    .reg { font-size: 11px; letter-spacing: 0.01em; gap: 7px; padding: 8px 12px; white-space: nowrap; }
    .reg svg { width: 14px; height: 14px; }
  }
  /* Short landscape screens (e.g. 1280×720 laptops): keep everything on one screen. */
  @media (max-height: 800px) and (min-width: 700px) {
    main { padding-top: 22px; padding-bottom: 18px; }
    .logo { width: 150px; }
    h1 { font-size: clamp(2.5rem, 6.6vh, 4.4rem); }
    .launch-date { font-size: clamp(1.9rem, 5.4vh, 2.9rem); }
  }
  @media (prefers-reduced-motion: reduce) {
    .rise { animation: none; opacity: 1; transform: none; }
    .glow { animation: none; }
    .email { transition: none; }
  }
</style>
</head>
<body>
  <div class="bg" aria-hidden="true"><div class="glow"></div><div class="grid"></div><div class="floor"></div></div>
  <main>
    <span class="logo rise" style="--i:0">
      <img src="${LOGO.src}" width="${LOGO.width}" height="${LOGO.height}" alt="Bhairav Group — constructions you asked for" decoding="async" fetchpriority="high">
    </span>

    <p class="eyebrow rise" style="--i:1">Our Official Website Launch</p>

    <h1 class="rise" style="--i:2">Something Strong Is <span class="accent">Coming.</span></h1>

    <p class="brand rise" style="--i:3">Bhairav Group</p>
    <p class="tagline rise" style="--i:4">Building Trust. Creating Foundations. Shaping Tomorrow.</p>

    <div class="launch rise" style="--i:5">
      <p class="launch-label">Launching On</p>
      <time class="launch-date" datetime="2026-12-01">01 <span>DECEMBER</span> 2026</time>
    </div>

    <p class="reg rise" style="--i:6">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.8 12.2 2.2 2.2 4.2-4.4"/></svg>
      Government Registered Civil Works Contractor
    </p>

    <a class="email rise" style="--i:7" href="mailto:${EMAIL}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6 8.5-6"/></svg>
      ${EMAIL}
    </a>

    <footer class="rise" style="--i:8">© 2026 Bhairav Group. All Rights Reserved.</footer>
  </main>
  <script>
    // At launch, a page left open reloads into the full website (small random delay spreads the reloads).
    (function () {
      var wait = ${COMING_SOON_UNTIL} - Date.now();
      if (wait > 0 && wait < 2147483647) setTimeout(function () { location.reload(); }, wait + 1000 + Math.random() * 4000);
    })();
  </script>
</body>
</html>`;
