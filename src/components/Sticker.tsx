"use client";
import { motion, useMotionValue, useSpring } from "motion/react";

const tones = {
  navy: ["#182B49", "#FFFFFF"], gold: ["linear-gradient(110deg,#9C7419,#E6C75B,#FFF0A0,#B58A25)", "#182B49"],
  white: ["#FFFFFF", "#182B49"], orange: ["#FF6B2C", "#FFFFFF"], lime: ["#C6F432", "#182B49"],
  violet: ["#7B4DFF", "#FFFFFF"], yellow: ["#FFD43B", "#182B49"],
} as const;
export type StickerProps = {
  text: string; tone?: keyof typeof tones; shape?: "cut" | "pill" | "badge" | "burst";
  icon?: "star" | "heart" | "eyes" | "bolt" | "spark"; rotate?: number; className?: string; follow?: boolean; delay?: number; size?: number;
};
const Icon = ({ name }: { name: NonNullable<StickerProps["icon"]> }) =>
  name === "eyes" ? (
    <svg width="1.7em" height="1.1em" viewBox="0 0 34 22" aria-hidden><g fill="#fff" stroke="#182B49" strokeWidth="2"><ellipse cx="9" cy="11" rx="7.5" ry="10"/><ellipse cx="25" cy="11" rx="7.5" ry="10"/></g><circle cx="11" cy="13" r="3.6" fill="#182B49"/><circle cx="27" cy="13" r="3.6" fill="#182B49"/></svg>
  ) : (
    <svg width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={{ star: "M12 1l3 7.6 8 .6-6 5.3 1.9 8L12 18l-6.9 4.500 1.9-8-6-5.300 8-.6z", heart: "M12 22C-6 11 4-3 12 6c8-9 18 5 0 16z", bolt: "M14 1L3 14h7l-1 9 12-14h-8z", spark: "M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z" }[name]} />
    </svg>
  );

export default function Sticker({ text, tone = "white", shape = "cut", icon, rotate = -4, className = "", follow, delay = 0, size = 1 }: StickerProps) {
  const x = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const [bg, fg] = tones[tone];
  const round = shape === "badge" || shape === "burst";
  const words = text.split(" ");
  return (
    <motion.div aria-hidden className={`sticker-wrap ${className}`}
      initial={{ opacity: 0, scale: 0.4, rotate: rotate - 20 }} whileInView={{ opacity: 1, scale: 1, rotate }} viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 160, damping: 13, delay }}
      whileHover={{ rotate: rotate + 8, scale: 1.08 }} style={{ x, y }}
      onPointerMove={follow ? (e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.25); y.set((e.clientY - r.top - r.height / 2) * 0.25); } : undefined}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      <div className="sticker-float" style={{ animationDelay: `${-delay * 7}s`, fontSize: `calc(var(--sticker) * ${size})` }}>
        <div className={`sticker sticker-${shape}`}>
          <div className="sticker-face" style={{ background: bg, color: fg }}>
            {icon && <Icon name={icon} />}
            {round ? <span className="sticker-stack">{words.map((w, i) => <span key={i}>{w}</span>)}</span>
              : <span>{words.map((w, i) => <span key={i} style={{ fontSize: words.length > 1 && i % 2 ? "1.35em" : "1em" }}>{w}{i < words.length - 1 ? " " : ""}</span>)}</span>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
