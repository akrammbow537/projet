"use client";
/* eslint-disable @next/next/no-img-element */
import { startTransition, useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import type { State } from "@/app/admin/actions";

const browserDb = () => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

// Réduit l'image dans le navigateur (2000 px max) puis l'envoie dans le stockage Supabase.
async function uploadImage(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Ce fichier n'est pas une image.");
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob>((ok, ko) => canvas.toBlob((b) => (b ? ok(b) : ko(new Error("Conversion impossible."))), type, 0.85));
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${type === "image/png" ? "png" : "jpg"}`;
  const db = browserDb();
  const { error } = await db.storage.from("media").upload(path, blob, { contentType: type, cacheControl: "31536000" });
  if (error) throw new Error(`Envoi refusé : ${error.message}`);
  return { path, url: db.storage.from("media").getPublicUrl(path).data.publicUrl };
}

export function ImageField({ name, value }: { name: string; value: string }) {
  const [url, setUrl] = useState(value);
  const [status, setStatus] = useState("");
  return (
    <div className="space-y-2">
      {url && <img src={url} alt="Aperçu" className="h-32 rounded-lg border object-contain" />}
      <input type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setStatus("Envoi en cours…");
        try { setUrl((await uploadImage(file)).url); setStatus("Image envoyée. Pensez à enregistrer."); }
        catch (err) { setStatus((err as Error).message); }
      }} />
      <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="ou adresse https://…" aria-label="Adresse de l'image" className="input" />
      {status && <p role="status" className="text-sm text-primary">{status}</p>}
    </div>
  );
}

export function BulkUpload({ categories, galleries }: { categories: [string, string][]; galleries: { id: string; title: string }[] }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="card mb-8 grid gap-3 p-5 sm:grid-cols-4" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget, data = new FormData(form);
      const files = (form.elements.namedItem("files") as HTMLInputElement).files;
      if (!files?.length) return;
      setBusy(true);
      let done = 0;
      try {
        for (const file of Array.from(files)) {
          setStatus(`Envoi ${done + 1} sur ${files.length}…`);
          const { url, path } = await uploadImage(file);
          const { error } = await browserDb().from("media").insert({ url, path, category: data.get("category"), year: Number(data.get("year")) || null, gallery_id: data.get("gallery") || null });
          if (error) throw new Error(error.message);
          done++;
        }
        setStatus(`${done} photo(s) ajoutée(s).`);
        form.reset();
      } catch (err) { setStatus(`${done} photo(s) ajoutée(s). Erreur : ${(err as Error).message}`); }
      setBusy(false);
      router.refresh();
    }}>
      <h2 className="font-semibold text-deep sm:col-span-4">Importer plusieurs photos</h2>
      <input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp" className="text-sm sm:col-span-4" />
      <select name="category" className="input" aria-label="Classement">{categories.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <input name="year" type="number" min={1900} max={2100} placeholder="Année" aria-label="Année" className="input" />
      <select name="gallery" className="input" aria-label="Galerie"><option value="">Sans galerie</option>{galleries.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
      <button className="btn" disabled={busy}>Importer</button>
      {status && <p role="status" className="text-sm text-primary sm:col-span-4">{status}</p>}
    </form>
  );
}

export function ActionForm({ action, children, submit, className = "space-y-5" }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; submit: string; className?: string }) {
  const [state, run, pending] = useActionState<State, FormData>(action, {});
  // onSubmit plutôt que action= : la saisie est conservée en cas d'erreur
  return (
    <form className={className} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => run(data)); }}>
      {children}
      {state.error && <p role="alert" className="rounded-lg border-2 border-deep p-3 font-medium text-deep">⚠ {state.error}</p>}
      {state.ok && <p role="status" className="rounded-lg bg-soft p-3 text-deep">✓ {state.ok}</p>}
      <button className="btn" disabled={pending}>{pending ? "Patientez…" : submit}</button>
    </form>
  );
}

export function ConfirmButton({ label, message }: { label: string; message: string }) {
  return <button className="btn btn-line" onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{label}</button>;
}
