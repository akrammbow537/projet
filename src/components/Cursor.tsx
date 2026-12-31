"use client";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export default function Cursor() {
  const [on, setOn] = useState(false);
  const [big, setBig] = useState(false);
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 });
  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    setOn(true);
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); setBig(!!(e.target as Element).closest("a,button,input,textarea,.sticker")); };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [x, y]);
  if (!on) return null;
  return <motion.div aria-hidden className="cursor" style={{ x: sx, y: sy }} animate={{ scale: big ? 2 : 1 }} />;
}
