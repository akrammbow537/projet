"use client";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import Sticker from "./Sticker";
import Portrait from "./Portrait";

export default function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 60]);
  const up = (d: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: Math.max(0, d - 0.45), duration: 0.5 } });
  return (
    <section className="hero relative overflow-hidden bg-[#182B49] pb-24 pt-28 text-white lg:pt-32">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[1.15fr_.85fr]">
        <div className="relative z-10">
          <motion.p {...up(0.5)} className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[11px] font-bold uppercase tracking-widest"><span className="h-2 w-2 animate-pulse rounded-full bg-[#C6F432]" />Disponible pour collaborer</motion.p>
          <motion.div {...up(0.6)}>
            <p className="text-sm font-bold tracking-[.4em]">BONJOUR, JE SUIS</p>
            <p className="display mt-2 text-[clamp(3.4rem,9vw,7.6rem)] leading-[.85]">AKRAM<br /><span className="gold-text text-[.54em]">IBRAHIM MBOW</span></p>
          </motion.div>
          <motion.h1 {...up(0.75)} className="display mt-7 text-[clamp(1.55rem,3.3vw,2.7rem)]">Créer des expériences<br />visuelles qui<br />marquent les esprits.</motion.h1>
          <motion.div {...up(0.9)}>
            <p className="mt-5 text-sm font-bold text-[#E6C75B]">Design graphique / Motion design / Audiovisuel / Communication digitale.</p>
            <p className="mt-3 max-w-lg text-white/75">Créatif passionné par l&apos;image, le design et les nouveaux médias. Je transforme les idées en créations visuelles qui racontent des histoires et donnent de l&apos;impact aux marques.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/#works" className="btn btn-gold">Voir mes projets <ArrowUpRight size={18} /></Link>
              <Link href="/#contact" className="btn btn-line">Discutons</Link>
            </div>
            <p className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/60"><MapPin size={14} />Basé à Dakar, Sénégal</p>
          </motion.div>
        </div>
        <motion.div style={{ y }} className="relative mx-auto w-full max-w-[26rem]">
          <motion.div {...up(0.55)} className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-3xl border-[6px] border-white shadow-2xl"><Portrait priority /></motion.div>
          <div className="spin-badge absolute -left-4 bottom-6 h-28 w-28 md:-left-14" aria-label="Esprit créatif">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="59" fill="#fff"/><path id="c" d="M60 16a44 44 0 1 1-.1 0" fill="none"/><text fontSize="11" fontWeight="800" fill="#182B49"><textPath href="#c" textLength="272" lengthAdjust="spacing">ESPRIT CRÉATIF ✦ ESPRIT CRÉATIF ✦</textPath></text><path d="M60 40c2 13 7 18 20 20-13 2-18 7-20 20-2-13-7-18-20-20 13-2 18-7 20-20z" fill="#B58A25"/></svg>
          </div>
          <Sticker text="CRÉATIF" tone="orange" icon="star" rotate={-9} follow delay={0.2} className="absolute -left-3 top-16 md:-left-16" />
          <Sticker text="DESIGN" tone="lime" rotate={8} follow delay={0.35} className="absolute -right-2 top-6 md:-right-8" />
          <Sticker text="RÊVER GRAND" tone="violet" shape="badge" icon="eyes" rotate={10} delay={0.5} className="absolute -right-4 top-1/2 md:-right-12" />
          <Sticker text="MOTION" tone="yellow" shape="pill" icon="bolt" rotate={-5} delay={0.65} className="absolute -bottom-6 right-4" />
        </motion.div>
      </div>
      <p className="wrap mt-16 text-center font-medium italic text-white/70">« La créativité est mon langage. Le design, mon expression. »</p>
    </section>
  );
}
