// S'affiche dès le clic pendant que la page demandée se charge.
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[60vh] items-center justify-center">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-soft border-t-primary" />
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
