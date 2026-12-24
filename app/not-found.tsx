import Link from "next/link";

export default function NotFound() {
  return <div className="wrap py-32 text-center"><h1 className="text-3xl font-bold text-deep">Page introuvable</h1><p className="mt-3 text-muted">Cette page n&apos;existe pas ou n&apos;est plus publiée.</p><Link href="/" className="btn mt-8">Retour à l&apos;accueil</Link></div>;
}
