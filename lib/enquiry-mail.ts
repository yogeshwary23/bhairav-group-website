import "server-only";
import net from "node:net";
import tls from "node:tls";
import nodemailer, { type Transporter } from "nodemailer";
import { site } from "@/lib/content";
import { LABELS, normalisePhone, type Field, type Values } from "@/lib/enquiry";

/**
 * Server-only: SMTP delivery of project inquiries through the company's
 * SpaceMail mailbox. Credentials come from environment variables and never
 * reach the browser, API responses or logs.
 *
 *   SMTP_HOST         mail.spacemail.com
 *   SMTP_PORT         465
 *   SMTP_SECURE       true (SSL/TLS on connect)
 *   SMTP_USER         contact@bhairavgroup.com (mailbox login and sender)
 *   SMTP_PASS         mailbox password
 *   CONTACT_RECEIVER  where inquiries go; defaults to the official company email
 */

const REQUIRED_ENV = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"] as const;

/** Names (never values) of required variables that are not set. */
export function missingMailEnv() {
  return REQUIRED_ENV.filter((k) => !process.env[k]?.trim());
}

let transport: Transporter | null = null;

const CONNECTION_TIMEOUT = 10_000;

type SocketCallback = (err: Error | null, options?: { connection: net.Socket; secured?: boolean }) => void;

/**
 * Opens the SMTP socket by host name.
 *
 * Left to itself, nodemailer resolves the host and connects to the bare IP address. Cloudflare
 * Workers refuse a TLS socket to a bare IP ("proxy request failed, cannot connect to the specified
 * address"), so every send from production failed while the same code worked locally. Connecting by
 * name works on Workers and in Node alike, and TLS still verifies the server certificate.
 */
function openSocket(host: string, port: number, secure: boolean, callback: SocketCallback) {
  let done = false;
  const finish = (err: Error | null, socket?: net.Socket) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    if (err) {
      socket?.destroy();
      return callback(err);
    }
    callback(null, { connection: socket!, secured: secure });
  };
  const socket: net.Socket = secure
    ? tls.connect({ host, port, servername: host }, () => finish(null, socket))
    : net.connect({ host, port }, () => finish(null, socket));
  socket.once("error", (err) => finish(err, socket));
  const timer = setTimeout(() => finish(Object.assign(new Error("Connection timeout"), { code: "ETIMEDOUT" }), socket), CONNECTION_TIMEOUT);
}

