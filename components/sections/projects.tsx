"use client";

import { useRef, useState, useLayoutEffect } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { SectionLabel } from "@/components/ui/section-label";
import { PinContainer } from "@/components/ui/3d-pin";

const CONTAINER_WIDTH = 1152;
const CARD_WIDTH = 400;
const GAP = 8;

const PROJECTS = [
  {
    num: "01",
    title: "RAG Analysis Tool",
    category: "AI / Python",
    year: "2025",
    description:
      "Retrieval-augmented document Q&A with PDF and web ingestion, FAISS vector search, and LLM-powered responses. Fully Dockerized Flask backend.",
    longDescription:
      "Built a full RAG pipeline where users can upload PDFs or provide URLs to web pages. The system chunks and embeds documents using FAISS for vector similarity search, then routes queries to an LLM (OpenAI / local) to generate grounded answers with source citations. The Flask backend is containerized with Docker and exposes a REST API consumed by a minimal React frontend. Key challenges: chunking strategy for long docs, efficient re-indexing on upload, and latency management across the embed → retrieve → generate chain.",
    stack: ["Python", "Flask", "FAISS", "Docker", "LLM APIs"],
    accent: "#a78bfa",
    github: "#",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=70",
  },
  {
    num: "02",
    title: "Food Ordering App",
    category: "Full-Stack",
    year: "2025",
    description:
      "Production-grade platform with JWT auth, cart management, and Redux state. RESTful API with Express and MongoDB.",
    longDescription:
      "A full-stack food ordering platform featuring user registration and JWT-based authentication, a dynamic restaurant and menu browser, real-time cart with Redux Toolkit, and order placement with status tracking. The Express + MongoDB backend handles auth middleware, order persistence, and RESTful CRUD. Frontend is built with React and styled for mobile-first UX.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Redux"],
    accent: "#f472b6",
    github: "#",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=70",
  },
  {
    num: "03",
    title: "Text Sentiment Analysis",
    category: "ML",
    year: "2024",
    description:
      "Real-time sentiment dashboard for Reddit posts and free-form text. NLP models classify intent, emotion and toxicity in under a second.",
    longDescription:
      "A Streamlit dashboard that ingests live Reddit posts via PRAW and classifies them across three dimensions (sentiment, emotion, and toxicity score) using scikit-learn pipelines trained on labeled social data. Users can also paste free-form text for instant analysis. Models are serialized with joblib for sub-100ms inference on CPU.",
    stack: ["Python", "NLP", "Streamlit", "scikit-learn", "PRAW", "TextBlob"],
    accent: "#c4b5fd",
    github: "#",
    image: "/projects/text-sentiment-analysis.png",
  },
  {
    num: "04",
    title: "DSA Visualizer",
    category: "Frontend",
    year: "2024",
    description:
      "An interactive canvas that animates sorting and graph algorithms step-by-step, built to teach myself and help others understand CS fundamentals.",
    longDescription:
      "A browser-based visualizer that renders sorting algorithms (bubble, merge, quick, heap) and graph traversals (BFS, DFS, Dijkstra) frame by frame on an HTML5 Canvas. Each step is logged in a side panel with the variable state at that instant. Built entirely in vanilla JavaScript, with the animation loop driven by requestAnimationFrame.",
    stack: ["JavaScript", "Canvas API", "Algorithms"],
    accent: "#2dd4bf",
    github: "#",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=70",
  },
];

