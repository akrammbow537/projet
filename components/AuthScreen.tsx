/* eslint-disable @next/next/no-img-element */
// Écran plein, comme au lancement d'une application.
export default function AuthScreen({ logo, title, subtitle, children }: { logo: string; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-deep via-primary to-primary">
      <div className="mx-auto flex min-h-full max-w-sm flex-col justify-center px-4 py-8">
        <div className="mb-6 text-center text-white">
          <img src={logo} alt="" width={96} height={96} className="mx-auto h-24 w-24 rounded-full bg-white p-1 shadow-xl" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-soft">Daara Khitmatoul Khadim</p>
          <h1 className="mt-3 text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-soft">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
