import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://riya.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Riya | Full Stack Engineer · Noida, India",
    template: "%s | Riya",
  },
  description:
    "Full-stack software engineer with 2+ years building production SaaS features on BotPenguin, an AI chatbot platform serving 80,000+ businesses. React, Next.js, TypeScript, Node.js, and Angular. Based in Noida, India.",
  keywords: [
    "Riya",
    "Full Stack Engineer",
    "Next.js Developer",
    "React Developer",
    "TypeScript",
    "Node.js",
    "AI Engineer",
    "SaaS Developer",
    "Noida",
    "India",
  ],
  authors: [{ name: "Riya", url: SITE_URL }],
  creator: "Riya",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    title: "Riya | Full Stack Engineer",
    description:
      "2+ years shipping production SaaS features with React, Next.js, TypeScript, Node.js, and Angular.",
    siteName: "Riya Portfolio",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Riya, Full Stack Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Riya | Full Stack Engineer",
    images: ["/og.jpg"],
    description: "Building SaaS platforms and AI-powered systems with React, Next.js, TypeScript, and Node.js.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: SITE_URL,
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Riya",
  image: `${SITE_URL}/og.jpg`,
  jobTitle: "Associate Software Developer",
  description:
    "Full-stack software engineer with 2+ years building production SaaS features on BotPenguin using React, Next.js, TypeScript, Node.js, and Angular.",
  url: SITE_URL,
  email: "riyasushma2019@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Noida",
    addressRegion: "Uttar Pradesh",
    addressCountry: "IN",
  },
  alumniOf: {
    "@type": "EducationalOrganization",
    name: "Dr. APJ Abdul Kalam Technical University",
  },
  knowsAbout: [
    "Angular",
    "React",
    "TypeScript",
    "Node.js",
    "Python",
    "GCP",
    "RAG",
    "Flask",
    "MongoDB",
    "PostgreSQL",
    "Docker",
  ],
  hasCredential: [
    {
      "@type": "EducationalOccupationalCredential",
      name: "Professional Certificate in Generative AI and Machine Learning",
      educationalLevel: "Professional Certificate",
      recognizedBy: { "@type": "Organization", name: "IIT Guwahati" },
    },
    {
      "@type": "EducationalOccupationalCredential",
      name: "Python for Data Science",
      recognizedBy: { "@type": "Organization", name: "IBM" },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* apply saved / system theme before paint to avoid a flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
