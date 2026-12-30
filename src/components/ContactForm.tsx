import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2 } from "lucide-react";
import { BUDGET_TIERS, COUNTRIES, budgetLabel, currencyFor } from "@/lib/budget";
import { PROJECT_TYPES, TIMELINES, enquirySchema, formatEnquiry } from "@/lib/enquiry";
import { submitEnquiry } from "@/lib/enquiry.functions";
import { contact, whatsappLink } from "@/lib/site";

type Brief = {
  name: string;
  email: string;
  company: string;
  services: string[];
  country: string;
  budget: string;
  timeline: string;
  currentSite: string;
  project: string;
};

type FieldName = keyof Brief;
type Errors = Partial<Record<FieldName, string>>;

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent"; name: string }
  | { state: "invalid"; message: string }
  | { state: "unavailable"; brief: Brief };

/** Top to bottom, so the error summary reads in the order the form does. */
const FIELD_ORDER: FieldName[] = [
  "services",
  "name",
  "email",
  "company",
  "country",
  "budget",
  "timeline",
  "currentSite",
  "project",
];

function readBrief(form: HTMLFormElement): Brief {
  const data = new FormData(form);
  const field = (name: string) => String(data.get(name) ?? "").trim();
  return {
    name: field("name"),
    email: field("email"),
    company: field("company"),
    services: data.getAll("services").map(String),
    country: field("country"),
    budget: field("budget"),
    timeline: field("timeline"),
    currentSite: field("currentSite"),
    project: field("project"),
  };
}

/** The same rules the server applies, so a message here never contradicts one from there. */
function check(brief: Brief): Errors {
  const result = enquirySchema.safeParse(brief);
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const name = issue.path[0] as FieldName;
    errors[name] ??= issue.message;
  }
  return errors;
}

