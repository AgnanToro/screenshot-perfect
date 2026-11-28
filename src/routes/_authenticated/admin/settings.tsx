import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { AdminNav } from "@/components/store/dashboard-nav";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { catalogQuery } from "@/lib/store/queries";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () =>
    metadata("Pengaturan Toko", "Kelola rekening pembayaran, kontak, workshop dan ongkir Schizo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Settings,
});
function Settings() {
  const {
    data: { settings },
  } = useSuspenseQuery(catalogQuery);
  const [form, setForm] = useState(settings);
  const [shipping, setShipping] = useState(
    settings.shipping_fee === null ? "" : String(settings.shipping_fee),
  );
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase
      .from("store_settings")
      .update({ ...form, shipping_fee: shipping === "" ? null : Number(shipping) })
      .eq("id", 1);
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Pengaturan disimpan");
      await qc.invalidateQueries({ queryKey: ["catalog"] });
    }
  }
  return (
    <section className="section">
      <div className="wrap">
        <h1 className="display text-5xl">PENGATURAN TOKO.</h1>
        <AdminNav />
        <form className="max-w-2xl mt-8" onSubmit={(e) => void save(e)}>
          {(
            [
              { key: "name", label: "Nama toko" },
              { key: "whatsapp", label: "WhatsApp (format 62...)" },
              { key: "address", label: "Alamat workshop" },
              { key: "hours", label: "Jam operasional" },
              { key: "bank", label: "Nama bank" },
              { key: "bank_account", label: "Nomor rekening" },
              { key: "bank_owner", label: "Atas nama rekening" },
            ] as const
          ).map(({ key, label }) => (
            <div className="field-group" key={key}>
              <label className="form-label" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                className="field"
                required
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
          <div className="field-group">
            <label className="form-label" htmlFor="shipping-fee">
              Ongkir sesuai kesepakatan (Rp)
            </label>
            <input
              id="shipping-fee"
              className="field"
              type="number"
              min={0}
              value={shipping}
              onChange={(e) => setShipping(e.target.value)}
            />
            <p className="helper">
              Kosongkan jika belum dikonfirmasi. Nilai berlaku untuk seluruh checkout ekspedisi;
              jangan isi sebelum cakupan pengiriman disepakati.
            </p>
          </div>
          <Button disabled={busy}>
            <Save />
            {busy ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </form>
      </div>
    </section>
  );
}
