"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { hero } from "@/lib/data";
import { AnimateIn } from "@/components/ui/animate-in";
import { SectionLabel } from "@/components/ui/section-label";

// Get your free access key at https://web3forms.com - paste it in .env.local as NEXT_PUBLIC_WEB3FORMS_KEY
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

type Status = "idle" | "loading" | "success" | "error";
type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

const MSG_MAX = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_BAD = /[\d<>@#$%^&*()_=+[\]{}|\\/:;"~`!?]/;

function validate(field: Field, raw: string): string | undefined {
  const v = raw.trim();
  if (field === "name") {
    if (!v) return "Please enter your name.";
    if (v.length < 2) return "Name must be at least 2 characters.";
    if (v.length > 60) return "Name must be 60 characters or fewer.";
    if (NAME_BAD.test(v)) return "Name can't contain numbers or special characters.";
  }
  if (field === "email") {
    if (!v) return "Please enter your email address.";
    if (v.length > 100) return "Email must be 100 characters or fewer.";
    if (!EMAIL_RE.test(v)) return "Enter a valid email, like you@example.com.";
  }
  if (field === "message") {
    if (!v) return "Please write a message.";
    if (v.length < 10) return "Message must be at least 10 characters.";
    if (v.length > MSG_MAX) return `Message must be ${MSG_MAX} characters or fewer.`;
  }
  return undefined;
}

// ── Celebration (whole card) ─────────────────────────────────────────────────
type Shape = "rect" | "circle" | "strip" | "tri" | "star";
type Origin = "left" | "right" | "center";
type Piece = {
  id: number; from: Origin; dx: number; rise: number; drop: number; rot: number;
  size: number; color: string; shape: Shape; delay: number; dur: number;
};
const CONFETTI = ["#a78bfa", "#ec4899", "#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#fb923c"];
const SHAPES: Shape[] = ["rect", "circle", "strip", "tri", "star"];
const ORIGINS: Origin[] = ["left", "right", "center"];

function makePieces(n: number): Piece[] {
  return Array.from({ length: n }, (_, id) => {
    const from = ORIGINS[id % ORIGINS.length];
    // degrees above the horizontal: corner cannons fire inwards, the centre fires straight up
    const deg = from === "center" ? 65 + Math.random() * 50 : 30 + Math.random() * 50;
    const a = (deg * Math.PI) / 180;
    const dist = 220 + Math.random() * 320;
    const dx = Math.cos(a) * dist;
    return {
      id,
      from,
      dx: from === "right" ? -dx : dx,
      rise: Math.sin(a) * dist,
      drop: 120 + Math.random() * 200,
      rot: (Math.random() - 0.5) * 900,
      size: 6 + Math.random() * 7,
      color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      delay: Math.random() * 0.18,
      dur: 1.8 + Math.random() * 1.2,
    };
  });
}

const STAR = "polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)";
function shapeStyle(c: Piece): React.CSSProperties {
  const base = { background: c.color };
  switch (c.shape) {
    case "circle": return { ...base, width: c.size, height: c.size, borderRadius: 9999 };
    case "strip": return { ...base, width: c.size * 0.32, height: c.size * 2.2, borderRadius: 2 };
    case "tri": return { ...base, width: c.size, height: c.size, clipPath: "polygon(50% 0,100% 100%,0 100%)" };
    case "star": return { ...base, width: c.size * 1.5, height: c.size * 1.5, clipPath: STAR };
    default: return { ...base, width: c.size, height: c.size * 0.6, borderRadius: 2 };
  }
}
const ORIGIN_POS: Record<Origin, string> = {
  left: "bottom-6 left-8",
  right: "bottom-6 right-8",
  center: "bottom-0 left-1/2",
};

/** Two corner cannons + a centre burst, clipped to the card. */
function Popper({ pieces }: { pieces: Piece[] }) {
  if (!pieces.length) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl" aria-hidden="true">
      {(["left", "right"] as const).map((side) => (
        <motion.span
          key={side}
          className={`absolute bottom-3 text-3xl ${side === "left" ? "left-4" : "right-4"}`}
          style={{ scaleX: side === "left" ? -1 : 1 }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.25, 1, 1], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.6, times: [0, 0.12, 0.25, 1] }}
        >
          🎉
        </motion.span>
      ))}
      {pieces.map((c) => (
        <motion.span
          key={c.id}
          className={`absolute ${ORIGIN_POS[c.from]}`}
          style={shapeStyle(c)}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scaleX: 1 }}
          animate={{
            x: [0, c.dx * 0.8, c.dx],
            y: [0, -c.rise, -c.rise + c.drop],
            opacity: [1, 1, 0],
            rotate: c.rot,
            scaleX: [1, -1, 1, -1, 1], // paper flutter
          }}
          transition={{ duration: c.dur, delay: c.delay, ease: "easeOut", times: [0, 0.42, 1], scaleX: { duration: c.dur, ease: "linear" } }}
        />
      ))}
    </div>
  );
}

