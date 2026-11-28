/**
 * Project inquiry fields and validation, shared by the contact form (client)
 * and the /api/enquiry route (server) so both apply exactly the same rules.
 */

export const projectTypes = [
  "Residential Construction",
  "Commercial Construction",
  "Civil Engineering Works",
  "RCC & Structural Works",
  "Architectural Planning",
  "Interior & Exterior Finishing",
  "Other",
] as const;

export const budgetRanges = [
  "Below ₹10 Lakhs",
  "₹10–25 Lakhs",
  "₹25–50 Lakhs",
  "₹50 Lakhs–₹1 Crore",
  "Above ₹1 Crore",
  "Not Decided",
] as const;

export type Field = "name" | "email" | "phone" | "location" | "type" | "budget" | "message";
export type Values = Record<Field, string>;
export type Errors = Partial<Record<Field, string>>;

export const EMPTY: Values = { name: "", email: "", phone: "", location: "", type: "", budget: "", message: "" };
export const REQUIRED: Field[] = ["name", "email", "phone", "location", "type", "message"];
export const LABELS: Record<Field, string> = {
  name: "Full Name",
  email: "Email Address",
  phone: "Phone Number",
  location: "Project Location",
  type: "Project Type",
  budget: "Estimated Budget",
  message: "Project Details",
};
export const MAX_MESSAGE = 2000;

/** Indian mobile: optional +91 / 91 / 0 prefix, then 10 digits starting 6–9. */
export function normalisePhone(raw: string) {
  const digits = raw.replace(/[\s\-().]/g, "");
  const m = digits.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return m ? m[1] : null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(v: Values): Errors {
  const e: Errors = {};
  for (const f of REQUIRED) if (!v[f].trim()) e[f] = `${LABELS[f]} is required.`;
  if (!e.name && v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!e.email && !EMAIL.test(v.email.trim())) e.email = "Enter a valid email address, e.g. name@example.com.";
  if (!e.phone && !normalisePhone(v.phone)) e.phone = "Enter a valid 10-digit Indian mobile number, e.g. 98765 43210.";
  if (!e.location && v.location.trim().length < 2) e.location = "Please enter the project location.";
  if (!e.type && !(projectTypes as readonly string[]).includes(v.type)) e.type = "Please choose a project type.";
  if (v.budget && !(budgetRanges as readonly string[]).includes(v.budget)) e.budget = "Please choose a budget from the list.";
  if (v.message.length > MAX_MESSAGE) e.message = `Please keep project details under ${MAX_MESSAGE} characters.`;
  return e;
}

/** Plain-text summary used for the email body and the mailto fallback. */
export function summarise(v: Values) {
  return [
    `Full Name: ${v.name.trim()}`,
    `Email Address: ${v.email.trim()}`,
    `Phone Number: ${normalisePhone(v.phone) ?? v.phone.trim()}`,
    `Project Location: ${v.location.trim()}`,
    `Project Type: ${v.type}`,
    `Estimated Budget: ${v.budget || "Not specified"}`,
    "",
    "Project Details:",
    v.message.trim() || "(none provided)",
  ].join("\r\n");
}

export const subjectFor = (v: Values) => `Project inquiry – ${v.type} – ${v.location.trim()}`;

/** Response codes from /api/enquiry. */
export type EnquiryResult = { ok: true } | { ok: false; code: "invalid" | "not_configured" | "send_failed" | "rate_limited" | "bad_request"; errors?: Errors };
