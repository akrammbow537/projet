import { requireStaff } from "@/lib/auth";

export default async function Page() {
  const { db } = await requireStaff(["admin"]);
  const { data } = await db.from("audit_log").select("*").order("id", { ascending: false }).limit(200);
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-deep">Journal des actions</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-soft"><tr>{["Date (Dakar)", "Utilisateur", "Action", "Rubrique", "Élément"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{data?.map((l) => <tr key={l.id} className="border-t"><td className="p-3">{l.created_at.slice(0, 16).replace("T", " ")}</td><td className="p-3">{l.user_email}</td><td className="p-3">{l.action}</td><td className="p-3">{l.table_name}</td><td className="p-3">{l.record_id}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
