import "server-only";
import nodemailer from "nodemailer";
import { SITE_URL } from "./utils";

// Envoi par SMTP (Gmail avec un « mot de passe d'application », ou autre service).
export const mailReady = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

export async function sendCode(to: string, first: string, code: string, otp: string) {
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com", port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10000, socketTimeout: 15000,
  });
  // Le prénom est saisi par l'inscrit : on ne garde que des lettres pour éviter d'en faire un support de spam.
  const name = first.replace(/[^\p{L}' -]/gu, "").slice(0, 30);
  await transport.sendMail({
    from: { name: "Daara Khitmatoul Khadim", address: process.env.MAIL_FROM || process.env.SMTP_USER! },
    to,
    subject: `Votre identifiant : ${code}`,
    text: `Dalal ak diam ${name},\n\nVotre identifiant : ${code}\nCode de confirmation : ${otp}\n\nSaisissez les deux sur la page « identifiant » (valables 30 minutes).\n${SITE_URL}/membres/identifiant\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n\nDaara Khitmatoul Khadim, Cité Babou Salam, Rufisque`,
  });
}
