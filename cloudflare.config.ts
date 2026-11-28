import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "bhairav-group-website",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-28",
    // Node.js APIs (node:net / node:tls / process.env) for the contact form's SMTP delivery.
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      // Contact form SMTP settings. Values are never stored here: locally they
      // come from .dev.vars (git-ignored); in production set them as Worker secrets.
      SMTP_HOST: bindings.secret(),
      SMTP_PORT: bindings.secret(),
      SMTP_SECURE: bindings.secret(),
      SMTP_USER: bindings.secret(),
      SMTP_PASS: bindings.secret(),
      CONTACT_RECEIVER: bindings.secret(),
    },
  }),
});