// ── Project Detail Modal ──────────────────────────────────────────────────────
function ProjectModal({
  project,
  onClose,
}: {
  project: (typeof PROJECTS)[0];
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.80)",
          zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center",
          padding: "16px", backdropFilter: "blur(8px)",
        }}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="adapt"
          style={{
            ["--accent-base" as string]: project.accent,
            background: "var(--surface)",
            border: `1px solid ${project.accent}30`,
            borderRadius: "20px",
            padding: "clamp(24px, 4vw, 36px)",
            maxWidth: "640px", width: "100%", position: "relative",
            boxShadow: `0 40px 100px -20px ${project.accent}28`,
            maxHeight: "90vh", overflowY: "auto",
          }}
        >
          <button
            onClick={onClose}
            aria-label="Close project details"
            style={{
              position: "absolute", top: "18px", right: "18px",
              width: "32px", height: "32px", borderRadius: "9999px",
              background: "rgb(var(--c-fg)/0.07)", border: "1px solid rgb(var(--c-fg)/0.12)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "rgb(var(--c-fg)/0.6)", cursor: "pointer",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>

          <div className="flex items-start justify-between gap-4 mb-5 pr-8">
            <div>
              <p style={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: "10px", color: "var(--muted)", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "6px" }}>
                {project.category} · {project.year}
              </p>
              <h2 className="font-serif text-white font-normal" style={{ fontSize: "clamp(20px, 3vw, 28px)", lineHeight: 1.1 }}>
                {project.title}
              </h2>
            </div>
            <a
              href={project.github}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 hover:scale-105"
              style={{ background: `${project.accent}18`, border: `1px solid ${project.accent}40`, color: "var(--accent)", fontFamily: "var(--font-jetbrains-mono)", fontSize: "11px", letterSpacing: "0.06em", whiteSpace: "nowrap" }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 .5C5.73.5.86 5.37.86 11.64c0 4.91 3.18 9.07 7.59 10.54.55.1.75-.24.75-.53v-1.85c-3.09.67-3.74-1.49-3.74-1.49-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.67.08-.67 1.11.08 1.69 1.14 1.69 1.14.99 1.69 2.6 1.2 3.23.92.1-.72.39-1.2.7-1.48-2.47-.28-5.06-1.23-5.06-5.49 0-1.21.43-2.2 1.14-2.98-.11-.28-.49-1.41.11-2.94 0 0 .93-.3 3.05 1.14a10.5 10.5 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.66.11 2.94.71.78 1.14 1.77 1.14 2.98 0 4.27-2.6 5.21-5.07 5.48.4.34.76 1.02.76 2.05v3.04c0 .3.2.64.76.53 4.4-1.47 7.58-5.63 7.58-10.54C23.14 5.37 18.27.5 12 .5Z" />
              </svg>
              Get Code
            </a>
          </div>

          <div style={{ height: "1px", background: `linear-gradient(90deg, ${project.accent}50, transparent)`, marginBottom: "20px" }} />

          <div style={{ background: "rgb(var(--c-fg)/0.03)", border: "1px solid rgb(var(--c-fg)/0.07)", borderRadius: "12px", padding: "20px", marginBottom: "20px" }}>
            <p style={{ fontSize: "14px", color: "rgb(var(--c-fg)/0.75)", lineHeight: 1.75 }}>
              {project.longDescription}
            </p>
          </div>

          <div>
            <p style={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: "10px", color: "var(--muted)", letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "10px" }}>Stack</p>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span key={s} style={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: "11px", padding: "5px 12px", borderRadius: "9999px", background: `${project.accent}14`, border: `1px solid ${project.accent}35`, color: "var(--accent)", letterSpacing: "0.06em" }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Image with gradient fallback (for missing project screenshots) ─────────────
function ProjectImage({
  src,
  alt,
  accent,
  fill = false,
  sizes,
}: {
  src: string;
  alt: string;
  accent: string;
  fill?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `linear-gradient(135deg, ${accent}22 0%, transparent 60%), linear-gradient(225deg, ${accent}15 0%, transparent 60%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke={accent}
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: 0.35 }}
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 15-5-5L5 21" />
        </svg>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      className="object-cover object-top"
      sizes={sizes}
      onError={() => setFailed(true)}
    />
  );
}

// ── Desktop PinCard ───────────────────────────────────────────────────────────
function PinCard({
  project,
  onOpenModal,
}: {
  project: (typeof PROJECTS)[0];
  onOpenModal: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center justify-center px-1" style={{ width: CARD_WIDTH }}>
      <div
        className="adapt w-full cursor-pointer"
        style={{ ["--accent-base" as string]: project.accent }}
        onClick={onOpenModal}
      >
        <PinContainer title="Read More" accentColor={project.accent}>
          <article className="flex h-[420px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-panel transition-colors duration-300 hover:border-white/20">
            <div className="h-0.5 shrink-0 bg-gradient-to-r from-[var(--accent)] to-transparent" />

            <div className="relative h-44 shrink-0 bg-gradient-to-br from-[var(--accent)]/10 to-transparent">
              <ProjectImage src={project.image} alt={project.title} accent={project.accent} fill sizes="400px" />
              <span className="absolute left-3 top-3 rounded-full bg-zinc-950/60 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-widest text-snow backdrop-blur-sm">
                {project.category} · {project.year}
              </span>
            </div>

            <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
              <h3 className="mb-2 font-serif text-2xl font-normal leading-tight tracking-tight text-white">
                {project.title}
              </h3>
              <p className="line-clamp-4 flex-1 text-[13px] leading-relaxed text-white/55">
                {project.description}
              </p>
              <div className="my-3 h-px bg-white/10" />
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[var(--accent)]/50 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]"
                    >
                      {t}
                    </span>
                  ))}
                  {project.stack.length > 3 && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white/40">
                      +{project.stack.length - 3}
                    </span>
                  )}
                </div>
                <a
                  href={project.github}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${project.title} source code`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-[var(--accent)] transition hover:scale-110 hover:border-[var(--accent)] hover:bg-[var(--accent)]/10"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17 17 7" /><path d="M7 7h10v10" />
                  </svg>
                </a>
              </div>
            </div>
          </article>
        </PinContainer>
      </div>
    </div>
  );
}

// ── Mobile/Tablet Project Card ────────────────────────────────────────────────
function MobileProjectCard({
  project,
  onOpenModal,
}: {
  project: (typeof PROJECTS)[0];
  onOpenModal: () => void;
}) {
  return (
    <article
      onClick={onOpenModal}
      className="adapt cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{
        ["--accent-base" as string]: project.accent,
        background: "var(--surface)",
        border: "1px solid rgb(var(--c-fg)/0.08)",
      }}
    >
      <div style={{ height: "2px", background: `linear-gradient(90deg, ${project.accent}, transparent 70%)` }} />

      <div
        className="relative"
        style={{
          height: "clamp(140px, 40vw, 200px)",
          background: `linear-gradient(135deg, ${project.accent}18, transparent)`,
        }}
      >
        <ProjectImage
          src={project.image}
          alt={project.title}
          accent={project.accent}
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
        />
        <div style={{ position: "absolute", bottom: "10px", right: "14px" }}>
          <span style={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: "9px", color: "rgb(var(--c-fg)/0.5)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            {project.category} · {project.year}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-serif text-white font-normal mb-2" style={{ fontSize: "clamp(18px, 4vw, 22px)", lineHeight: 1.1 }}>
          {project.title}
        </h3>
        <p style={{ fontSize: "13px", color: "rgb(var(--c-fg)/0.52)", lineHeight: 1.6, marginBottom: "14px" }}>
          {project.description}
        </p>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, 3).map((s) => (
              <span key={s} style={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: "9px", padding: "3px 9px", borderRadius: "9999px", background: `${project.accent}14`, border: `1px solid ${project.accent}30`, color: "var(--accent)", letterSpacing: "0.06em" }}>
                {s}
              </span>
            ))}
          </div>
          <span className="flex-shrink-0 text-[11px] font-mono tracking-wider" style={{ color: "var(--accent)", opacity: 0.8 }}>
            View →
          </span>
        </div>
      </div>
    </article>
  );
}

