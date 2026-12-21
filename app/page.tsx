import { Navbar } from "@/components/nav/navbar";
import { HangingLamp } from "@/components/ui/theme-lamp";
import { TransitionZone } from "@/components/transition-zone";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Skills } from "@/components/sections/skills";
import { Projects } from "@/components/sections/projects";
import { Contact } from "@/components/sections/contact";

export default function Home() {
  return (
    <>
      <Navbar />
      <HangingLamp />
      <main>
        <TransitionZone />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Contact />
      </main>
    </>
  );
}
