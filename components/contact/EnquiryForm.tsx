"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { AlertCircle, ArrowRight, ChevronDown, CircleCheck, IndianRupee, Layers, LoaderCircle, Mail, MapPin, MessageSquareText, Phone, Send, User, type LucideIcon } from "lucide-react";
import { site } from "@/lib/content";
import {
  budgetRanges,
  EMPTY,
  LABELS,
  MAX_MESSAGE,
  normalisePhone,
  projectTypes,
  REQUIRED,
  subjectFor,
  summarise,
  validate,
  type EnquiryResult,
  type Errors,
  type Field,
  type Values,
} from "@/lib/enquiry";

type Status =
  | { kind: "idle" }
  | { kind: "invalid" }
  | { kind: "sending" }
  | { kind: "sent" }
  /** The server has no email service configured: nothing was delivered. */
  | { kind: "not_configured" }
  /** Too many inquiries from this connection in a short time: nothing was delivered. */
  | { kind: "rate_limited" }
  | { kind: "failed" };

const mailtoFor = (v: Values) =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent(subjectFor(v))}&body=${encodeURIComponent(summarise(v))}`;

export function EnquiryForm() {
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  /** Synchronous lock so a fast double click can't send two requests before React re-renders. */
  const inFlight = useRef(false);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const set = (f: Field, value: string) => {
    const next = { ...values, [f]: value };
    setValues(next);
    if (touched[f] || status.kind === "invalid") setErrors(validate(next));
  };
  const blur = (f: Field) => {
    setTouched((t) => ({ ...t, [f]: true }));
    setErrors(validate(values));
  };
  const focusResult = () => requestAnimationFrame(() => result.current?.focus());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    const found = validate(values);
    setErrors(found);
    setTouched(Object.fromEntries(REQUIRED.map((f) => [f, true])));
    if (Object.keys(found).length) {
      setStatus({ kind: "invalid" });
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    if (!site.enquiryEndpoint) {
      setStatus({ kind: "not_configured" });
      return focusResult();
    }
    inFlight.current = true;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(site.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, phone: normalisePhone(values.phone) ?? values.phone, website: honeypot.current?.value ?? "" }),
      });
      const data = (await res.json().catch(() => null)) as EnquiryResult | null;
      if (res.ok && data?.ok) setStatus({ kind: "sent" });
      else if (data && !data.ok && data.code === "not_configured") setStatus({ kind: "not_configured" });
      else if (data && !data.ok && data.code === "rate_limited") setStatus({ kind: "rate_limited" });
      else if (data && !data.ok && data.code === "invalid" && data.errors) {
        setErrors(data.errors);
        setStatus({ kind: "invalid" });
        return requestAnimationFrame(() => summary.current?.focus());
      } else setStatus({ kind: "failed" });
    } catch {
      setStatus({ kind: "failed" });
    } finally {
      inFlight.current = false;
    }
    focusResult();
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setStatus({ kind: "idle" });
    requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>("input:not([tabindex='-1'])")?.focus());
  };

  const id = (f: Field) => `${uid}-${f}`;
  const show = (f: Field) => ((touched[f] || status.kind === "invalid") && errors[f]) || undefined;
  const describedBy = (f: Field) => (show(f) ? `${id(f)}-error` : undefined);
  const common = (f: Field) => ({
    id: id(f),
    name: f,
    value: values[f],
    onBlur: () => blur(f),
    "aria-required": REQUIRED.includes(f) || undefined,
    "aria-invalid": !!show(f),
    "aria-describedby": describedBy(f),
  });

  if (status.kind === "sent") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="rounded-2xl bg-white p-8 ring-1 ring-ink/10 outline-none sm:p-10">
        <CircleCheck className="size-9 text-magenta" strokeWidth={1.5} aria-hidden="true" />
        <h3 className="mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium leading-tight tracking-[-0.02em]">Thank you. Your inquiry has been sent.</h3>
        <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink/70">
          It has been delivered to {site.contact.company} at {site.contact.email}. Replies will go to {values.email.trim()}.
        </p>
        <button type="button" onClick={reset} className="mt-7 inline-flex h-11 items-center rounded-full px-5 text-[14px] ring-1 ring-ink/20 transition-colors hover:bg-ink/5">
          Send another inquiry
        </button>
      </div>
    );
  }

  const errorList = (Object.keys(EMPTY) as Field[]).filter((f) => errors[f]).map((f) => [f, errors[f]!] as const);
  const sending = status.kind === "sending";

  return (
    <form ref={form} noValidate onSubmit={submit} aria-busy={sending} aria-describedby={`${uid}-req`}>
      {status.kind === "invalid" && errorList.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="mb-4 rounded-xl bg-[#fdecea] p-4 text-[14px] text-[#8a241c] ring-1 ring-[#f3c1bc] outline-none">
          <p className="font-medium">Please check {errorList.length === 1 ? "one field" : `${errorList.length} fields`}:</p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
            {errorList.map(([f, msg]) => (
              <li key={f}>
                <a href={`#${id(f)}`} className="underline underline-offset-2" onClick={(e) => (e.preventDefault(), document.getElementById(id(f))?.focus())}>
                  {msg}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(status.kind === "not_configured" || status.kind === "rate_limited" || status.kind === "failed") && (
        <div ref={result} tabIndex={-1} role="alert" className="mb-4 rounded-xl bg-[#fff7e6] p-4 text-[14px] leading-relaxed text-[#6b4a10] ring-1 ring-[#f0d9a6] outline-none">
          <p className="font-medium">
            {status.kind === "failed" ? "Your inquiry couldn't be sent." : "Your inquiry has not been sent."}
          </p>
          <p className="mt-1">
            {status.kind === "not_configured"
              ? "Online delivery isn't set up on this website yet. You can send the same details by email instead:"
              : status.kind === "rate_limited"
                ? "Several inquiries were sent from this connection in a short time. Please wait a few minutes and try again, or send the same details by email:"
                : "Something went wrong while sending. Please try again, or send the same details by email:"}
          </p>
          <a href={mailtoFor(values)} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[13px] text-white transition-colors hover:bg-ink/85">
            <Mail className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Email {site.contact.email}
          </a>
        </div>
      )}

      <p id={`${uid}-req`} className="text-[12.5px] text-ink/55">
        Fields marked <span className="text-magenta">*</span> are required.
      </p>

      {/* Honeypot: hidden from people and assistive tech. */}
      <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />

      <div className="mt-3 grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <FormField f="name" id={id} icon={User} label={LABELS.name} error={show("name")}>
          <input {...common("name")} autoComplete="name" placeholder="Enter your full name" onChange={(e) => set("name", e.target.value)} className={inputCls} />
        </FormField>
        <FormField f="email" id={id} icon={Mail} label={LABELS.email} error={show("email")}>
          <input {...common("email")} type="email" inputMode="email" autoComplete="email" placeholder="Enter your email address" onChange={(e) => set("email", e.target.value)} className={inputCls} />
        </FormField>
        <FormField f="phone" id={id} icon={Phone} label={LABELS.phone} error={show("phone")}>
          <input {...common("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="Enter 10-digit mobile number" onChange={(e) => set("phone", e.target.value)} className={inputCls} />
        </FormField>
        <FormField f="location" id={id} icon={MapPin} label={LABELS.location} error={show("location")}>
          <input {...common("location")} autoComplete="address-level2" placeholder="e.g. Baramati, Pune" onChange={(e) => set("location", e.target.value)} className={inputCls} />
        </FormField>
        <FormField f="type" id={id} icon={Layers} label={LABELS.type} error={show("type")} select>
          <SelectInput {...common("type")} placeholder="Select project type" options={projectTypes} onChange={(v) => set("type", v)} />
        </FormField>
        <FormField f="budget" id={id} icon={IndianRupee} label={LABELS.budget} error={show("budget")} select>
          <SelectInput {...common("budget")} placeholder="Select estimated budget" options={budgetRanges} onChange={(v) => set("budget", v)} />
        </FormField>
        <FormField f="message" id={id} icon={MessageSquareText} label={LABELS.message} error={show("message")} multiline className="sm:col-span-2">
          <textarea
            {...common("message")}
            rows={3}
            maxLength={MAX_MESSAGE}
            placeholder="Tell us about your plot, construction requirements, preferred design, area, timeline or any other details..."
            onChange={(e) => set("message", e.target.value)}
            className={`${inputCls} min-h-23 resize-y py-3 leading-relaxed`}
          />
        </FormField>
      </div>

      <button
        type="submit"
        disabled={sending}
        className="group mt-5 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-magenta text-[16px] font-semibold tracking-wide text-white shadow-[0_14px_36px_-16px_rgba(202,14,223,0.9)] outline-none transition-colors duration-300 hover:bg-magenta-deep focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f1ea] disabled:cursor-wait disabled:opacity-70"
      >
        {sending ? <LoaderCircle className="size-5 animate-spin" strokeWidth={2} aria-hidden="true" /> : <Send className="size-[18px]" strokeWidth={2} aria-hidden="true" />}
        {sending ? "Sending…" : "Send Project Inquiry"}
        {!sending && <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" strokeWidth={2} aria-hidden="true" />}
      </button>
      <p className="mt-2 text-center text-[12px] text-ink/50">Your details are used only to respond to this inquiry.</p>
    </form>
  );
}

const inputCls =
  "block w-full rounded-xl bg-white py-0 pl-11 pr-4 text-[15px] text-ink outline-none placeholder:text-ink/40";

function FormField({
  f,
  id,
  icon: Icon,
  label,
  error,
  select,
  multiline,
  className = "",
  children,
}: {
  f: Field;
  id: (f: Field) => string;
  icon: LucideIcon;
  label: string;
  error?: string;
  select?: boolean;
  multiline?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id(f)} className="block text-[13.5px] font-medium text-ink">
        {label}
        {REQUIRED.includes(f) && (
          <span aria-hidden="true" className="ml-0.5 text-magenta">
            *
          </span>
        )}
      </label>
      <div
        className={`relative mt-1.5 rounded-xl ring-1 transition-[box-shadow] duration-200 focus-within:ring-2 focus-within:ring-magenta focus-within:shadow-[0_0_0_4px_rgba(202,14,223,0.12)] [&>input]:h-11 [&>select]:h-11 ${
          error ? "ring-[#c0352b]" : "ring-ink/15 hover:ring-ink/30"
        }`}
      >
        <Icon className={`pointer-events-none absolute left-4 size-[18px] text-magenta/80 ${multiline ? "top-3.5" : "top-1/2 -translate-y-1/2"}`} strokeWidth={1.5} aria-hidden="true" />
        {children}
        {select && <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/60" strokeWidth={1.75} aria-hidden="true" />}
      </div>
      {error && (
        <p id={`${id(f)}-error`} className="mt-1.5 flex items-start gap-1.5 text-[13px] text-[#b3261e]">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

function SelectInput({
  value,
  placeholder,
  options,
  onChange,
  ...rest
}: {
  id: string;
  name: string;
  value: string;
  placeholder: string;
  options: readonly string[];
  onChange: (v: string) => void;
  onBlur: () => void;
  "aria-required"?: boolean;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}) {
  return (
    <select {...rest} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} cursor-pointer appearance-none pr-10 ${value ? "" : "text-ink/40"}`}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o} className="text-ink">
          {o}
        </option>
      ))}
    </select>
  );
}