function getTransport() {
  if (!transport) {
    const host = process.env.SMTP_HOST!.trim();
    const port = Number(process.env.SMTP_PORT);
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE.trim().toLowerCase() === "true" : port === 465;
    transport = nodemailer.createTransport({
      host,
      port,
      secure,
      // Without implicit SSL (e.g. port 587), insist on STARTTLS — never send credentials in plain text.
      requireTLS: !secure,
      auth: { user: process.env.SMTP_USER!.trim(), pass: process.env.SMTP_PASS! },
      connectionTimeout: CONNECTION_TIMEOUT,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      getSocket: (_options: unknown, callback: SocketCallback) => openSocket(host, port, secure, callback),
    } as Parameters<typeof nodemailer.createTransport>[0]);
  }
  return transport;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Header values must stay on one line. */
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").trim();

const ORDER: Field[] = ["name", "email", "phone", "location", "type", "budget", "message"];

function rows(v: Values): [string, string][] {
  return ORDER.map((f) => {
    const value =
      f === "phone" ? (normalisePhone(v.phone) ?? v.phone.trim()) : f === "budget" ? v.budget || "Not specified" : f === "message" ? v.message.trim() : oneLine(v[f]);
    return [LABELS[f], value];
  });
}

function renderHtml(v: Values, submittedAt: string) {
  const cell = "padding:12px 16px;border-bottom:1px solid #ece6f0;vertical-align:top;font-size:14px;line-height:1.55;";
  const body = rows(v)
    .map(([label, value]) => {
      let shown = escapeHtml(value).replace(/\r?\n/g, "<br>");
      if (label === LABELS.email) shown = `<a href="mailto:${escapeHtml(value)}" style="color:#9a0bab;">${shown}</a>`;
      if (label === LABELS.phone) shown = `<a href="tel:${escapeHtml(value)}" style="color:#9a0bab;">${shown}</a>`;
      return `<tr><td style="${cell}width:170px;color:#6b6470;font-weight:600;">${escapeHtml(label)}</td><td style="${cell}color:#141114;">${shown}</td></tr>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New project inquiry</title></head>
<body style="margin:0;padding:0;background:#f4f1f5;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1f5;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e6dfe9;">
<tr><td style="background:#141114;padding:22px 24px;border-bottom:4px solid #CA0EDF;">
<div style="font-size:20px;font-weight:700;color:#ffffff;letter-spacing:0.2px;">Bhairav Group</div>
<div style="font-size:12px;color:#d9cfe0;margin-top:2px;">constructions you asked for</div>
</td></tr>
<tr><td style="padding:22px 24px 6px;">
<div style="font-size:18px;font-weight:700;color:#141114;">New project inquiry</div>
<div style="font-size:13px;color:#6b6470;margin-top:4px;">Submitted on ${escapeHtml(submittedAt)} (IST) through the website contact form.</div>
</td></tr>
<tr><td style="padding:10px 24px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ece6f0;border-radius:10px;border-collapse:separate;overflow:hidden;">${body}</table>
</td></tr>
<tr><td style="padding:14px 24px 24px;font-size:12.5px;color:#6b6470;line-height:1.5;">
Reply to this email to respond directly to ${escapeHtml(v.name.trim())}.
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function renderText(v: Values, submittedAt: string) {
  const lines = rows(v).map(([label, value]) => (label === LABELS.message ? `\r\n${label}:\r\n${value}` : `${label}: ${value}`));
  return [`New project inquiry — ${site.contact.company} website`, `Submitted: ${submittedAt} (IST)`, "", ...lines].join("\r\n");
}

/** Sends the inquiry. Throws on any SMTP failure; the caller logs a safe summary. */
export async function sendEnquiryEmail(v: Values) {
  const submittedAt = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());
  const user = process.env.SMTP_USER!.trim();
  const to = process.env.CONTACT_RECEIVER?.trim() || site.contact.email;

  await getTransport().sendMail({
    from: { name: `${site.contact.company} Website`, address: user },
    to,
    replyTo: { name: oneLine(v.name), address: v.email.trim() },
    subject: oneLine(`New Project Inquiry – ${v.type} – ${v.name}`).slice(0, 180),
    text: renderText(v, submittedAt),
    html: renderHtml(v, submittedAt),
  });
}

/** Safe, credential-free description of an SMTP error for server logs. */
export function describeMailError(error: unknown) {
  const e = error as { code?: string; responseCode?: number; command?: string; message?: string };
  // The message says *why* (e.g. refused, reset, TLS failure). Strip the mailbox login and
  // password in case a server ever echoes them, keep it on one line and short.
  let message = typeof e?.message === "string" ? e.message : "";
  for (const secret of [process.env.SMTP_PASS, process.env.SMTP_USER?.trim()]) {
    if (secret) message = message.split(secret).join("[redacted]");
  }
  message = message.replace(/\s+/g, " ").trim().slice(0, 200);
  return [e?.code, e?.responseCode, e?.command, message && `— ${message}`].filter(Boolean).join(" ") || "unknown error";
}

/**
 * Basic per-IP rate limit (in memory): 5 inquiries per 10 minutes.
 * Resets when the server restarts and is per instance on serverless hosts —
 * enough to stop casual abuse, not a substitute for a shared store.
 */
const WINDOW_MS = 10 * 60_000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

export function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, ts] of hits) if (!ts.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return false;
}
