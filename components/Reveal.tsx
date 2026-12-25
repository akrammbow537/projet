"use client";
import { motion, useReducedMotion } from "framer-motion";

// Glissement léger seulement : le contenu reste visible même sans JavaScript.
export default function Reveal({ children }: { children: React.ReactNode }) {
  const still = useReducedMotion();
  return (
    <motion.div initial={false} whileInView={still ? undefined : { y: [18, 0] }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.3, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
