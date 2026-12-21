"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { nav } from "@/lib/data";
import { ThemeLamp } from "@/components/ui/theme-lamp";

/** JSX-tag brackets around a nav label (<About />): shown when active, peek in on hover. */
function Bracket({ side, show }: { side: "open" | "close"; show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block overflow-hidden whitespace-pre align-bottom font-mono text-[0.85em] text-[var(--violet)] transition-all duration-300",
        show ? "max-w-[3ch] opacity-100" : "max-w-0 opacity-0 group-hover:max-w-[3ch] group-hover:opacity-60"
      )}
    >
      {side === "open" ? "<" : " />"}
    </span>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigating = useRef(false); // true while a nav click is scrolling: the observer must not flip the highlight
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => {
    setScrolled(v > 40);
  });

  useEffect(() => {
    const sections = nav.map((n) => n.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !navigating.current) setActive(id);
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Close mobile menu on scroll
  useMotionValueEvent(scrollY, "change", () => {
    if (menuOpen) setMenuOpen(false);
  });

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    setMenuOpen(false);
    if (!el) return;
    setActive(id); // highlight right away instead of waiting for the scroll to arrive

    const target = () => (id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: target(), behavior: "instant" });
      return;
    }

    const run = (from: number, duration: number) =>
      animate(0, 1, {
        duration,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (t) => window.scrollTo({ top: from + (target() - from) * t, behavior: "instant" }),
      });

    navigating.current = true;
    const end = target();
    const start = window.scrollY;
    const reach = window.innerHeight * 1.2;
    const main = document.querySelector("main");

    (async () => {
      if (main && Math.abs(end - start) > reach) {
        // Long jump: dip the page, hop past the pinned hero and sticky Projects while it is dimmed,
        // then glide the last stretch into place as it fades back in.
        await animate(main, { opacity: 0.15 }, { duration: 0.14, ease: "easeIn" });
        const from = end - Math.sign(end - start) * reach;
        window.scrollTo({ top: from, behavior: "instant" });
        animate(main, { opacity: 1 }, { duration: 0.4, ease: "easeOut" });
        await run(from, 0.5);
      } else {
        await run(start, 0.5);
      }
      navigating.current = false;
    })();
  };

  return (
    <motion.header
      className={cn(
        "fixed top-0 left-0 right-0 z-[55] px-3 transition-[padding] duration-500",
        scrolled ? "py-3" : "py-5"
      )}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {/* Full width over the hero; shrinks into a floating capsule once scrolled */}
      <div
        className={cn(
          "relative mx-auto flex items-center justify-between rounded-full border transition-[max-width,padding,background-color,border-color] duration-500 ease-[cubic-bezier(.22,.61,.36,1)]",
          scrolled
            ? "max-w-[880px] border-[var(--line-strong)] bg-[var(--surface)]/75 px-3 py-3 backdrop-blur-xl"
            : "max-w-6xl border-[var(--line)] bg-[var(--surface)] px-3 py-3"
        )}
      >
        {/* scroll progress, like a build bar along the capsule's bottom edge */}
        <motion.span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-6 -bottom-px h-px origin-left transition-opacity duration-500",
            scrolled ? "opacity-100" : "opacity-0"
          )}
          style={{ scaleX: scrollYProgress, background: "var(--grad)" }}
        />
        {/* Logo / Brand */}
        <a
          href="#top"
          onClick={(e) => handleNav(e, "#top")}
          className="flex items-center gap-3 group"
        >
          <span
            className={cn(
              "flex items-center justify-center rounded-lg font-serif text-lg font-semibold italic transition-all duration-500",
              "size-8"
            )}
            style={{ background: "var(--grad)", color: "#050508" }}
          >
            R
          </span>
          {/* terminal-style path: riya.dev at the top, ~/section while reading */}
          <span className="hidden items-center font-mono text-[13px] tracking-wider text-[var(--ink-2)] sm:inline-flex" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={scrolled ? active || "home" : "brand"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                {scrolled ? (
                  <>
                    <span className="text-[var(--muted)]">~/</span>
                    <span className="text-[var(--violet)]">{active || "home"}</span>
                  </>
                ) : (
                  "riya.dev"
                )}
              </motion.span>
            </AnimatePresence>
            <span className="ml-0.5 inline-block h-[1.05em] w-[2px] animate-pulse bg-[var(--violet)]" aria-hidden="true" />
          </span>
        </a>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {nav.map(({ label, href }) => {
            const id = href.replace("#", "");
            const isActive = active === id;
            return (
              <a
                key={href}
                href={href}
                onClick={(e) => handleNav(e, href)}
                className={cn(
                  "group relative rounded-full text-sm transition-all duration-300",
                  scrolled ? "px-3 py-2" : "px-4 py-2",
                  isActive
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-2)]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-[var(--surface-2)] border border-[var(--line-strong)]"
                    style={{ zIndex: -1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Bracket side="open" show={isActive} />
                {label}
                <Bracket side="close" show={isActive} />
              </a>
            );
          })}
        </nav>

        {/* Right side: CTA + hamburger */}
        <div className="flex items-center gap-2">
          <ThemeLamp className="flex xl:hidden" />
          <a
            href="#contact"
            onClick={(e) => handleNav(e, "#contact")}
            className={cn(
              "flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--ink)] text-sm text-[var(--bg)] transition-all duration-300 hover:border-[var(--violet)] hover:opacity-90",
              "px-4 py-2"
            )}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs tracking-widest uppercase">Available</span>
          </a>

          {/* Hamburger - mobile only */}
          <button
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)] transition-all duration-200"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            <motion.svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <motion.line
                x1="2" y1="5" x2="16" y2="5"
                animate={menuOpen ? { x1: 3, y1: 3, x2: 15, y2: 15 } : { x1: 2, y1: 5, x2: 16, y2: 5 }}
                transition={{ duration: 0.2 }}
              />
              <motion.line
                x1="2" y1="9" x2="16" y2="9"
                animate={{ opacity: menuOpen ? 0 : 1 }}
                transition={{ duration: 0.15 }}
              />
              <motion.line
                x1="2" y1="13" x2="16" y2="13"
                animate={menuOpen ? { x1: 3, y1: 15, x2: 15, y2: 3 } : { x1: 2, y1: 13, x2: 16, y2: 13 }}
                transition={{ duration: 0.2 }}
              />
            </motion.svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            className="md:hidden"
          >
            <div className="max-w-6xl mx-auto px-3 pt-2">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 flex flex-col gap-1">
                {nav.map(({ label, href }) => {
                  const id = href.replace("#", "");
                  const isActive = active === id;
                  return (
                    <a
                      key={href}
                      href={href}
                      onClick={(e) => handleNav(e, href)}
                      className={cn(
                        "px-4 py-3 rounded-xl text-sm transition-all duration-200 flex items-center gap-3",
                        isActive
                          ? "bg-[var(--surface-2)] border border-[var(--line-strong)] text-[var(--ink)]"
                          : "text-[var(--muted)] hover:text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
                      )}
                    >
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--violet)] flex-shrink-0" />
                      )}
                      {label}
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
