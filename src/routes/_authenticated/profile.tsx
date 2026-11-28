import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CustomerNav } from "@/components/store/dashboard-nav";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/lib/store/queries";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/profile")({
  head: () =>
    metadata("Profil Saya", "Kelola nama, WhatsApp, dan alamat pengiriman untuk pesanan Schizo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  component: Profile,
});
function Profile() {
  const { data } = useSuspenseQuery(profileQuery);
  const [name, setName] = useState(data.full_name);
  const [whatsapp, setWhatsapp] = useState(data.whatsapp);
  const [address, setAddress] = useState(data.address);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name, whatsapp, address })
      .eq("id", data.id);
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Profil disimpan");
      await qc.invalidateQueries({ queryKey: ["profile"] });
    }
  }
  return (
    <section className="section">
      <div className="wrap">
        <h1 className="display text-5xl">PROFIL SAYA.</h1>
        <CustomerNav />
        <form className="max-w-xl mt-8" onSubmit={(e) => void save(e)}>
          <div className="field-group">
            <label htmlFor="profile-name" className="form-label">
              Nama lengkap
            </label>
            <input
              id="profile-name"
              className="field"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label htmlFor="profile-wa" className="form-label">
              WhatsApp
            </label>
            <input
              id="profile-wa"
              type="tel"
              className="field"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label htmlFor="profile-address" className="form-label">
              Alamat pengiriman
            </label>
            <textarea
              id="profile-address"
              className="field"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <Button disabled={busy}>
            <Save />
            {busy ? "Menyimpan..." : "Simpan Profil"}
          </Button>
        </form>
      </div>
    </section>
  );
}
