"use client";

export default function Error({ reset }: { reset: () => void }) {
  return <div className="wrap py-32 text-center"><h1 className="text-2xl font-bold text-deep">Une erreur est survenue</h1><button onClick={reset} className="btn mt-8">Réessayer</button></div>;
}
