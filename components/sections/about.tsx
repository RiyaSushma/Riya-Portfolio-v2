"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { AnimateIn } from "@/components/ui/animate-in";
import { SectionLabel } from "@/components/ui/section-label";

/*
 * About - presented as a design-tool canvas (Figma-like).
 * Every block is a "frame": hover it (or its layer) to select it and see
 * its live size, handles and inspector properties.
 */

const SEL = "#0d99ff"; // design-tool selection blue

const STATS = [
  { value: 2, suffix: "+", label: "Years shipping", note: "production SaaS" },
  { value: 80, suffix: "k+", label: "Businesses served", note: "on BotPenguin" },
  { value: 500, suffix: "+", label: "Customers", note: "on a feature I shipped" },
  { value: 98, suffix: "", label: "PageSpeed", note: "homepage, up from 75" },
];

const FOCUS = ["Auth & MFA", "OAuth 2.0", "Payments", "Integrations", "Core Web Vitals", "CDN caching", "GCP"];

const CERTS = [
  { title: "Generative AI & Machine Learning", issuer: "IIT Guwahati", year: "2025" },
  { title: "Python for Data Science", issuer: "IBM", year: "2025" },
];

type LayerId = "statement" | "stats" | "story" | "education" | "certs";

const LAYERS: { id: LayerId; name: string; kind: "frame" | "text" | "component"; props: [string, string][] }[] = [
  { id: "statement", name: "Statement", kind: "text", props: [["Font", "Instrument Serif"], ["Style", "Regular / Italic"], ["Fill", "Violet → Pink"], ["Role", "Full-Stack Engineer"]] },
  { id: "stats", name: "Impact / Stats", kind: "component", props: [["Variant", "Count-up"], ["Items", "4"], ["Source", "Resume, verified"], ["Motion", "ease-out 1.4s"]] },
  { id: "story", name: "Focus areas", kind: "frame", props: [["Layout", "Auto layout →"], ["Gap", "8"], ["Wrap", "On"], ["Chips", `${FOCUS.length}`]] },
  { id: "education", name: "Education", kind: "frame", props: [["Degree", "B.Tech CSE"], ["CGPA", "8.49"], ["Year", "2023"], ["Uni", "AKTU"]] },
  { id: "certs", name: "Certifications", kind: "frame", props: [["Items", `${CERTS.length}`], ["Issuers", "IIT-G, IBM"], ["Year", "2025"], ["Divider", "1px / 6%"]] },
];

// ── Count-up number ──────────────────────────────────────────────────────────
function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1400);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);

  return (
    <span ref={ref} aria-label={`${to}${suffix}`}>
      {n}
      {suffix}
    </span>
  );
}

// ── Frame: selectable block with name tag, handles and live size ─────────────
function Frame({
  id,
  name,
  active,
  onSelect,
  className = "",
  delay = 0,
  children,
}: {
  id: LayerId;
  name: string;
  active: boolean;
  onSelect: (id: LayerId) => void;
  className?: string;
  delay?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) })
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => onSelect(id)}
      onFocus={() => onSelect(id)}
      initial={{ opacity: 0, y: 28, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`group/frame relative ${className}`}
    >
      {/* name tag */}
      <span
        className={`absolute -top-6 left-0 flex items-center gap-1.5 font-mono text-[10.5px] transition-colors ${
          active ? "text-[#0d99ff]" : "text-white/30"
        }`}
      >
        <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M3 0v10M7 0v10M0 3h10M0 7h10" stroke="currentColor" strokeWidth="1" />
        </svg>
        {name}
      </span>

      {children}

      {/* selection chrome */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.015 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] outline outline-1 outline-offset-2"
        style={{ outlineColor: SEL }}
      >
        {["-left-[7px] -top-[7px]", "-right-[7px] -top-[7px]", "-left-[7px] -bottom-[7px]", "-right-[7px] -bottom-[7px]"].map((pos) => (
          <span key={pos} className={`absolute size-2 border bg-white ${pos}`} style={{ borderColor: SEL }} />
        ))}
        <span
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 rounded px-1.5 py-0.5 font-mono text-[10px] text-snow"
          style={{ background: SEL }}
        >
          {size.w} × {size.h}
        </span>
      </motion.div>
    </motion.div>
  );
}

