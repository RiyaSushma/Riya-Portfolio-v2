"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { experiences } from "@/lib/data";
import { AnimateIn } from "@/components/ui/animate-in";
import { SectionLabel } from "@/components/ui/section-label";

// Brand colours for stack chips
const TECH_COLORS: Record<string, string> = {
  "Angular 18": "#DD0031",
  Angular: "#DD0031",
  NgRx: "#BA2BD2",
  "Next.js": "var(--ink)",
  "OAuth 2.0": "#EB5424",
  TypeScript: "#3178C6",
  "Node.js": "#339933",
  GCP: "#4285F4",
  Mixpanel: "#9B6DD8",
  Shopify: "#7AB55C",
  "Tailwind CSS": "#06B6D4",
  Laravel: "#FF2D20",
  "Remix.js": "#a78bfa",
  Prisma: "#818cf8",
  GraphQL: "#E10098",
};

const VISIBLE = 4; // highlights shown before "Show all"

type Exp = (typeof experiences)[number];

// ── Node on the line (company logo) ──────────────────────────────────────────
function Node({ exp }: { exp: Exp }) {
  const full = exp.type === "Full-time";
  const product = "product" in exp ? exp.product : undefined;
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-35% 0px -35% 0px" }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={`relative z-10 grid size-12 place-items-center rounded-2xl border bg-panel p-1 ${
        full ? "border-[var(--violet)]/50" : "border-white/10"
      }`}
      title={exp.company}
    >
      <span className="grid size-full place-items-center overflow-hidden rounded-xl bg-snow">
        <Image src={exp.logo} alt={`${exp.company} logo`} width={26} height={26} unoptimized className="size-[26px] object-contain" />
      </span>
      {/* product badge: the BotPenguin platform built by the employer */}
      {product && (
        <span
          className="absolute -bottom-2 -right-2 grid size-[22px] place-items-center rounded-full border border-[var(--line-strong)] bg-snow"
          title="BotPenguin (a Relinns product)"
        >
          <Image src={product} alt="BotPenguin logo" width={14} height={14} unoptimized className="size-3.5 object-contain" />
        </span>
      )}
    </motion.div>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────────
function Card({ exp, side }: { exp: Exp; side: "left" | "right" | "mobile" }) {
  const [all, setAll] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const extra = exp.highlights.length - VISIBLE;
  const list = all ? exp.highlights : exp.highlights.slice(0, VISIBLE);

  // Collapsing shrinks the card and drags the button up the page. Pin the button to its on-screen
  // position for the length of the collapse so it stays under the cursor instead of jumping away.
  const toggle = () => {
    const btn = toggleRef.current;
    if (all && btn) {
      const top = btn.getBoundingClientRect().top;
      const end = performance.now() + 450;
      const hold = () => {
        const drift = btn.getBoundingClientRect().top - top;
        if (Math.abs(drift) > 0.5) window.scrollTo({ top: window.scrollY + drift, behavior: "instant" });
        if (performance.now() < end) requestAnimationFrame(hold);
      };
      requestAnimationFrame(hold);
    }
    setAll((v) => !v);
  };

  return (
    <motion.article
      // mobile slides up instead of sideways, so it never pokes past the screen edge
      initial={side === "mobile" ? { opacity: 0, y: 24 } : { opacity: 0, x: side === "left" ? -40 : 40 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-white/[0.08] bg-panel p-6 transition-colors duration-300 hover:border-white/15 sm:p-7"
    >
      <p className="font-mono text-[10.5px] font-semibold uppercase italic tracking-[0.16em] text-[var(--violet)]">
        <span className="md:hidden">{exp.period} · </span>
        {exp.type}
      </p>
      <h3 className="mt-3 font-serif text-[clamp(22px,2.2vw,28px)] leading-tight text-white">{exp.role}</h3>
      <p className="mt-1.5 flex items-center gap-2 text-sm text-[var(--ink-2)]">
        <span className="size-1.5 rounded-full bg-[var(--pink)]" />
        {exp.company}
      </p>

      <ul className="mt-5 space-y-2.5">
        <AnimatePresence initial={false}>
          {list.map((h, i) => (
            <motion.li
              key={h}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, delay: i >= VISIBLE ? (i - VISIBLE) * 0.03 : 0 }}
              className="flex gap-3 overflow-hidden text-[13.5px] leading-relaxed text-[var(--ink-2)]/85"
            >
              <span className="mt-2 size-1 shrink-0 rounded-full bg-[var(--violet)]" />
              {h}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {extra > 0 && (
        <button
          ref={toggleRef}
          type="button"
          onClick={toggle}
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--violet)] transition-colors hover:text-white"
        >
          {all ? "Show less" : `Show all ${exp.highlights.length}`}
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className={`transition-transform duration-300 ${all ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      )}

      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-5">
        {exp.stack.map((s) => {
          const c = TECH_COLORS[s] ?? "var(--ink-2)";
          return (
            <span
              key={s}
              style={{ ["--t-base" as string]: c }}
              className="adapt rounded-full border border-[var(--t)]/35 px-2.5 py-1 font-mono text-[10.5px] text-[var(--t)]"
            >
              {s}
            </span>
          );
        })}
      </div>
    </motion.article>
  );
}

// ── Date marker on the opposite side ─────────────────────────────────────────
function DateSide({ exp, align }: { exp: Exp; align: "left" | "right" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: 0.15 }}
      className={`hidden pt-3 md:block ${align === "right" ? "text-right" : "text-left"}`}
    >
      <p className="font-serif text-[clamp(22px,2.4vw,32px)] italic leading-none text-white/80">{exp.period}</p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">{exp.company}</p>
    </motion.div>
  );
}

// ── Section ──────────────────────────────────────────────────────────────────
export function Experience() {
  const lineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: lineRef, offset: ["start 65%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section id="experience" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <AnimateIn className="mb-12 sm:mb-16">
          <SectionLabel index="02" label="Experience" />
          <h2 className="mt-4 font-serif text-[clamp(36px,5vw,72px)] leading-[1] tracking-tight">
            Where I’ve <span className="grad-text italic">Shipped</span>.
          </h2>
        </AnimateIn>

        <div ref={lineRef} className="relative">
          {/* straight line: track + scroll-driven fill */}
          <div aria-hidden="true" className="absolute bottom-0 left-6 top-0 w-px -translate-x-1/2 bg-white/[0.08] md:left-1/2" />
          <motion.div
            aria-hidden="true"
            style={{ scaleY: fill }}
            className="absolute bottom-0 left-6 top-0 w-px origin-top -translate-x-1/2 bg-gradient-to-b from-[var(--violet)] via-[var(--pink)] to-[var(--violet)] md:left-1/2"
          />

          <ol className="space-y-12 md:space-y-20">
            {experiences.map((exp, i) => {
              const left = i % 2 === 0;
              return (
                <li
                  key={exp.id}
                  className="grid grid-cols-[48px_1fr] items-start gap-x-5 md:grid-cols-[1fr_48px_1fr] md:gap-x-10"
                >
                  {/* left column (desktop) */}
                  <div className="hidden md:block">
                    {left ? <Card exp={exp} side="left" /> : <DateSide exp={exp} align="right" />}
                  </div>

                  {/* node */}
                  <div className="sticky top-28 flex justify-center pt-2">
                    <Node exp={exp} />
                  </div>

                  {/* right column (desktop) / only column (mobile) */}
                  <div>
                    <div className="md:hidden">
                      <Card exp={exp} side="mobile" />
                    </div>
                    <div className="hidden md:block">
                      {left ? <DateSide exp={exp} align="left" /> : <Card exp={exp} side="right" />}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
