import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AdminNav } from "@/components/store/dashboard-nav";
import { supabase } from "@/integrations/supabase/client";
import { metadata } from "@/lib/store/model";
const customersQuery = queryOptions({
  queryKey: ["customers"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("full_name")
      .limit(200);
    if (error) throw error;
    return data;
  },
});
export const Route = createFileRoute("/_authenticated/admin/customers")({
  head: () => metadata("Pelanggan", "Daftar profil dan kontak pelanggan Schizo ScreenPrinting."),
  loader: ({ context }) => context.queryClient.ensureQueryData(customersQuery),
  component: Customers,
});
function Customers() {
  const { data } = useSuspenseQuery(customersQuery);
  const [search, setSearch] = useState("");
  return (
    <section className="section">
      <div className="wrap">
        <h1 className="display text-5xl">PELANGGAN.</h1>
        <AdminNav />
        <input
          className="field max-w-sm mb-6"
          aria-label="Cari pelanggan"
          placeholder="Cari nama atau WhatsApp..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama pelanggan</th>
                <th>WhatsApp</th>
                <th>Alamat pengiriman</th>
              </tr>
            </thead>
            <tbody>
              {data
                .filter((p) =>
                  `${p.full_name} ${p.whatsapp}`.toLowerCase().includes(search.toLowerCase()),
                )
                .map((p) => (
                  <tr key={p.id}>
                    <td>{p.full_name || "Belum diisi"}</td>
                    <td>{p.whatsapp || "—"}</td>
                    <td>{p.address || "—"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="helper mt-5">Menampilkan maksimal 200 pelanggan.</p>
      </div>
    </section>
  );
}
