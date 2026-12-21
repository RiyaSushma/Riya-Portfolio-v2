"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Hero } from "@/components/sections/hero";
import { Focal } from "@/components/sections/focal";

// Single scroll container (350vh) drives both layers.
// scrollYProgress 0→1 spans 250vh of scroll (350vh - 100vh viewport).
//
// 0.00 → 0.28  Hero scales + fades  (~70vh of scroll)
// 0.30 → 1.00  Focal animates       (~178vh of scroll)
//
// The hero layer (z-50) covers focal (z-10) entirely at scale=1.
// As hero shrinks, focal is revealed - it was always underneath.

export function TransitionZone() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const heroScale   = useTransform(scrollYProgress, [0, 0.28], [1, 0.72]);
  const heroRadius  = useTransform(scrollYProgress, [0, 0.28], [0, 40]);
  const heroY       = useTransform(scrollYProgress, [0, 0.28], ["0%", "-4%"]);
  const heroOpacity = useTransform(scrollYProgress, [0.18, 0.30], [1, 0]);
  const heroShadow  = useTransform(
    scrollYProgress,
    [0, 0.06, 0.28],
    [
      "0px 0px 0px rgba(0,0,0,0)",
      "0px 24px 80px rgba(0,0,0,0.40)",
      "0px 60px 130px rgba(0,0,0,0.70)",
    ]
  );

  return (
    // Below lg the hero and focal simply stack in normal flow: no pinned 350vh track, no scaling
    // layer (less scroll work on phones and tablets). The motion values still exist but the
    // max-lg:! overrides neutralise their inline styles.
    <div ref={containerRef} className="relative flex flex-col lg:block lg:h-[350vh]">

      {/* ── Layer 1: Focal - always underneath at z-10 ────────────────── */}
      <div className="relative z-10 h-[100svh] overflow-hidden lg:sticky lg:top-0 lg:h-screen">
        <Focal scrollYProgress={scrollYProgress} />
      </div>

      {/* ── Layer 2: Hero - covers focal entirely at scroll=0 ─────────── */}
      {/* marginTop: -100vh pulls it back to overlap layer 1 exactly       */}
      <div className="relative z-50 order-first lg:sticky lg:top-0 lg:-mt-[100vh] lg:h-screen">
        {/* This motion.div IS the viewport layer that transforms.
            overflow:hidden + borderRadius = the "card shrinking" illusion. */}
        <motion.div
          className="max-lg:![transform:none] max-lg:!rounded-none max-lg:!opacity-100 max-lg:!shadow-none"
          style={{
            width: "100%",
            height: "100%",
            overflow: "hidden",
            scale: heroScale,
            borderRadius: heroRadius,
            y: heroY,
            opacity: heroOpacity,
            boxShadow: heroShadow,
          }}
        >
          <Hero />
        </motion.div>
      </div>

    </div>
  );
}