/** Replaces the form once the message is sent. */
function Submitted({ name, onReset }: { name: string; onReset: () => void }) {
  return (
    <motion.div
      key="done"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45 }}
      className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center sm:p-10 lg:p-14"
      role="status"
    >
      <div className="relative mb-2 grid size-20 place-items-center">
        <motion.span
          className="absolute inset-0 rounded-full border-2"
          style={{ borderColor: "var(--ok)" }}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: [0.7, 1.6], opacity: [0.7, 0] }}
          transition={{ duration: 1.3, delay: 0.35, repeat: 2 }}
        />
        <motion.span
          className="grid size-20 place-items-center rounded-full border"
          style={{
            background: "color-mix(in srgb, var(--ok) 14%, transparent)",
            borderColor: "color-mix(in srgb, var(--ok) 45%, transparent)",
          }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 15 }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <motion.path
              d="m5 12.5 4.5 4.5L19 7.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.35, duration: 0.5, ease: "easeOut" }}
            />
          </svg>
        </motion.span>
      </div>
      <span className="font-mono text-[10px] uppercase tracking-[0.28em]" style={{ color: "var(--ok)" }}>
        Submitted
      </span>
      <h3 className="font-serif text-[clamp(26px,3vw,38px)] leading-tight tracking-tight text-[var(--ink)]">
        Message received{name ? ", " : ""}
        {name && <span className="grad-text italic">{name}</span>}.
      </h3>
      <p className="max-w-xs text-sm leading-relaxed text-[var(--ink-2)]">
        Thanks for reaching out. It&apos;s in my inbox and I&apos;ll get back to you soon.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 text-sm text-[var(--muted)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
      >
        Send another message
      </button>
    </motion.div>
  );
}

// ── Form field helpers ───────────────────────────────────────────────────────
function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="font-mono text-[10px] font-medium tracking-widest uppercase text-[var(--ink-2)]">
      {children}
      <span className="ml-1 text-[var(--err)]" aria-hidden="true">*</span>
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-2 rounded-lg border px-3 py-2 font-mono text-[11px] leading-snug text-[var(--err)]"
      style={{
        background: "color-mix(in srgb, var(--err) 10%, transparent)",
        borderColor: "color-mix(in srgb, var(--err) 28%, transparent)",
      }}
    >
      <span aria-hidden="true">✗</span>
      {message}
    </p>
  );
}

const FIELD_BASE =
  "w-full rounded-t-md border-0 border-b-2 bg-[var(--ink)]/[0.04] px-3 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-colors duration-200 hover:bg-[var(--ink)]/[0.06] focus:bg-[var(--violet)]/[0.07] disabled:opacity-50";
const FIELD_OK = "border-[var(--ink)]/25 hover:border-[var(--ink)]/45 focus:border-[var(--violet)]";
const FIELD_BAD = "border-[var(--err)]";