// ── Word-by-word reveal ──────────────────────────────────────────────────────
function Reveal({ parts }: { parts: { text: string; accent?: boolean }[] }) {
  let i = 0;
  return (
    <>
      {parts.map((part, pi) =>
        part.text.split(" ").filter(Boolean).map((w) => {
          const idx = i++;
          return (
            <span key={`${pi}-${idx}`} className="inline-block overflow-hidden pb-[0.12em] align-top">
              <motion.span
                className={`inline-block ${part.accent ? "grad-text italic" : ""}`}
                initial={{ y: "110%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: 0.15 + idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}&nbsp;
              </motion.span>
            </span>
          );
        })
      )}
    </>
  );
}


// ── Small UI bits ────────────────────────────────────────────────────────────
function LayerIcon({ kind }: { kind: "frame" | "text" | "component" }) {
  if (kind === "text")
    return <span className="w-3 text-center font-serif text-[11px] leading-none">T</span>;
  if (kind === "component")
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 1 8.5 3.5 6 6 3.5 3.5ZM6 6l2.5 2.5L6 11 3.5 8.5Z" fill="none" stroke="currentColor" />
      </svg>
    );
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.5 0v12M8.5 0v12M0 3.5h12M0 8.5h12" stroke="currentColor" />
    </svg>
  );
}

const TOOLS = [
  // move, frame, text, pen
  "M4 3l14 7-6 2-2 6z",
  "M7 3v18M17 3v18M3 7h18M3 17h18",
  "M5 5h14M12 5v14",
  "M12 19l7-7-4-4-7 7-2 6zM15 8l-3-3",
];

