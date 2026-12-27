import { createHash, timingSafeEqual } from "node:crypto";

// Lien d'accès personnel à l'administration : /acces/<ADMIN_LINK_CODE> (variable serveur, jamais dans le code).
export const GATE_COOKIE = "daara_acces";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
export const gateValue = () => hash(`cookie:${process.env.ADMIN_LINK_CODE}`);
export const codeOk = (code: string) => Boolean(process.env.ADMIN_LINK_CODE) && same(code, process.env.ADMIN_LINK_CODE!);
export const gateOk = (cookie?: string) => !process.env.ADMIN_LINK_CODE || same(cookie || "", gateValue());
