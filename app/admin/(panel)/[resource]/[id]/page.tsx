import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, ConfirmButton, ImageField } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { RESOURCES, type Field } from "@/lib/resources";
import { deleteItem, saveItem } from "../../../actions";

type P = { params: Promise<{ resource: string; id: string }> };

export default async function Page({ params }: P) {
  const { resource, id } = await params;
  const r = RESOURCES[resource];
  if (!r) notFound();
  const { db } = await requireStaff(r.roles);
  const isNew = id === "nouveau";
  const row: Record<string, any> | null = isNew ? {} : (await db.from(r.table).select("*").eq("id", id).maybeSingle()).data;
  if (!row) notFound();
  const relations: Record<string, any[]> = {};
  for (const f of r.fields) if (f.type === "relation") relations[f.name] = (await db.from(f.table!).select("*")).data || [];

  const input = (f: Field) => {
    const v = row[f.name] ?? f.default ?? "";
    const common = { name: f.name, id: f.name, className: "input", required: f.required };
    if (f.type === "image") return <ImageField name={f.name} value={String(v)} />;
    if (f.type === "textarea") return <textarea {...common} rows={f.name === "content" ? 14 : 4} defaultValue={v} />;
    if (f.type === "checkbox") return <input type="checkbox" name={f.name} id={f.name} defaultChecked={Boolean(v)} className="h-5 w-5 accent-[var(--primary)]" />;
    if (f.type === "select") return <select {...common} defaultValue={v}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
    if (f.type === "relation") return <select {...common} defaultValue={v || ""}><option value="">— Aucune —</option>{relations[f.name].map((o) => <option key={o.id} value={o.id}>{o.title || o.name}</option>)}</select>;
    const type = f.type === "datetime" ? "datetime-local" : f.type === "slug" ? "text" : f.type;
    const value = f.type === "datetime" && v ? new Date(String(v)).toISOString().slice(0, 16) : f.type === "time" ? String(v).slice(0, 5) : v;
    return <input {...common} type={type} defaultValue={value} />;
  };

  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${resource}`} className="text-sm text-primary">← {r.label}</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-deep">{isNew ? "Ajouter" : "Modifier"}</h1>
      <ActionForm action={saveItem.bind(null, resource, id)} submit="Enregistrer">
        {r.fields.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="label">{f.label}</label>
            {input(f)}
            {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
          </div>
        ))}
      </ActionForm>
      {!isNew && (
        <form action={deleteItem.bind(null, resource, id)} className="mt-10 border-t pt-5">
          <ConfirmButton label="Supprimer" message="Supprimer définitivement cet élément ?" />
        </form>
      )}
    </div>
  );
}