/** Project enquiry form. Saves to Supabase and emails via Resend (see lib/enquiry*). */
export function ContactForm() {
  const send = useServerFn(submitEnquiry);
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<FieldName[]>([]);
  const [country, setCountry] = useState("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const currency = currencyFor(country);
  const sending = status.state === "sending";
  const outstanding = summary.filter((name) => errors[name]);

  // Take keyboard and screen reader users to what just happened.
  useEffect(() => {
    if (summary.length > 0) summaryRef.current?.focus();
  }, [summary]);
  useEffect(() => {
    if (status.state === "sent") sentRef.current?.focus();
  }, [status.state]);

  /** Leaving a field checks it, but only once there is something in it to check. */
  function onBlur(e: FormEvent<HTMLFormElement>) {
    const target = e.target as HTMLInputElement;
    const name = target.name as FieldName;
    if (!FIELD_ORDER.includes(name) || name === "services" || !target.value.trim()) return;
    const message = check(readBrief(e.currentTarget))[name];
    setErrors((current) => ({ ...current, [name]: message }));
  }

  /** A field already marked wrong clears itself the moment it is right. */
  function onInput(e: FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name as FieldName;
    if (!errors[name]) return;
    const message = check(readBrief(e.currentTarget))[name];
    setErrors((current) => ({ ...current, [name]: message }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const brief = readBrief(form);

    const found = check(brief);
    setErrors(found);
    const wrong = FIELD_ORDER.filter((name) => found[name]);
    if (wrong.length > 0) {
      setStatus({ state: "idle" });
      setSummary(wrong);
      return;
    }
    setSummary([]);

    const website = String(new FormData(form).get("website") ?? "").trim();
    setStatus({ state: "sending" });
    try {
      const result = await send({ data: { ...brief, website } });
      if (result.ok) {
        form.reset();
        setCountry("");
        setStatus({ state: "sent", name: brief.name.split(" ")[0] ?? brief.name });
      } else if (result.reason === "invalid") {
        setStatus({ state: "invalid", message: result.message });
      } else {
        setStatus({ state: "unavailable", brief });
      }
    } catch {
      setStatus({ state: "unavailable", brief });
    }
  }

  if (status.state === "sent") {
    return (
      <div id="project-form" className="animate-rise self-start rounded-[18px] bg-card p-7 sm:p-12">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-signal" aria-hidden>
          <Check className="h-6 w-6 text-foreground" strokeWidth={2} />
        </span>
        <h2 ref={sentRef} tabIndex={-1} className="type-heading mt-8 outline-none">
          Thanks{status.name ? `, ${status.name}` : ""}. Your enquiry is in.
        </h2>
        <p className="mt-4 max-w-md text-muted-foreground">
          I&apos;ll read it and reply by email. If it&apos;s urgent, message me on WhatsApp.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
          <a
            href={whatsappLink("Hi, I've just sent a project enquiry through your website.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            Message on WhatsApp
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <button
            type="button"
            onClick={() => setStatus({ state: "idle" })}
            className="link-inline min-h-11 cursor-pointer"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  const control = (name: FieldName) => ({
    id: `enquiry-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `enquiry-${name}-error` : undefined,
  });

  return (
    <form
      id="project-form"
      noValidate
      onSubmit={onSubmit}
      onBlur={onBlur}
      onInput={onInput}
      aria-label="Project enquiry"
      aria-busy={sending}
      className="relative self-start rounded-[18px] bg-card p-5 sm:p-10"
    >
      {/* Honeypot for bots — hidden from people and assistive tech */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {outstanding.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-9 rounded-[10px] bg-destructive/6 p-5 outline-none"
        >
          <p className="font-medium text-destructive">
            {outstanding.length === 1
              ? "One thing needs your attention."
              : `${outstanding.length} things need your attention.`}
          </p>
          <ul className="type-small mt-1.5">
            {outstanding.map(
              (name) =>
                errors[name] && (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => document.getElementById(`enquiry-${name}`)?.focus()}
                      className="link-inline min-h-8 cursor-pointer text-left"
                    >
                      {errors[name]}
                    </button>
                  </li>
                ),
            )}
          </ul>
        </div>
      )}

      <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
        <fieldset
          className="sm:col-span-2"
          aria-describedby={errors.services ? "enquiry-services-error" : "enquiry-services-hint"}
        >
          <legend className="font-medium">What do you need?</legend>
          <p id="enquiry-services-hint" className="type-small text-muted-foreground">
            Choose all that apply.
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {PROJECT_TYPES.map((type, i) => (
              <label key={type} className="relative cursor-pointer">
                <input
                  type="checkbox"
                  id={i === 0 ? "enquiry-services" : undefined}
                  name="services"
                  value={type}
                  className="peer sr-only"
                />
                <span
                  className={`type-small inline-flex h-11 select-none items-center rounded-[10px] border px-4 transition-[background-color,border-color,color] duration-200 hover:border-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:ring-3 peer-focus-visible:ring-signal/60 peer-focus-visible:ring-offset-2 ${
                    errors.services ? "border-destructive" : "border-input"
                  }`}
                >
                  {type}
                </span>
              </label>
            ))}
          </div>
          <ErrorText name="services" errors={errors} />
        </fieldset>

        <Field name="name" label="Name" errors={errors}>
          <Input {...control("name")} required autoComplete="name" maxLength={120} />
        </Field>
        <Field name="email" label="Email" errors={errors}>
          <Input {...control("email")} required type="email" autoComplete="email" maxLength={200} />
        </Field>
        <Field name="company" label="Company" optional errors={errors}>
          <Input {...control("company")} autoComplete="organization" maxLength={200} />
        </Field>
        <Field name="country" label="Country" errors={errors}>
          <Select
            {...control("country")}
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="">Select country</option>
            {COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
        <Field name="budget" label={`Budget in ${currency}`} optional errors={errors}>
          <Select {...control("budget")} defaultValue="">
            <option value="">Select budget</option>
            {BUDGET_TIERS.map((t) => (
              <option key={t.key} value={t.key}>
                {budgetLabel(t.key, currency)}
              </option>
            ))}
          </Select>
        </Field>
        <Field name="timeline" label="Timeline" optional errors={errors}>
          <Select {...control("timeline")} defaultValue="">
            <option value="">Select timeline</option>
            {TIMELINES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>
        <Field name="currentSite" label="Current website or app" optional wide errors={errors}>
          <Input
            {...control("currentSite")}
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            maxLength={200}
          />
        </Field>
        <Field name="project" label="About the project" wide errors={errors}>
          <textarea
            {...control("project")}
            required
            rows={6}
            maxLength={3000}
            placeholder="What you want to build, automate or improve, and anything you already know about it"
            className="field resize-y"
          />
        </Field>
      </div>

      <button
        type="submit"
        aria-disabled={sending}
        className="btn btn-primary mt-9 w-full aria-disabled:cursor-wait sm:w-auto sm:min-w-52"
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {sending ? "Sending enquiry" : "Send enquiry"}
      </button>

      <div aria-live="polite" className="type-small mt-5 text-muted-foreground">
        {status.state === "invalid" && <p className="text-destructive">{status.message}</p>}
        {status.state === "unavailable" && <UnavailableNotice brief={status.brief} />}
        {(status.state === "idle" || sending) && (
          <p>
            Your enquiry comes straight to me. See the{" "}
            <Link to="/privacy" className="link-inline">
              privacy policy
            </Link>
            .
          </p>
        )}
      </div>
    </form>
  );
}

/** If sending fails, keep the visitor's words and give them two one-click ways to deliver them. */
function UnavailableNotice({ brief }: { brief: Brief }) {
  const text = formatEnquiry(brief);
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(
    `New project enquiry${brief.company ? ` — ${brief.company}` : ""}`,
  )}&body=${encodeURIComponent(text)}`;

  return (
    <div className="rounded-[10px] bg-destructive/6 p-5">
      <p className="font-medium text-destructive">The form couldn&apos;t send just now.</p>
      <p className="mt-1 text-foreground">
        Your details are still here. Send them another way in one click.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={whatsappLink(`Hi, I'd like to start a project.\n\n${text}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          Send on WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <a href={mailto} className="btn btn-secondary">
          Send by email
        </a>
      </div>
    </div>
  );
}

function ErrorText({ name, errors }: { name: FieldName; errors: Errors }) {
  if (!errors[name]) return null;
  return (
    <p id={`enquiry-${name}-error`} className="type-small mt-2 text-destructive">
      {errors[name]}
    </p>
  );
}

function Field({
  name,
  label,
  optional,
  wide,
  errors,
  children,
}: {
  name: FieldName;
  label: string;
  optional?: boolean;
  wide?: boolean;
  errors: Errors;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`enquiry-${name}`} className="mb-2 block font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      <ErrorText name={name} errors={errors} />
    </div>
  );
}

function Input(props: ComponentProps<"input">) {
  return <input {...props} className="field" />;
}

function Select(props: ComponentProps<"select">) {
  return <select {...props} className="field field-select" />;
}
