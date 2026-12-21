"use client";

import Marquee from "react-fast-marquee";
import { RiReactjsLine } from "react-icons/ri";
import {
  SiMongodb,
  SiExpress,
  SiRedux,
  SiNumpy,
  SiTypescript,
  SiNextdotjs,
  SiAngular,
  SiLaravel,
  SiDocker,
  SiGooglecloud,
  SiGraphql,
  SiPostgresql,
} from "react-icons/si";
import { FaNodeJs, FaHtml5, FaCss3Alt, FaPython } from "react-icons/fa";
import { IoLogoJavascript } from "react-icons/io";
import { AnimateIn } from "@/components/ui/animate-in";
import { SectionLabel } from "@/components/ui/section-label";

// `used` = where it shows up on the resume / projects (kept factual)
const SKILLS: { name: string; icon: React.ElementType; color: string; used: string[] }[] = [
  { name: "Angular",    icon: SiAngular,        color: "#DD0031", used: ["BotPenguin", "Internal tool"] },
  { name: "Next.js",    icon: SiNextdotjs,      color: "var(--ink)", used: ["BotPenguin site", "AppsRhino"] },
  { name: "React",      icon: RiReactjsLine,    color: "#22d3ee", used: ["Food Ordering App"] },
  { name: "TypeScript", icon: SiTypescript,     color: "#3178C6", used: ["BotPenguin", "Company sites"] },
  { name: "Node.js",    icon: FaNodeJs,         color: "#339933", used: ["BotPenguin APIs", "CMS backend"] },
  { name: "Express",    icon: SiExpress,        color: "#f59e0b", used: ["Food Ordering App", "REST APIs"] },
  { name: "Python",     icon: FaPython,         color: "#3776AB", used: ["RAG Tool", "Sentiment Analysis"] },
  { name: "GCP",        icon: SiGooglecloud,    color: "#4285F4", used: ["BotPenguin deploys", "Sheets website"] },
  { name: "Docker",     icon: SiDocker,         color: "#2496ED", used: ["RAG Tool"] },
  { name: "MongoDB",    icon: SiMongodb,        color: "#47A248", used: ["Food Ordering App"] },
  { name: "PostgreSQL", icon: SiPostgresql,     color: "#336791", used: ["Core toolkit"] },
  { name: "GraphQL",    icon: SiGraphql,        color: "#E10098", used: ["Shopify Order Limit"] },
  { name: "Redux",      icon: SiRedux,          color: "#764ABC", used: ["Food Ordering App"] },
  { name: "Laravel",    icon: SiLaravel,        color: "#FF2D20", used: ["Appfoster modules"] },
  { name: "JavaScript", icon: IoLogoJavascript, color: "#e0b400", used: ["DSA Visualizer", "CMS backend"] },
  { name: "NumPy",      icon: SiNumpy,          color: "#60a5fa", used: ["Data science (IBM)"] },
  { name: "HTML5",      icon: FaHtml5,          color: "#E34F26", used: ["DSA Visualizer", "Every site"] },
  { name: "CSS3",       icon: FaCss3Alt,        color: "#1572B6", used: ["Every site"] },
];

function SkillCard({ name, icon: Icon, color, used }: (typeof SKILLS)[number]) {
  return (
    <div
      tabIndex={0}
      aria-label={`${name}, used in ${used.join(", ")}`}
      style={{ ["--c-base" as string]: color }}
      className="adapt group relative mx-2 h-36 w-[148px] shrink-0 cursor-default overflow-hidden rounded-2xl border border-white/[0.08] bg-panel outline-none transition-colors duration-300 hover:border-[var(--c)]/50 focus-visible:border-[var(--c)]/60"
    >
      {/* tint wash from the bottom */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[var(--c)]/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      />

      {/* icon + name: slides up on hover */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-6 group-focus-visible:-translate-y-6">
        <Icon
          aria-hidden="true"
          className="text-[44px] text-[var(--c)] opacity-80 transition-all duration-500 group-hover:scale-[0.6] group-hover:opacity-100 group-focus-visible:scale-[0.6]"
        />
        <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--c)]">{name}</span>
      </div>

      {/* used-in reveal */}
      <div className="pointer-events-none absolute inset-x-3 bottom-2.5 translate-y-10 opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                <ul className="space-y-0.5">
          {used.map((u) => (
            <li key={u} className="flex items-center gap-1.5 truncate text-[11px] leading-4 text-white/85">
              <span className="size-1 shrink-0 rounded-full bg-[var(--c)]" />
              {u}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" className="py-20 sm:py-24">
      <div className="max-w-6xl mx-auto px-6 mb-12">
        <AnimateIn>
          <SectionLabel index="03" label="Skills" />
          <h2 className="font-serif text-[clamp(36px,5vw,72px)] leading-[1] tracking-tight mt-4">
            Tools I <span className="grad-text italic">Reach For</span>.
          </h2>
        </AnimateIn>
      </div>

      <div
        className="px-6 container mx-auto max-w-6xl"
        role="region"
        aria-label="Technologies I work with"
      >
        <Marquee speed={45} pauseOnHover gradient={false} className="py-2">
          {SKILLS.map((skill) => (
            <SkillCard key={skill.name} {...skill} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
