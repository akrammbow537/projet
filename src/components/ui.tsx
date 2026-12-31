"use client";
import { motion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

export const Providers = ({ children }: { children: ReactNode }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }} transition={{ duration: 0.45, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>
  );
}
export function Heading({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[.25em]"><span className="h-[3px] w-10 gold-bg" />{kicker}</p>
      <h2 className="display max-w-4xl text-[clamp(2.3rem,6.5vw,5.2rem)]">{title}</h2>
      {sub && <p className="mt-4 max-w-xl text-lg opacity-75">{sub}</p>}
    </Reveal>
  );
}
