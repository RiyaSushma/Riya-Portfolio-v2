"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

type Theme = "dark" | "light";

function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
}

/** Shared theme state + toggle with a circular reveal from `origin`. Resolves when the switch is done. */
function useThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    read();
    // keep every lamp instance in sync
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const toggle = (origin?: DOMRect): Promise<void> => {
    const next: Theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };

    if (!doc.startViewTransition || reduce) {
      applyTheme(next);
      return Promise.resolve();
    }

    const x = origin ? origin.left + origin.width / 2 : 40;
    const y = origin ? origin.top + origin.height / 2 : 40;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const vt = doc.startViewTransition(() => applyTheme(next));
    vt.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 800, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
    return vt.finished.catch(() => {});
  };

  return { on: theme === "light", toggle };
}

// ── Damped pendulum: an impulse makes the lamp swing and settle ──────────────
function usePendulum() {
  const angle = useMotionValue(0);
  const push = (velocity: number) =>
    animate(angle, 0, { type: "spring", stiffness: 38, damping: 2.6, mass: 1, velocity });
  return { angle, push };
}

// ── Brass ball-chain pull (drag down or click) ───────────────────────────────
function PullCord({ length, onPull, on }: { length: number; onPull: (r?: DOMRect) => void; on: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  // How far the chain is stretched. The string grows from its fixed top, so the chain stays
  // attached to the shade while the ball travels down (instead of the whole cord sliding away).
  const stretch = useMotionValue(0);
  const height = useTransform(stretch, (v) => length + v);

  const pull = () => {
    animate(stretch, [stretch.get(), 14, 0], { duration: 0.45, ease: "easeOut" });
    onPull(ref.current?.getBoundingClientRect());
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onTap={pull}
      onPan={(_, info) => stretch.set(Math.max(0, Math.min(18, info.offset.y * 0.6)))}
      onPanEnd={(_, info) => {
        if (info.offset.y > 18) pull();
        else animate(stretch, 0, { type: "spring", stiffness: 400, damping: 18 });
      }}
      aria-label={on ? "Pull the chain to switch to dark mode" : "Pull the chain to switch to light mode"}
      title={on ? "Pull for dark" : "Pull for light"}
      className="group flex cursor-grab touch-none flex-col items-center active:cursor-grabbing"
    >
      <motion.span
        className="w-[3px] bg-[radial-gradient(circle,#d9b779_38%,#7a5a2e_55%,transparent_62%)] [background-size:3px_3.5px]"
        style={{ height }}
      />
      <span className="-mt-px h-2.5 w-2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f6dfae,#c9a36a_45%,#6f5228)] ring-1 ring-black/20 transition-transform group-hover:scale-125" />
    </motion.button>
  );
}

// `id` must be stable and unique per lamp (fixed, not useId) so SSR and client markup match.
// Matte-black dome pendant: brass socket, rim highlight, white enamel interior, glass bulb.
function Shade({ on, size, id }: { on: boolean; size: number; id: string }) {
  const u = (n: string) => `${n}-${id}`;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 50 40" aria-hidden="true" className="overflow-visible">
      <defs>
        <linearGradient id={u("brass")} x1="0" x2="1">
          <stop offset="0" stopColor="#6f5228" />
          <stop offset=".4" stopColor="#f0d49b" />
          <stop offset=".7" stopColor="#b48a4a" />
          <stop offset="1" stopColor="#5e4421" />
        </linearGradient>
        <linearGradient id={u("dome")} x1="0" x2="1">
          <stop offset="0" stopColor="#0e0d10" />
          <stop offset=".3" stopColor="#2e2c33" />
          <stop offset=".42" stopColor="#4a4751" />
          <stop offset=".55" stopColor="#25232a" />
          <stop offset="1" stopColor="#0b0a0d" />
        </linearGradient>
        <linearGradient id={u("rim")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={u("inner")} cx=".5" cy=".2" r=".9">
          <stop offset="0" stopColor={on ? "#fff7df" : "#3a3740"} />
          <stop offset="1" stopColor={on ? "#e9d6a6" : "#18161c"} />
        </radialGradient>
        <radialGradient id={u("bulb")} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor={on ? "#ffffff" : "#8a8592"} />
          <stop offset=".5" stopColor={on ? "#fff1b8" : "#55505e"} />
          <stop offset="1" stopColor={on ? "#fbbf24" : "#2c2933"} />
        </radialGradient>
        <filter id={u("glow")} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>

      {/* warm glow (blurred), flickers on */}
      <motion.ellipse
        cx="25"
        cy="33"
        rx="13"
        ry="8"
        fill="#fde68a"
        filter={`url(#${u("glow")})`}
        initial={false}
        animate={{ opacity: on ? [0, 0.9, 0.3, 1, 0.6, 0.95] : 0 }}
        transition={{ duration: on ? 0.6 : 0.3, times: on ? [0, 0.12, 0.24, 0.4, 0.55, 1] : undefined }}
      />

      {/* socket */}
      <rect x="22" y="0" width="6" height="7" rx="1" fill={`url(#${u("brass")})`} />
      <rect x="21" y="6" width="8" height="2" rx="1" fill={`url(#${u("brass")})`} />

      {/* dome */}
      <path d="M25 7.5C13 7.5 5.5 17 4 30h42C44.5 17 37 7.5 25 7.5Z" fill={`url(#${u("dome")})`} />
      {/* edge light so it reads on dark backgrounds */}
      <path d="M25 7.5C13 7.5 5.5 17 4 30h42C44.5 17 37 7.5 25 7.5Z" fill="none" stroke={`url(#${u("rim")})`} strokeWidth=".7" />
      {/* specular sheen */}
      <path d="M17 11.5c-4 3-6.4 8-7.6 13.5" stroke="rgba(255,255,255,.35)" strokeWidth="1.1" strokeLinecap="round" fill="none" />

      {/* rolled rim + enamel interior */}
      <ellipse cx="25" cy="30" rx="21" ry="3.1" fill={`url(#${u("inner")})`} />
      <ellipse cx="25" cy="30" rx="21" ry="3.1" fill="none" stroke="#5a5560" strokeWidth=".6" />

      {/* bulb */}
      <circle cx="25" cy="32.2" r="4.2" fill={`url(#${u("bulb")})`} />
      <path d="M23.2 30.6a2.2 2.2 0 0 1 1.6-1" stroke="rgba(255,255,255,.85)" strokeWidth=".7" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const DUST = [
  { x: "48%", y: "18%", dx: 6, t: 7, delay: 0 },
  { x: "40%", y: "38%", dx: -5, t: 9, delay: 1.2 },
  { x: "58%", y: "30%", dx: 4, t: 8, delay: 2.1 },
  { x: "35%", y: "60%", dx: -6, t: 10, delay: 0.6 },
  { x: "62%", y: "55%", dx: 5, t: 9.5, delay: 3 },
  { x: "50%", y: "72%", dx: -4, t: 11, delay: 1.8 },
];

/**
 * Hanging lamp pinned to the left edge of the viewport (wide screens only:
 * it lives in the gutter beside the navbar).
 */
export function HangingLamp() {
  const { on, toggle } = useThemeToggle();
  const { angle, push } = usePendulum();
  const cordLag = useTransform(angle, (v) => v * -0.35); // chain trails the shade
  const lastX = useRef<number | null>(null);

  const pull = (r?: DOMRect) => {
    toggle(r).then(() => push(70));
  };

  return (
    <div className="pointer-events-none fixed left-10 top-0 z-[60] hidden flex-col items-center [view-transition-name:lamp] xl:flex 2xl:left-16">
      {/* ceiling cup: fixed, does not swing */}
      <span className="relative z-10 h-1.5 w-4 rounded-b-[5px] bg-[linear-gradient(90deg,#6f5228,#f0d49b_45%,#8a6a3a)]" />

      {/* idle drift */}
      <motion.div
        animate={{ rotate: [-0.8, 0.8, -0.8] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "50% 0%" }}
      >
        <motion.div style={{ rotate: angle, transformOrigin: "50% 0%" }} className="relative flex flex-col items-center">
          {/* flex cord (swings from the cup) */}
          <span className="h-16 w-px bg-gradient-to-r from-[#111] via-[#4a4650] to-[#111]" />

          {/* hover nudge zone around the shade */}
          <div
            role="button"
            tabIndex={0}
            aria-label={on ? "Switch to dark mode" : "Switch to light mode"}
            className="pointer-events-auto cursor-pointer"
            onClick={(e) => pull(e.currentTarget.getBoundingClientRect())}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                pull(e.currentTarget.getBoundingClientRect());
              }
            }}
            onMouseMove={(e) => {
              if (lastX.current !== null) {
                const dx = e.clientX - lastX.current;
                if (Math.abs(dx) > 2) push(Math.max(-40, Math.min(40, dx * 2)));
              }
              lastX.current = e.clientX;
            }}
            onMouseLeave={() => (lastX.current = null)}
          >
            <Shade on={on} size={42} id="hang" />
          </div>

          {/* light beam: brightest at the bulb, soft edges */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ opacity: on ? [0, 0.85, 0.3, 1, 0.7, 1] : 0 }}
            transition={{ duration: on ? 0.6 : 0.4, times: on ? [0, 0.12, 0.24, 0.4, 0.55, 1] : undefined }}
            className="absolute left-1/2 top-[90px] h-[30vh] w-[15vw] max-w-[220px] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(253,230,138,0.34),rgba(253,230,138,0.1)_45%,transparent_85%)] [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)] [mask-image:linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent)]"
          >
            {on &&
              DUST.map((d, i) => (
                <motion.span
                  key={i}
                  className="absolute size-[2px] rounded-full bg-amber-100/80"
                  style={{ left: d.x, top: d.y }}
                  animate={{ y: [0, -40, 0], x: [0, d.dx, 0], opacity: [0, 0.9, 0] }}
                  transition={{ duration: d.t, repeat: Infinity, delay: d.delay, ease: "easeInOut" }}
                />
              ))}
          </motion.span>

          {/* pull chain trails slightly behind the swing */}
          <motion.div
            style={{ rotate: cordLag, transformOrigin: "50% 0%" }}
            className="pointer-events-auto absolute left-[calc(50%+12px)] top-[84px]"
          >
            <PullCord length={24} on={on} onPull={pull} />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/** Compact lamp for inside the navbar (used below xl). */
export function ThemeLamp({ className = "" }: { className?: string }) {
  const { on, toggle } = useThemeToggle();
  const { angle, push } = usePendulum();

  const pull = (r?: DOMRect) => {
    toggle(r).then(() => push(-80));
  };

  return (
    <div className={`relative h-10 w-9 items-start justify-center [view-transition-name:nav-lamp] ${className}`}>
      <motion.div style={{ rotate: angle, transformOrigin: "50% 0%" }} className="relative flex flex-col items-center">
        <span className="h-1.5 w-px bg-[var(--muted)]" />
        <button
          type="button"
          aria-label={on ? "Switch to dark mode" : "Switch to light mode"}
          onClick={(e) => pull(e.currentTarget.getBoundingClientRect())}
          className="cursor-pointer"
        >
          <Shade on={on} size={28} id="nav" />
        </button>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[22px] h-16 w-24 -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(252,211,77,0.45),transparent_70%)] transition-opacity duration-500 ${
            on ? "opacity-100" : "opacity-0"
          }`}
        />
      </motion.div>
      <div className="absolute left-[calc(50%+10px)] top-full">
        <PullCord length={20} on={on} onPull={pull} />
      </div>
    </div>
  );
}