// ── About Section ───────────────────────────────────────────────────────────
export function About() {
  const [active, setActive] = useState<LayerId>("statement");
  const [paused, setPaused] = useState(false);
  const winRef = useRef<HTMLDivElement>(null);
  const inView = useInView(winRef, { margin: "-20%" });
  const layer = LAYERS.find((l) => l.id === active)!;
  const activeIdx = LAYERS.findIndex((l) => l.id === active);
  const sel = (id: LayerId) => setActive(id);

  // Auto-play selection like a designer clicking through frames
  useEffect(() => {
    if (paused || !inView) return;
    const t = setInterval(() => {
      setActive((cur) => LAYERS[(LAYERS.findIndex((l) => l.id === cur) + 1) % LAYERS.length].id);
    }, 2600);
    return () => clearInterval(t);
  }, [paused, inView]);

  return (
    <section id="about" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section header */}
        <AnimateIn className="mb-10 flex flex-col gap-5 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="01" label="About" />
            <h2 className="mt-4 font-serif text-[clamp(40px,6vw,80px)] leading-[0.95] tracking-tight">
              A <span className="grad-text italic">Builder</span>, Not a Typer.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--muted)]">
            I think like a designer and ship like an engineer. Hover any frame to inspect it.
          </p>
        </AnimateIn>

        {/* Design-tool window */}
        <AnimateIn delay={0.1}>
          <div
            ref={winRef}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="overflow-hidden rounded-2xl border border-white/[0.08] bg-panel-2"
          >
            {/* Toolbar */}
            <div className="flex items-center gap-3 border-b border-white/[0.06] px-3 py-2 sm:px-4">
              <div className="flex items-center gap-1">
                {TOOLS.map((d, i) => (
                  <span
                    key={d}
                    className={`relative grid size-8 place-items-center rounded-md transition-colors ${i === activeIdx % TOOLS.length ? "text-snow" : "text-white/50"}`}
                  >
                    {i === activeIdx % TOOLS.length && (
                      <motion.span layoutId="about-tool" className="absolute inset-0 -z-0 rounded-md bg-[#0d99ff]" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
                    )}
                    <svg className="relative" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                      <path d={d} />
                    </svg>
                  </span>
                ))}
              </div>
              <span className="mx-auto hidden font-mono text-[11px] text-white/50 sm:block">
                Portfolio <span className="text-white/25">/</span> <span className="text-white/80">about-riya</span>
              </span>
              <div className="ml-auto flex items-center gap-3 sm:ml-0">
                <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-[var(--violet)] to-[var(--pink)] font-serif text-[11px] italic text-snow ring-2 ring-panel-2">
                  R
                </span>
                <span className="hidden font-mono text-[11px] text-white/40 sm:inline">100%</span>
                <span className="rounded-md bg-[#0d99ff] px-3 py-1 text-[11px] font-semibold text-snow">Share</span>
              </div>
            </div>

            <div className="flex">
              {/* Layers panel */}
              <aside className="hidden w-40 shrink-0 border-r border-white/[0.06] p-3 xl:block">
                <p className="px-2 pb-2 text-[11px] font-semibold text-white/70">Layers</p>
                <ul className="space-y-0.5">
                  {LAYERS.map((l) => (
                    <li key={l.id}>
                      <button
                        type="button"
                        onMouseEnter={() => sel(l.id)}
                        onClick={() => sel(l.id)}
                        className={`relative flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] transition-colors ${
                          active === l.id ? "text-white" : "text-white/55 hover:bg-white/[0.04]"
                        }`}
                      >
                        {active === l.id && (
                          <motion.span layoutId="about-layer" className="absolute inset-0 rounded-md bg-[#0d99ff]/15 ring-1 ring-[#0d99ff]/40" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                        )}
                        <span className={`relative ${active === l.id ? "text-[#0d99ff]" : "text-white/40"}`}>
                          <LayerIcon kind={l.kind} />
                        </span>
                        <span className="relative">{l.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>

              {/* Canvas */}
              <div className="relative min-w-0 flex-1 bg-black bg-[radial-gradient(rgb(var(--c-fg)/0.07)_1px,transparent_1px)] [background-size:22px_22px]">
                {/* rulers */}
                <div aria-hidden="true" className="h-5 border-b border-white/[0.05] bg-panel-2 bg-[repeating-linear-gradient(90deg,rgb(var(--c-fg)/0.12)_0_1px,transparent_1px_50px)] [background-size:50px_6px] bg-bottom bg-repeat-x" />

                {/* multiplayer cursor */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute z-30 hidden md:block"
                  animate={{ left: ["12%", "62%", "70%", "22%", "12%"], top: ["14%", "30%", "64%", "78%", "14%"] }}
                  transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 2l16 9-7 2-3 7z" fill="#f472b6" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
                  </svg>
                  <span className="ml-4 inline-block rounded-md rounded-tl-none bg-[#f472b6] px-2 py-0.5 text-[11px] font-medium text-snow">
                    Riya
                  </span>
                </motion.div>

                <div className="space-y-8 p-5 pt-9 sm:p-7 sm:pt-10">
                  {/* Statement */}
                  <Frame id="statement" name="Statement" active={active === "statement"} onSelect={sel} className="rounded-sm">
                    <p className="max-w-3xl font-serif text-[clamp(22px,2.4vw,32px)] leading-[1.15] tracking-tight text-[var(--ink)]">
                      <Reveal
                        parts={[
                          { text: "I build" },
                          { text: "production SaaS", accent: true },
                          { text: "that ships reliably, loads fast and scales, for 80,000+ businesses on BotPenguin." },
                        ]}
                      />
                    </p>
                  </Frame>

                  {/* Focus chips */}
                  <Frame id="story" name="Focus areas" active={active === "story"} onSelect={sel} className="rounded-sm" delay={0.05}>
                    <div className="flex flex-wrap gap-2">
                      {FOCUS.map((f, i) => (
                        <motion.span
                          key={f}
                          initial={{ opacity: 0, scale: 0.9 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + i * 0.05 }}
                          className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--ink-2)] transition-colors hover:border-[var(--violet)]/60 hover:text-white"
                        >
                          {f}
                        </motion.span>
                      ))}
                    </div>
                  </Frame>

                  {/* Stats */}
                  <Frame id="stats" name="Impact / Stats" active={active === "stats"} onSelect={sel} className="rounded-2xl" delay={0.1}>
                    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-4">
                      {STATS.map((s) => (
                        <div key={s.label} className="group/stat relative bg-panel px-5 py-4 transition-colors duration-500 hover:bg-panel-2">
                          <span aria-hidden="true" className="absolute inset-x-5 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-[var(--violet)] to-[var(--pink)] transition-transform duration-500 group-hover/stat:scale-x-100" />
                          <div className="font-serif text-[clamp(30px,3vw,40px)] leading-none tracking-tight text-white">
                            <Counter to={s.value} suffix={s.suffix} />
                          </div>
                          <div className="mt-2 text-[13px] text-[var(--ink-2)]">{s.label}</div>
                          <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--muted)]">{s.note}</div>
                        </div>
                      ))}
                    </div>
                  </Frame>

                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-5">
                      {/* Education */}
                      <Frame id="education" name="Education" active={active === "education"} onSelect={sel} className="rounded-2xl" delay={0.2}>
                        <div className="h-full rounded-2xl border border-white/[0.08] bg-panel p-5">
                          <p className="font-serif text-xl leading-tight text-white">B.Tech, Computer Science &amp; Engineering</p>
                          <p className="mt-1 text-[13px] text-[var(--muted)]">Dr. APJ Abdul Kalam Technical University</p>
                          <div className="mt-3 flex gap-5 font-mono text-[11px] text-[var(--ink-2)]">
                            <span><span className="text-[var(--muted)]">CGPA </span>8.49</span>
                            <span><span className="text-[var(--muted)]">Class of </span>2023</span>
                          </div>
                        </div>
                      </Frame>

                      {/* Certifications */}
                      <Frame id="certs" name="Certifications" active={active === "certs"} onSelect={sel} className="rounded-2xl" delay={0.25}>
                        <ul className="h-full divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-panel px-5">
                          {CERTS.map((c) => (
                            <li key={c.title} className="flex items-center justify-between gap-4 py-3.5">
                              <div>
                                <p className="text-[14px] text-white">{c.title}</p>
                                <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">{c.issuer}</p>
                              </div>
                              <span className="font-mono text-[11px] text-[var(--muted)]">{c.year}</span>
                            </li>
                          ))}
                        </ul>
                      </Frame>
                  </div>
                </div>
              </div>

              {/* Inspect panel */}
              <aside className="hidden w-52 shrink-0 border-l border-white/[0.06] p-4 2xl:block">
                <div className="flex gap-4 border-b border-white/[0.06] pb-3 text-[11px] font-semibold">
                  <span className="text-white">Design</span>
                  <span className="text-white/35">Prototype</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={layer.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="mt-4 flex items-center gap-2 text-[12px] text-white">
                      <span className="text-[#0d99ff]"><LayerIcon kind={layer.kind} /></span>
                      {layer.name}
                    </p>
                    <dl className="mt-4 space-y-2.5">
                      {layer.props.map(([k, v], i) => (
                        <motion.div
                          key={k}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 * i }}
                          className="flex items-center justify-between gap-3 text-[11px]"
                        >
                          <dt className="text-white/40">{k}</dt>
                          <dd className="truncate rounded bg-white/[0.05] px-2 py-1 font-mono text-white/80">{v}</dd>
                        </motion.div>
                      ))}
                    </dl>
                  </motion.div>
                </AnimatePresence>
                <div className="mt-6 border-t border-white/[0.06] pt-4">
                  <p className="text-[11px] font-semibold text-white/70">Fill</p>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-white/60">
                    <span className="size-4 rounded bg-gradient-to-br from-[var(--violet)] to-[var(--pink)]" />
                    <span className="font-mono">brand / gradient</span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </AnimateIn>
      </div>
    </section>
  );
}
