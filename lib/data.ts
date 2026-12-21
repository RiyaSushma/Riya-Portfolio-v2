export const nav = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export const hero = {
  greeting: "Hi, I'm",
  name: "Riya",
  roles: ["Full-Stack Engineer", "React Developer", "Next.js Developer", "AI/ML Engineer"],
  tagline: "2+ years building and scaling production SaaS features on BotPenguin, an AI chatbot platform serving 80,000+ businesses.",
  location: "Noida, India",
  email: "riyasushma2019@gmail.com",
  github: "https://github.com/RiyaSushma",
  linkedin: "https://www.linkedin.com/in/riya-051211244/",
  available: true,
};

export const about = {
  headline: "Engineering at the intersection of product, performance, and scale.",
  body: [
    "I'm a full-stack software engineer with 2+ years of experience building production SaaS features at Relinns Technologies on BotPenguin, an AI chatbot platform serving 80,000+ businesses. I work across Angular, React, Next.js, TypeScript, and Node.js, from NgRx-driven product UIs to REST APIs and microservices.",
    "My work spans OAuth 2.0 and MFA authentication, payment and third-party integrations, SEO and Core Web Vitals, CDN caching, and GCP deployments. I care about code that ships reliably, pages that load fast, and systems that can grow.",
  ],
  stats: [
    { label: "Experience", value: "2+ yrs" },
    { label: "Businesses served", value: "80,000+" },
    { label: "Technologies", value: "20+" },
    { label: "Open to", value: "SWE Roles" },
  ],
};

export const experiences = [
  {
    id: "relinns-full",
    logo: "/companies/relinns.svg", // employer
    product: "/companies/botpenguin.ico", // the Relinns product this role worked on
    company: "Relinns Technologies (BotPenguin)",
    role: "Associate Software Developer",
    period: "Aug 2025 – Dec 2026",
    type: "Full-time",
    highlights: [
      "Shipped a self-serve add-on creation feature end to end (Angular, Node.js), now used by 500+ customers",
      "Built full-stack MFA (recovery codes, re-authentication) for a platform serving 80,000+ businesses, then closed OTP fallback, rate limiting and brute-force gaps found in a spec audit",
      "Enabled white-label and SaaS onboarding flows with backend authentication and Google OAuth 2.0 sign-in, and cut redundant code by refactoring the legacy solution",
      "Built backend APIs and Angular features for 4 automation integrations (WhatsApp, Instagram, Messenger, Shopify) with standardized Meta API error handling and NgRx state management",
      "Integrated PayFast payments and built invoicing frontends for Fakturownia, Zid and Salla",
      "Engineered a configuration-driven UI for third-party API integrations and AI agent tools, with lazy-loaded modules to cut bundle size",
      "Owned GCP deployments for frontend and backend microservices, documented APIs in Postman, and added pre-commit hooks that auto-update project docs and a dependency graph",
      "Led the Next.js migration and owned SEO, page speed and Core Web Vitals for 3 company websites: AppsRhino GTmetrix 45 → 90+ (rebuilt in 12 hours), BotPenguin homepage PageSpeed 75 → 98 (100 SEO), site-wide TTFB under 0.7s",
      "Built reusable industry and alternatives page templates across 50+ pages, and implemented Google Tag Manager, Google Analytics, Microsoft Clarity and Mixpanel tracking and funnels",
      "Built a Node.js CMS backend that cut database calls by ~50% with in-memory Map caching, loaded 500+ redirects into a Map for O(1) lookups, and kept blogs live on errors via last-good-response fallback",
      "Designed a geo-pricing architecture serving CDN-cached, region-specific pricing across 2+ regions while protecting LCP",
      "Prevented chunk-not-found errors after deploys by caching build chunks for 5 days, and updated CI/CD pipeline configuration (YAML)",
    ],
    stack: ["Angular 18", "NgRx", "Next.js", "TypeScript", "Node.js", "GCP", "OAuth 2.0", "Mixpanel"],
  },
  {
    id: "relinns-intern",
    logo: "/companies/relinns.svg",
    company: "Relinns Technologies",
    role: "Software Developer Intern (Paid)",
    period: "Feb 2025 – Aug 2025",
    type: "Internship",
    highlights: [
      "Created 20+ reusable UI components, a To-Do module and a real-time auto-saving task timer for an internal tool used by 200+ employees",
      "Led a Tailwind CSS migration and service-layer refactor",
    ],
    stack: ["Angular", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "appfoster",
    logo: "/companies/appfoster.png",
    company: "Appfoster Innovations Pvt. Ltd.",
    role: "Associate Software Developer Intern (Unpaid)",
    period: "Apr 2024 – Jul 2024",
    type: "Internship",
    highlights: [
      "Built a full-stack Shopify Order Limit app with Remix.js, GraphQL and Prisma on the Shopify Admin API, enforcing 3 limit types (inventory, cart, order) through configurable rules",
      "Developed Laravel modules for internal and client apps",
    ],
    stack: ["Remix.js", "GraphQL", "Prisma", "Shopify", "Laravel"],
  },
];

export const skillGroups = [
  {
    label: "Frontend",
    color: "violet" as const,
    skills: ["Angular 18 (NgRx, Signals)", "React", "Next.js", "TypeScript", "JavaScript", "Redux", "Tailwind CSS", "SEO", "Core Web Vitals"],
  },
  {
    label: "Backend",
    color: "pink" as const,
    skills: ["Node.js", "Express.js", "REST APIs", "GraphQL", "Prisma", "Remix.js", "Laravel", "Microservices", "OAuth 2.0", "MFA"],
  },
  {
    label: "AI / Python",
    color: "cyan" as const,
    skills: ["Python", "Flask", "FAISS", "RAG", "LLM APIs"],
  },
  {
    label: "Database & DevOps",
    color: "neutral" as const,
    skills: ["PostgreSQL", "MongoDB", "SQL", "GCP (Cloud Functions)", "AWS", "Docker", "CI/CD", "CDN caching", "Postman"],
  },
];

export const projects = [
  {
    id: "rag",
    title: "RAG Analysis Tool",
    subtitle: "AI-powered document intelligence",
    description:
      "RAG document Q&A over 2 source types (PDFs and web pages), with FAISS vector search behind a Dockerized Flask API.",
    highlights: [
      "Vector search using FAISS with semantic similarity ranking",
      "Flask REST API backend with Dockerized deployment",
      "Supports both PDF and live web content ingestion",
    ],
    stack: ["Python", "Flask", "FAISS", "Docker", "LLM APIs"],
    color: "violet" as const,
    github: "#",
    demo: null,
  },
  {
    id: "food",
    title: "Food Ordering App",
    subtitle: "Full-stack commerce platform",
    description:
      "A production-grade full-stack application with authentication, menu browsing, cart management, and order placement. Built with a focus on state management and smooth user experience.",
    highlights: [
      "JWT authentication with protected routes",
      "Redux for cart and order state management",
      "RESTful API with Express and MongoDB",
    ],
    stack: ["React", "Node.js", "Express.js", "MongoDB", "Redux"],
    color: "pink" as const,
    github: "#",
    demo: null,
  },
];

export const certifications = [
  {
    title: "Professional Certificate in Generative AI and Machine Learning",
    issuer: "IIT Guwahati",
  },
  {
    title: "Python for Data Science",
    issuer: "IBM",
  },
];
