import { EMPTY, validate, type EnquiryResult, type Field, type Values } from "@/lib/enquiry";
import { describeMailError, missingMailEnv, rateLimited, sendEnquiryEmail } from "@/lib/enquiry-mail";

/**
 * POST /api/enquiry — validates a project inquiry on the server and emails it
 * to the company mailbox over SMTP (SpaceMail). See lib/enquiry-mail.ts for
 * the environment variables. Until they are set this returns 503
 * { code: "not_configured" } and the form tells the visitor nothing was sent.
 * Success is returned only after the SMTP server has accepted the message.
 */

const MAX_BODY = 16_000;

const json = (body: EnquiryResult, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function clientIp(request: Request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip"))?.trim() || "unknown";
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ ok: false, code: "bad_request" }, 413);

  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
  } catch {
    return json({ ok: false, code: "bad_request" }, 400);
  }
  if (!input || typeof input !== "object") return json({ ok: false, code: "bad_request" }, 400);

  // Honeypot: hidden from people, often filled in by bots. Drop silently.
  if (typeof input.website === "string" && input.website.trim() !== "") return json({ ok: true }, 200);

  const values = Object.fromEntries(
    (Object.keys(EMPTY) as Field[]).map((f) => [f, typeof input[f] === "string" ? (input[f] as string) : ""]),
  ) as Values;
  const errors = validate(values);
  if (Object.keys(errors).length) return json({ ok: false, code: "invalid", errors }, 422);

  const missing = missingMailEnv();
  if (missing.length) {
    console.error(`[enquiry] Email delivery is not configured; missing: ${missing.join(", ")}`);
    return json({ ok: false, code: "not_configured" }, 503);
  }

  if (rateLimited(clientIp(request))) return json({ ok: false, code: "rate_limited" }, 429);

  try {
    await sendEnquiryEmail(values);
    return json({ ok: true }, 200);
  } catch (error) {
    console.error(`[enquiry] SMTP delivery failed: ${describeMailError(error)}`);
    return json({ ok: false, code: "send_failed" }, 502);
  }
}