// ── Projects Section ──────────────────────────────────────────────────────────
export function Projects() {
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxTranslate, setMaxTranslate] = useState(0);
  const [activeProject, setActiveProject] = useState<(typeof PROJECTS)[0] | null>(null);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 0.9, 1], [0, -maxTranslate, -maxTranslate]);


  useLayoutEffect(() => {
    const calculate = () => {
      const track = trackRef.current;
      if (!track) return;
      const visible = track.parentElement?.clientWidth ?? window.innerWidth;
      setMaxTranslate(Math.max(track.scrollWidth - visible, 0));
    };
    calculate();
    const ro = new ResizeObserver(calculate);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", calculate);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", calculate);
    };
  }, []);

  return (
    <>
      {/*
       * Single <section id="projects"> - the nav anchor is always here.
       * Inside:
       *   - div.hidden.lg:block  → desktop scroll-driven horizontal (480vh)
       *   - div.lg:hidden        → mobile / tablet static grid
       * Only one of these is ever visible at any viewport width.
       */}
      <section id="projects" className="bg-black">

        {/* ── Desktop: scroll-driven horizontal ── */}
        <div
          ref={outerRef}
          className="hidden lg:block"
          style={{ height: `calc(100vh + ${Math.round(maxTranslate * 1.6)}px)` }}
        >
          <div className="sticky top-0 flex h-screen flex-col justify-center pt-16" style={{ overflowX: "clip" }}>
            <div className="pb-2">
              <div className="mx-auto px-6" style={{ maxWidth: `${CONTAINER_WIDTH}px` }}>
                <SectionLabel index="04" label="Selected Work" />
                <div className="flex items-end justify-between mt-4">
                  <h2 className="font-serif text-white font-normal leading-none" style={{ fontSize: "clamp(36px,4.5vw,64px)" }}>
                    Things I’ve 
                    <span className="grad-text italic"> Built.</span>
                  </h2>
                </div>
              </div>
            </div>

            <div className="flex items-center">
              <div
                className="mx-auto w-full overflow-x-clip px-6 pb-4"
                style={{ maxWidth: `${CONTAINER_WIDTH}px` }}
              >
                <motion.div ref={trackRef} className="flex" style={{ x, gap: `${GAP}px`, width: "max-content" }}>
                  {PROJECTS.map((project) => (
                    <PinCard
                      key={project.num}
                      project={project}
                      onOpenModal={() => setActiveProject(project)}
                    />
                  ))}
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Mobile / Tablet: static grid ── */}
        <div className="lg:hidden py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-6">
            <SectionLabel index="04" label="Selected Work" />
            <h2
              className="font-serif text-white font-normal leading-none mt-4 mb-10"
              style={{ fontSize: "clamp(40px,8vw,72px)" }}
            >
              Things I’ve 
              <span className="grad-text italic"> Built.</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {PROJECTS.map((project) => (
                <MobileProjectCard
                  key={project.num}
                  project={project}
                  onOpenModal={() => setActiveProject(project)}
                />
              ))}
            </div>
          </div>
        </div>

      </section>

      <AnimatePresence>
        {activeProject && (
          <ProjectModal
            project={activeProject}
            onClose={() => setActiveProject(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