const FIELDS: Field[] = ["name", "email", "message"];
const HELP = ["Full-stack web apps", "AI chatbot & SaaS integrations", "Speed, SEO & Core Web Vitals"];
const EMPTY: Record<Field, string> = { name: "", email: "", message: "" };
const firstName = (name: string) => name.trim().split(/\s+/)[0].slice(0, 20);

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [sentName, setSentName] = useState("");
  const [pieces, setPieces] = useState<Piece[]>([]);

  // party popper on success (generated client-side only, after the submit)
  useEffect(() => {
    if (status !== "success") {
      setPieces([]);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPieces(makePieces(72));
    const t = setTimeout(() => setPieces([]), 3600);
    return () => clearTimeout(t);
  }, [status]);

  // validity is derived from the values, so the button state can never go stale
  const errors: Errors = {
    name: validate("name", values.name),
    email: validate("email", values.email),
    message: validate("message", values.message),
  };
  const remaining = FIELDS.filter((f) => errors[f]).length;
  const allValid = remaining === 0;
  const hasInput = FIELDS.some((f) => values[f]);
  const first = errors.name ? "" : firstName(values.name);
  const sent = status === "success";
  const busy = status === "loading" || sent;
  // an error is shown once the field was left (touched) and stays live until fixed
  const showErr = (f: Field) => (touched[f] ? errors[f] : undefined);

  const set = (f: Field, v: string) => {
    setValues((prev) => ({ ...prev, [f]: v }));
    if (status === "error") setStatus("idle");
  };
  const touch = (f: Field) => setTouched((prev) => ({ ...prev, [f]: true }));
  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setStatus("idle");
  };

  // shared props for every controlled field (value, a11y, validation styling)
  const fieldProps = (f: Field) => ({
    name: f,
    value: values[f],
    required: true,
    "aria-required": true,
    "aria-invalid": !!showErr(f),
    "aria-describedby": showErr(f) ? `contact-${f}-error` : undefined,
    disabled: busy,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f, e.target.value),
    onBlur: () => touch(f),
    className: `${FIELD_BASE} ${showErr(f) ? FIELD_BAD : FIELD_OK}`,
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!allValid || busy) {
      // Enter key etc.: reveal every problem and jump to the first one
      setTouched({ name: true, email: true, message: true });
      const invalid = FIELDS.find((f) => errors[f]);
      if (invalid) (e.currentTarget.elements.namedItem(invalid) as HTMLElement | null)?.focus();
      return;
    }
    // Honeypot: bots fill it in, real users never see it
    if ((e.currentTarget.elements.namedItem("botcheck") as HTMLInputElement | null)?.value) return;
    if (!WEB3FORMS_KEY) {
      console.error("Contact form: NEXT_PUBLIC_WEB3FORMS_KEY is not set. Add it to .env (see .env.example) and restart the dev server.");
      setStatus("error");
      return;
    }
    setStatus("loading");

    const name = values.name.trim();
    const data = {
      access_key: WEB3FORMS_KEY,
      name,
      email: values.email.trim(),
      message: values.message.trim(),
      subject: `Portfolio Contact: ${name}`,
      from_name: "Riya Portfolio",
    };

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (json.success) {
        setStatus("success");
        setSentName(firstName(name));
        setValues(EMPTY);
        setTouched({});
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="max-w-6xl mx-auto px-6">
        <AnimateIn className="mb-12">
          <SectionLabel index="05" label="Contact" />
          <h2 className="font-serif text-[clamp(36px,5vw,72px)] leading-[1] tracking-tight mt-4">
            Let&apos;s <span className="grad-text italic">Talk</span>.
          </h2>
        </AnimateIn>

        <AnimateIn delay={0.15}>
          <div
            className="relative overflow-hidden rounded-2xl border transition-colors duration-700"
            style={{
              borderColor: sent ? "color-mix(in srgb, var(--ok) 25%, transparent)" : "var(--line)",
              background: "var(--bg-2)",
            }}
          >
            {/* Inner gradient */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(600px 400px at 100% 0%, color-mix(in srgb, var(--pink) 20%, transparent), transparent 60%), radial-gradient(600px 500px at 0% 100%, color-mix(in srgb, var(--violet) 22%, transparent), transparent 60%)",
              }}
            />

            {/* Success highlight: soft green wash + a gradient line travelling around the card border */}
            <AnimatePresence>
              {sent && (
                <motion.div
                  key="highlight"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 rounded-2xl"
                  style={{
                    background: "radial-gradient(700px 420px at 75% 50%, color-mix(in srgb, var(--ok) 10%, transparent), transparent 70%)",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                >
                  <div className="border-beam absolute inset-0" />
                  <div className="border-beam absolute inset-0 opacity-60 blur-[6px]" />
                </motion.div>
              )}
            </AnimatePresence>

            <Popper pieces={pieces} />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2">
              {/* Left: info */}
              <div className="p-8 sm:p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-[var(--line)]">
                <h3 className="font-serif text-[clamp(28px,3.2vw,40px)] leading-[1.1] tracking-tight text-[var(--ink)]" aria-live="polite">
                  {sent && sentName ? (
                    <>
                      Thank you, <span className="grad-text italic">{sentName}</span>.
                    </>
                  ) : first ? (
                    <>
                      Nice to meet you, <span className="grad-text italic">{first}</span>.
                    </>
                  ) : (
                    <>
                      Tell me about <span className="grad-text italic">your project</span>.
                    </>
                  )}
                </h3>

                <p className="mb-6 mt-4 max-w-sm text-[15px] leading-relaxed text-[var(--ink-2)]">
                  {sent
                    ? "Your message is on its way to my inbox. I'll get back to you soon."
                    : "Open to new opportunities, ambitious projects, and meaningful collaborations. Let's create something worth talking about."}
                </p>

                {/* live brief: mirrors what the visitor types */}
                <div
                  className="mb-6 overflow-x-auto rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-3 font-mono text-[12px] leading-relaxed"
                  aria-hidden="true"
                >
                  <span className="text-[var(--muted)]">riya ~ $ </span>
                  <span style={{ color: "var(--code-kw)" }}>const </span>
                  <span style={{ color: "var(--code-ident)" }}>brief</span>
                  <span style={{ color: "var(--code-punct)" }}> = {"{ "}</span>
                  <span style={{ color: "var(--code-key)" }}>client</span>
                  <span style={{ color: "var(--code-punct)" }}>: </span>
                  <span style={{ color: "var(--code-str)" }}>&quot;{first || "you"}&quot;</span>
                  <span style={{ color: "var(--code-punct)" }}>, </span>
                  <span style={{ color: "var(--code-key)" }}>status</span>
                  <span style={{ color: "var(--code-punct)" }}>: </span>
                  <span style={{ color: allValid || sent ? "var(--ok)" : "var(--code-arr)" }}>
                    &quot;{sent ? "sent" : allValid ? "ready" : "drafting"}&quot;
                  </span>
                  <span style={{ color: "var(--code-punct)" }}>{" };"}</span>
                  <span className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-[var(--violet)] align-middle" />
                </div>

                <ul className="mb-8 space-y-2.5">
                  {HELP.map((h) => (
                    <li key={h} className="flex items-center gap-3 text-sm text-[var(--ink-2)]">
                      <span
                        className="grid size-5 shrink-0 place-items-center rounded-full text-[var(--violet)]"
                        style={{ background: "color-mix(in srgb, var(--violet) 14%, transparent)" }}
                        aria-hidden="true"
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m5 12 5 5L20 7" />
                        </svg>
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>

                <a
                  href={`mailto:${hero.email}`}
                  className="inline-flex items-center gap-3 font-serif italic text-xl sm:text-2xl text-[var(--ink)] border-b border-[var(--line-strong)] pb-1 hover:text-[var(--pink-soft)] hover:border-[var(--pink-soft)] transition-all duration-200 break-all"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  {hero.email}
                </a>

                <div className="flex gap-3 mt-8">
                  <a
                    href={hero.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="w-11 h-11 rounded-xl flex items-center justify-center border border-[var(--ink)]/15 bg-[var(--ink)]/[0.04] text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 .5C5.73.5.86 5.37.86 11.64c0 4.91 3.18 9.07 7.59 10.54.55.1.75-.24.75-.53v-1.85c-3.09.67-3.74-1.49-3.74-1.49-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.67.08-.67 1.11.08 1.69 1.14 1.69 1.14.99 1.69 2.6 1.2 3.23.92.1-.72.39-1.2.7-1.48-2.47-.28-5.06-1.23-5.06-5.49 0-1.21.43-2.2 1.14-2.98-.11-.28-.49-1.41.11-2.94 0 0 .93-.3 3.05 1.14a10.5 10.5 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.66.11 2.94.71.78 1.14 1.77 1.14 2.98 0 4.27-2.6 5.21-5.07 5.48.4.34.76 1.02.76 2.05v3.04c0 .3.2.64.76.53 4.4-1.47 7.58-5.63 7.58-10.54C23.14 5.37 18.27.5 12 .5Z" />
                    </svg>
                  </a>
                  <a
                    href={hero.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="w-11 h-11 rounded-xl flex items-center justify-center border border-[var(--linkedin)]/30 bg-[var(--linkedin)]/10 text-[var(--linkedin)] hover:border-[var(--linkedin)] hover:bg-[var(--linkedin)] hover:text-snow hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.72C24 .77 23.21 0 22.23 0Z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Right: form, swapped for the submitted state on success */}
              <AnimatePresence mode="wait" initial={false}>
                {sent ? (
                  <Submitted key="done" name={sentName} onReset={reset} />
                ) : (
                  <motion.form
                    key="form"
                    className="flex flex-col gap-6 bg-[var(--surface)]/70 p-8 sm:p-10 lg:p-14"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Honeypot: hidden from real users */}
                    <input type="text" name="botcheck" defaultValue="" className="hidden" tabIndex={-1} aria-hidden="true" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="contact-name">Name</FieldLabel>
                        <input
                          id="contact-name"
                          type="text"
                          placeholder="Your name"
                          autoComplete="name"
                          maxLength={60}
                          {...fieldProps("name")}
                        />
                        <FieldError id="contact-name-error" message={showErr("name")} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                        <input
                          id="contact-email"
                          type="email"
                          inputMode="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          maxLength={100}
                          {...fieldProps("email")}
                        />
                        <FieldError id="contact-email-error" message={showErr("email")} />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                      <textarea
                        id="contact-message"
                        placeholder="Tell me about your project or opportunity..."
                        rows={3}
                        maxLength={MSG_MAX}
                        {...fieldProps("message")}
                        className={`${fieldProps("message").className} resize-none`}
                      />
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <FieldError id="contact-message-error" message={showErr("message")} />
                        </div>
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--muted)]">
                          {values.message.length}/{MSG_MAX}
                        </span>
                      </div>
                    </div>

                    {status === "error" && (
                      <div
                        className="text-sm rounded-xl px-4 py-3 border"
                        style={{ background: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.2)", color: "var(--err)" }}
                        role="alert"
                      >
                        Something went wrong. Email me directly at{" "}
                        <a href={`mailto:${hero.email}`} className="underline hover:opacity-80">
                          {hero.email}
                        </a>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                      <button
                        type="submit"
                        disabled={!allValid || busy}
                        title={allValid ? undefined : "Fill in all required fields to send"}
                        className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full font-semibold text-sm text-[#050508] overflow-hidden relative group disabled:opacity-60 disabled:saturate-[.8] disabled:cursor-not-allowed transition-opacity duration-200"
                        style={{ background: "var(--grad)" }}
                      >
                        {status === "loading" ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                            <span>Sending…</span>
                          </>
                        ) : (
                          <>
                            <span>Send message</span>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M5 12h14" />
                              <path d="m13 5 7 7-7 7" />
                            </svg>
                          </>
                        )}
                        <span className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-200" />
                      </button>
                      {hasInput && !busy && (
                        <button
                          type="button"
                          onClick={reset}
                          className="text-sm text-[var(--muted)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
                        >
                          Clear
                        </button>
                      )}
                      {!allValid && !busy && (
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                          {remaining} of {FIELDS.length} fields to go
                        </span>
                      )}
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </AnimateIn>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs text-[var(--muted)] tracking-wider">
            © 2026 · Riya · Designed &amp; built from scratch.
          </p>
          <p className="font-serif italic text-base text-[var(--ink-2)]">Made with ☕ in New Delhi.</p>
        </div>
      </div>
    </section>
  );
}
