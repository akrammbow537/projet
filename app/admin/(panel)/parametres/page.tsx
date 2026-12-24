import { ActionForm, ImageField } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { DEFAULTS, GROUPS } from "@/lib/settings";
import { saveSettings } from "../../actions";

export default async function Page() {
  const { db, role } = await requireStaff(["admin", "editor"]);
  const { data } = await db.from("site_settings").select("key,value");
  const s: Record<string, string> = { ...DEFAULTS, ...Object.fromEntries((data || []).map((r) => [r.key, r.value])) };
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-deep">Textes et réglages</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Ouvrez une section, modifiez, puis enregistrez. Un champ vide affiche « à venir » sur le site.</p>
      {GROUPS.map((g, i) => {
        const fields = g.fields.filter((f) => role === "admin" || !f.key.startsWith("site."));
        if (!fields.length) return null;
        return (
          <details key={g.title} className="card mb-3 p-4">
            <summary className="cursor-pointer font-semibold text-deep">{g.title}</summary>
            <div className="mt-4">
              <ActionForm action={saveSettings.bind(null, i)} submit="Enregistrer cette section">
                {fields.map((f) => (
                  <div key={f.key}>
                    <label className="label" htmlFor={f.key}>{f.label}</label>
                    {f.type === "image" ? <ImageField name={f.key} value={s[f.key]} />
                      : f.type === "textarea" ? <textarea id={f.key} name={f.key} rows={4} defaultValue={s[f.key]} className="input" />
                      : <input id={f.key} name={f.key} type={f.type === "color" ? "color" : "text"} defaultValue={s[f.key]} className={f.type === "color" ? "h-11 w-24" : "input"} />}
                  </div>
                ))}
              </ActionForm>
            </div>
          </details>
        );
      })}
    </div>
  );
}
