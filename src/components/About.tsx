import Sticker from "./Sticker";
import Portrait from "./Portrait";
import { Heading, Reveal } from "./ui";

export default function About() {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <Heading kicker="À propos" title="Derrière l'esprit créatif." />
        <div className="grid gap-16 lg:grid-cols-2">
          <Reveal className="space-y-5 text-lg leading-relaxed">
            <p className="text-2xl font-semibold leading-snug">Je suis Akram Ibrahim Mbow, créatif spécialisé dans le design graphique, le motion design, le montage vidéo et la communication digitale.</p>
            <p>Depuis 2023, je développe mes compétences à travers différentes expériences professionnelles, collaborations et projets personnels.</p>
            <p>Mon parcours m&apos;a permis d&apos;évoluer dans l&apos;univers du design, des médias et de la communication, avec une approche qui associe sens artistique, stratégie et maîtrise technique.</p>
            <p>J&apos;aime concevoir, expérimenter, raconter des histoires à travers l&apos;image et donner vie aux idées.</p>
            <p className="display border-l-4 border-[#B58A25] pl-5 text-3xl">Penser créatif.<br />Créer l&apos;impact.</p>
          </Reveal>
          <Reveal className="relative mx-auto h-[30rem] w-full max-w-lg">
            <div className="absolute left-0 top-0 h-[85%] w-[68%] -rotate-3 overflow-hidden rounded-2xl border-8 border-white shadow-2xl"><Portrait /></div>
            <div className="absolute bottom-0 right-0 w-[52%] rotate-6 rounded-xl bg-white p-3 pb-10 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/projects/fk2s-04.webp" alt="Création : casquette FK2S" className="aspect-square w-full object-cover" loading="lazy" />
            </div>
            <Sticker text="PENSEUR CRÉATIF" tone="violet" icon="spark" rotate={6} className="absolute -top-5 right-0" />
            <Sticker text="TOUJOURS APPRENDRE" tone="lime" rotate={-8} delay={0.1} className="absolute left-0 top-1/2" />
            <Sticker text="FAN DE DESIGN" tone="orange" shape="badge" icon="heart" rotate={-10} delay={0.2} className="absolute right-0 top-24" />
            <Sticker text="CONTEUR VISUEL" tone="yellow" shape="pill" rotate={3} delay={0.3} className="absolute -bottom-4 left-2" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
