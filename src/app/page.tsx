import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Software from "@/components/Software";
import Portfolio from "@/components/Portfolio";
import Senactuplus from "@/components/Senactuplus";
import Education from "@/components/Education";
import Socials from "@/components/Socials";
import Contact from "@/components/Contact";
import Transition from "@/components/Marquee";

export default function Home() {
  return (
    <>
      <div className="intro" aria-hidden><p className="display text-5xl text-white">AKRAM<span className="gold-text">.</span></p></div>
      <Hero />
      <Transition items={[{ text: "PASSEZ AU VISUEL", tone: "gold" }, { text: "SOYEZ CRÉATIF", tone: "violet", shape: "pill", icon: "heart" }, { text: "INNOVATION", tone: "orange" }, { text: "ESPRIT DIGITAL", tone: "lime", icon: "eyes" }]} />
      <About />
      <Experience />
      <Skills />
      <Transition items={[{ text: "IMAGINATION", tone: "yellow", icon: "spark" }, { text: "PENSER AUTREMENT", tone: "white" }, { text: "SANS LIMITES", tone: "orange", shape: "burst" }, { text: "ART & DESIGN", tone: "violet" }]} />
      <Software />
      <Transition items={[{ text: "QUE DE BONNES IDÉES", tone: "lime", shape: "pill" }, { text: "ARTISTE VISUEL", tone: "orange", icon: "star" }, { text: "CRÉER L'IMPACT", tone: "gold" }]} />
      <Portfolio />
      <Senactuplus />
      <Education />
      <Transition items={[{ text: "CRÉATEUR DE CONTENU", tone: "violet", icon: "bolt" }, { text: "CONTEUR VISUEL", tone: "yellow" }]} />
      <Socials />
      <Contact />
    </>
  );
}
