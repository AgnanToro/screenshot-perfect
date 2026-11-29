import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { AdminNav } from "@/components/store/dashboard-nav";
import { supabase } from "@/integrations/supabase/client";
import { metadata, rupiah, variantsOf, type Product, type Variant } from "@/lib/store/model";
const productsQuery = queryOptions({
  queryKey: ["admin-products"],
  queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").order("name").limit(100);
    if (error) throw error;
    return data;
  },
});
export const Route = createFileRoute("/_authenticated/admin/products")({
  head: () =>
    metadata(
      "Manajemen Produk",
      "Tambah dan edit katalog, harga, varian dan minimum order Schizo.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Products,
});
type Form = {
  id: string | null;
  name: string;
  slug: string;
  category: string;
  kind: string;
  description: string;
  price: string;
  wholesale_price: string;
  size_extra: number;
  minimum: number;
  days: number;
  image_url: string;
  active: boolean;
  variants: Variant[];
};
const empty: Form = {
  id: null,
  name: "",
  slug: "",
  category: "Kaos & Atasan",
  kind: "shirt",
  description: "",
  price: "",
  wholesale_price: "",
  size_extra: 0,
  minimum: 12,
  days: 7,
  image_url: "",
  active: true,
  variants: [],
};
function Products() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  function edit(p: Product) {
    setForm({
      ...p,
      price: p.price === null ? "" : String(p.price),
      wholesale_price: p.wholesale_price === null ? "" : String(p.wholesale_price),
      variants: variantsOf(p.variants),
    });
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    const { id, ...values } = form;
    const parsed = z.object({
      name: z.string().trim().min(1).max(120), slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
      category: z.enum(["Kaos & Atasan", "Merchandise", "Outerwear & Tas", "Layanan"]),
      kind: z.enum(["shirt", "cap", "mug", "other"]), description: z.string().max(5000),
      price: z.number().int().nonnegative().nullable(), wholesale_price: z.number().int().nonnegative().nullable(),
      size_extra: z.number().int().nonnegative(), minimum: z.number().int().min(1).max(10000),
      days: z.number().int().min(1).max(365), active: z.boolean(),
      image_url: z.union([z.literal(""), z.string().url().refine((v) => v.startsWith("https://"))]),
      variants: z.array(z.object({ label: z.string().trim().min(1).max(120), price: z.number().int().nonnegative() })).max(50),
    }).safeParse({ ...values, price: form.price === "" ? null : Number(form.price), wholesale_price: form.wholesale_price === "" ? null : Number(form.wholesale_price) });
    if (!parsed.success) {
      setBusy(false);
      toast.error("Periksa nama, alamat produk, harga, jumlah, varian, dan foto (https).");
      return;
    }
    const payload = parsed.data;
    const response = id
      ? await supabase.from("products").update(payload).eq("id", id)
      : await supabase.from("products").insert(payload);
    setBusy(false);
    if (response.error) {
      toast.error(response.error.message);
      return;
    }
    setForm(null);
    toast.success("Produk disimpan");
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["admin-products"] }),
      qc.invalidateQueries({ queryKey: ["catalog"] }),
    ]);
  }
  async function remove(p: Product) {
    if (
      !window.confirm(`Hapus ${p.name}? Produk yang digunakan dalam keranjang tidak dapat dihapus.`)
    )
      return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) toast.error("Produk belum dapat dihapus. Nonaktifkan produk melalui Edit.");
    else {
      toast.success("Produk dihapus");
      await qc.invalidateQueries({ queryKey: ["admin-products"] });
      await qc.invalidateQueries({ queryKey: ["catalog"] });
    }
  }
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-header">
          <h1 className="display text-5xl">KELOLA PRODUK.</h1>
          <Button onClick={() => setForm({ ...empty })}>
            <Plus />
            Tambah Produk
          </Button>
        </div>
        <AdminNav />
        {form && (
          <form
            className="max-w-3xl border-t border-b border-border py-7 mb-8"
            onSubmit={(e) => void save(e)}
          >
            <div className="section-header">
              <h2 className="display text-3xl">{form.id ? "EDIT PRODUK" : "PRODUK BARU"}</h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Tutup editor"
                onClick={() => setForm(null)}
              >
                <X />
              </Button>
            </div>
            <div className="field-grid">
              <div className="field-group">
                <label className="form-label" htmlFor="product-name">
                  Nama produk
                </label>
                <input
                  id="product-name"
                  className="field"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="form-label" htmlFor="slug">
                  Alamat singkat produk
                </label>
                <input
                  id="slug"
                  className="field"
                  required
                  pattern="[a-z0-9-]+"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="form-label" htmlFor="category">
                  Kategori
                </label>
                <select
                  id="category"
                  className="field"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {["Kaos & Atasan", "Merchandise", "Outerwear & Tas", "Layanan"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="form-label" htmlFor="kind">
                  Jenis produk
                </label>
                <select
                  id="kind"
                  className="field"
                  value={form.kind}
                  onChange={(e) => setForm({ ...form, kind: e.target.value })}
                >
                  <option value="shirt">Kaos (ukuran dan sablon)</option>
                  <option value="cap">Topi</option>
                  <option value="mug">Mug</option>
                  <option value="other">Lainnya</option>
                </select>
              </div>
              <div className="field-group">
                <label className="form-label" htmlFor="price">
                  Harga satuan / pcs (Rp, 1–11 pcs)
                </label>
                <input
                  id="price"
                  type="number"
                  min={0}
                  className="field"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                <p className="helper">Kosongkan untuk produk yang membutuhkan penawaran.</p>
              </div>
              <div className="field-group">
                <label className="form-label" htmlFor="wholesale-price">Harga grosir / pcs (Rp, mulai 12 pcs)</label>
                <input id="wholesale-price" type="number" min={0} step={1} className="field" value={form.wholesale_price} onChange={(e) => setForm({ ...form, wholesale_price: e.target.value })} />
              </div>
              {form.kind === "shirt" && <div className="field-group">
                <label className="form-label" htmlFor="size-extra">Tambahan XXL / XXXL per pcs (Rp)</label>
                <input id="size-extra" type="number" min={0} step={1} required className="field" value={form.size_extra} onChange={(e) => setForm({ ...form, size_extra: Number(e.target.value) })} />
              </div>}
              <div className="field-group">
                <label className="form-label" htmlFor="minimum">
                  Minimum order
                </label>
                <input
                  id="minimum"
                  type="number"
                  min={1}
                  required
                  className="field"
                  value={form.minimum}
                  onChange={(e) => setForm({ ...form, minimum: Number(e.target.value) })}
                />
              </div>
              <div className="field-group">
                <label className="form-label" htmlFor="days">
                  Estimasi hari
                </label>
                <input
                  id="days"
                  type="number"
                  min={1}
                  required
                  className="field"
                  value={form.days}
                  onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
                />
              </div>
              <label className="flex gap-3 items-center">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Tampilkan di katalog
              </label>
            </div>
            <div className="field-group">
              <label className="form-label" htmlFor="description">
                Deskripsi
              </label>
              <textarea
                id="description"
                className="field"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="form-label" htmlFor="image-url">
                Alamat foto produk
              </label>
              <input
                id="image-url"
                className="field"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              />
              <p className="helper">
                Unggah foto baru menunggu izin penyimpanan publik workspace. Foto katalog awal tetap
                tersedia.
              </p>
            </div>
            <h3 className="font-semibold mt-7 mb-4">Varian & tambahan per pcs</h3>
            {form.variants.map((v, i) => (
              <div className="flex items-center gap-3 mb-3" key={i}>
                <input
                  className="field"
                  aria-label={`Nama varian ${i + 1}`}
                  required
                  value={v.label}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      variants: form.variants.map((x, n) =>
                        n === i ? { ...x, label: e.target.value } : x,
                      ),
                    })
                  }
                />
                <input
                  className="field max-w-36"
                  type="number"
                  min={0}
                  aria-label={`Harga varian ${i + 1}`}
                  required
                  value={v.price}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      variants: form.variants.map((x, n) =>
                        n === i ? { ...x, price: Number(e.target.value) } : x,
                      ),
                    })
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus varian ${i + 1}`}
                  onClick={() =>
                    setForm({ ...form, variants: form.variants.filter((_, n) => n !== i) })
                  }
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setForm({ ...form, variants: [...form.variants, { label: "", price: 0 }] })
              }
            >
              <Plus />
              Tambah Varian
            </Button>
            <div className="mt-7">
              <Button disabled={busy}>
                <Save />
                {busy ? "Menyimpan..." : "Simpan Produk"}
              </Button>
            </div>
          </form>
        )}
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Min.</th>
                <th>Aktif</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex gap-3 items-center">
                      {p.image_url && <img src={p.image_url} alt="" />}
                      <strong>{p.name}</strong>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>{p.price === null ? "Penawaran" : rupiah(p.price)}{p.wholesale_price !== null && <p className="helper">Grosir {rupiah(p.wholesale_price)}/pcs</p>}</td>
                  <td>{p.minimum}</td>
                  <td>{p.active ? "Ya" : "Tidak"}</td>
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Edit ${p.name}`}
                        aria-label={`Edit ${p.name}`}
                        onClick={() => edit(p)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Hapus ${p.name}`}
                        aria-label={`Hapus ${p.name}`}
                        onClick={() => void remove(p)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
